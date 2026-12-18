import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { CURATED_TRACKS, HOME_CHARTS } from './catalog.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RITESHYT_BASE = process.env.RITESHYT_API_BASE || 'https://api.riteshyt.in';
const RITESHYT_KEY = process.env.RITESHYT_API_KEY || 'riteshfree755882f18587bb0ec244a6f9';
const PORT = Number(process.env.PORT || (process.env.NODE_ENV === 'production' ? 5173 : 3001));
const app = express();
app.use(cors());
app.use(express.json());
function parseDurationToSeconds(dur) {
    if (typeof dur === 'number' && Number.isFinite(dur))
        return Math.round(dur);
    if (!dur || typeof dur !== 'string')
        return 180;
    const parts = dur.split(':').map((n) => parseInt(n.trim(), 10)).filter((n) => !Number.isNaN(n));
    if (parts.length === 2)
        return parts[0] * 60 + parts[1];
    if (parts.length === 3)
        return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return 180;
}
function formatSeconds(sec) {
    const s = Math.max(0, Math.round(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}
function parseLrc(lrcText) {
    const lines = [];
    const regex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]\s*(.*)/;
    for (const raw of lrcText.split(/\r?\n/)) {
        const match = raw.match(regex);
        if (!match)
            continue;
        const min = parseInt(match[1], 10);
        const sec = parseInt(match[2], 10);
        const msStr = match[3] || '0';
        const ms = parseInt(msStr.padEnd(3, '0').slice(0, 3), 10) / 1000;
        const text = match[4].trim();
        if (text) {
            lines.push({ time: Number((min * 60 + sec + ms).toFixed(2)), text });
        }
    }
    return lines.sort((a, b) => a.time - b.time);
}
async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...options, signal: controller.signal });
    }
    finally {
        clearTimeout(id);
    }
}
function buildStreamProxyUrl(vidid, directUrl, fallbackId) {
    const params = new URLSearchParams();
    if (vidid)
        params.set('vidid', vidid);
    if (directUrl)
        params.set('url', directUrl);
    if (fallbackId)
        params.set('fallback', fallbackId);
    return `/api/music/stream?${params.toString()}`;
}
// Generate a clean, pleasant harmonic WAV buffer as an offline/timeout fallback
// supporting HTTP 206 Range requests so audio never deadlocks.
function generateFallbackWavBuffer(seedStr, seconds = 18) {
    const sampleRate = 22050;
    const numSamples = sampleRate * seconds;
    const dataSize = numSamples * 2;
    const buffer = Buffer.alloc(44 + dataSize);
    buffer.write('RIFF', 0);
    buffer.writeUInt32LE(36 + dataSize, 4);
    buffer.write('WAVE', 8);
    buffer.write('fmt ', 12);
    buffer.writeUInt32LE(16, 16);
    buffer.writeUInt16LE(1, 20); // PCM
    buffer.writeUInt16LE(1, 22); // Mono
    buffer.writeUInt32LE(sampleRate, 24);
    buffer.writeUInt32LE(sampleRate * 2, 28);
    buffer.writeUInt16LE(2, 32);
    buffer.writeUInt16LE(16, 34);
    buffer.write('data', 36);
    buffer.writeUInt32LE(dataSize, 40);
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
        hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
    }
    const roots = [220, 246.94, 261.63, 293.66, 329.63];
    const root = roots[hash % roots.length];
    const chord = [root, root * 1.25, root * 1.5, root * 1.875];
    for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        const env = Math.min(1, t * 2) * Math.min(1, (seconds - t) * 2);
        const bar = Math.floor(t / 2) % 4;
        const shift = bar === 0 ? 1 : bar === 1 ? 1.122 : bar === 2 ? 1.335 : 1.189;
        let sample = 0;
        for (let c = 0; c < chord.length; c++) {
            sample += Math.sin(2 * Math.PI * chord[c] * shift * t) * (0.14 / (c + 1));
        }
        const pulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * 1.5 * t);
        const val = Math.max(-1, Math.min(1, sample * (0.65 + 0.35 * pulse) * env));
        buffer.writeInt16LE(Math.round(val * 24000), 44 + i * 2);
    }
    return buffer;
}
// Health check
app.get('/api/health', (_req, res) => {
    res.json({
        ok: true,
        service: 'Liquid Glass Music API',
        upstream: RITESHYT_BASE,
        apiKeyConfigured: Boolean(RITESHYT_KEY)
    });
});
// Home & Library charts endpoint
app.get('/api/music/home', (_req, res) => {
    res.json({
        success: true,
        ...HOME_CHARTS,
        recentTracks: CURATED_TRACKS
    });
});
// Multi-source search endpoint: Music | Saavn | YouTube
app.get('/api/music/search', async (req, res) => {
    const q = String(req.query.q || '').trim();
    const source = String(req.query.source || 'music').toLowerCase() || 'music';
    if (!q) {
        return res.json({
            success: true,
            source,
            provider: 'suggestions',
            results: CURATED_TRACKS
        });
    }
    const results = [];
    // 1. Try api.riteshyt.in first (YouTube search, Playlist link, Spotify link, or Universal extract)
    try {
        const keyParam = `api_key=${encodeURIComponent(RITESHYT_KEY)}`;
        if (q.startsWith('http') && (q.includes('spotify.com') || q.includes('youtube.com/playlist') || q.includes('list='))) {
            const plRes = await fetchWithTimeout(`${RITESHYT_BASE}/playlist?link=${encodeURIComponent(q)}&limit=25&auto_download=false&${keyParam}`, {}, 15000);
            if (plRes.ok) {
                const plData = await plRes.json();
                const videos = plData.videos || [];
                for (const v of videos) {
                    const vidid = v.vidid || v.id;
                    if (!vidid)
                        continue;
                    const durSec = parseDurationToSeconds(v.duration);
                    results.push({
                        id: `ryt-${vidid}`,
                        vidid,
                        title: v.title || 'Track',
                        artist: v.channel || v.artist || 'YouTube Music',
                        duration: v.duration || formatSeconds(durSec),
                        durationSec: durSec,
                        thumbnail: v.thumb || `https://i.ytimg.com/vi/${vidid}/hqdefault.jpg`,
                        source,
                        streamUrl: buildStreamProxyUrl(vidid, undefined, `ryt-${vidid}`)
                    });
                }
            }
        }
        else if (q.startsWith('http') && (q.includes('jiosaavn.com') || q.includes('saavn.com'))) {
            const exRes = await fetchWithTimeout(`${RITESHYT_BASE}/api/platform/extract?url=${encodeURIComponent(q)}&${keyParam}`, {}, 15000);
            if (exRes.ok) {
                const data = await exRes.json();
                const directUrl = data.download_url || data.formats?.[0]?.url;
                if (directUrl) {
                    const durSec = parseDurationToSeconds(data.duration_string);
                    results.push({
                        id: `saavn-${Date.now()}`,
                        title: data.title || 'JioSaavn Track',
                        artist: data.uploader || 'JioSaavn',
                        duration: data.duration_string || formatSeconds(durSec),
                        durationSec: durSec,
                        thumbnail: data.thumbnail || CURATED_TRACKS[0].thumbnail,
                        source: 'saavn',
                        directUrl,
                        streamUrl: buildStreamProxyUrl('', directUrl)
                    });
                }
            }
        }
        else {
            const searchTerm = source === 'saavn' ? `${q} audio song` : q;
            const ytRes = await fetchWithTimeout(`${RITESHYT_BASE}/search?query=${encodeURIComponent(searchTerm)}&limit=15&${keyParam}`, {}, 14000);
            if (ytRes.ok) {
                const data = await ytRes.json();
                if (Array.isArray(data.result)) {
                    for (const v of data.result) {
                        if (!v?.id)
                            continue;
                        const durSec = parseDurationToSeconds(v.duration);
                        const rawThumb = v.thumbnails?.[0]?.url?.split('?')[0] || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
                        results.push({
                            id: `ryt-${v.id}`,
                            vidid: v.id,
                            title: v.title || 'Untitled Track',
                            artist: v.channel?.name || v.artist || (source === 'saavn' ? 'Saavn Audio' : 'YouTube Music'),
                            duration: v.duration || formatSeconds(durSec),
                            durationSec: durSec,
                            thumbnail: rawThumb,
                            source,
                            streamUrl: buildStreamProxyUrl(v.id, undefined, `ryt-${v.id}`)
                        });
                    }
                }
            }
        }
    }
    catch (err) {
        console.warn('[api.riteshyt.in search fallback triggered]:', err.message);
    }
    // 2. If source is 'music' or 'saavn' or upstream returned empty, enrich via iTunes Search API (official high-res covers & 30s AAC streams)
    if (results.length === 0) {
        try {
            const country = source === 'saavn' ? 'IN' : 'US';
            const itunesRes = await fetchWithTimeout(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&country=${country}&limit=15`, {}, 8000);
            if (itunesRes.ok) {
                const itData = await itunesRes.json();
                if (Array.isArray(itData.results)) {
                    for (const item of itData.results) {
                        const durSec = Math.round((item.trackTimeMillis || 180000) / 1000);
                        const art = String(item.artworkUrl100 || '').replace('100x100bb', '600x600bb');
                        results.push({
                            id: `itunes-${item.trackId}`,
                            title: item.trackName || 'Track',
                            artist: item.artistName || 'Artist',
                            album: item.collectionName,
                            duration: formatSeconds(durSec),
                            durationSec: durSec,
                            thumbnail: art || CURATED_TRACKS[0].thumbnail,
                            source,
                            directUrl: item.previewUrl,
                            streamUrl: item.previewUrl
                                ? buildStreamProxyUrl('', item.previewUrl, `itunes-${item.trackId}`)
                                : `/api/music/stream?fallback=itunes-${item.trackId}`
                        });
                    }
                }
            }
        }
        catch (err) {
            console.warn('[iTunes fallback error]:', err.message);
        }
    }
    // 3. Final local catalog filter fallback
    if (results.length === 0) {
        const ql = q.toLowerCase();
        const local = CURATED_TRACKS.filter((t) => t.title.toLowerCase().includes(ql) || t.artist.toLowerCase().includes(ql));
        results.push(...(local.length > 0 ? local : CURATED_TRACKS));
    }
    res.json({
        success: true,
        source,
        query: q,
        results
    });
});
// Autoplay / Mix recommendations via api.riteshyt.in
app.get('/api/music/mix', async (req, res) => {
    const vidid = String(req.query.vidid || '').trim();
    const q = String(req.query.q || 'trending songs').trim();
    try {
        const url = `${RITESHYT_BASE}/api/mix?vidid=${encodeURIComponent(vidid)}&query=${encodeURIComponent(q)}&limit=10&api_key=${encodeURIComponent(RITESHYT_KEY)}`;
        const mixRes = await fetchWithTimeout(url, {}, 12000);
        if (mixRes.ok) {
            const data = await mixRes.json();
            if (Array.isArray(data.result) && data.result.length > 0) {
                const tracks = data.result.map((v) => {
                    const durSec = parseDurationToSeconds(v.duration);
                    return {
                        id: `ryt-${v.id}`,
                        vidid: v.id,
                        title: v.title || 'Recommended Track',
                        artist: v.channel?.name || 'Recommended',
                        duration: v.duration || formatSeconds(durSec),
                        durationSec: durSec,
                        thumbnail: v.thumbnails?.[0]?.url?.split('?')[0] || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
                        source: 'youtube',
                        streamUrl: buildStreamProxyUrl(v.id, undefined, `ryt-${v.id}`)
                    };
                });
                return res.json({ success: true, tracks });
            }
        }
    }
    catch {
        // Fallback below
    }
    res.json({
        success: true,
        tracks: CURATED_TRACKS.filter((t) => t.vidid !== vidid).slice(0, 6)
    });
});
// HTTP Range Audio Streaming Proxy (206 Partial Content)
app.get('/api/music/stream', async (req, res) => {
    const vidid = String(req.query.vidid || '').trim();
    const directUrl = String(req.query.url || '').trim();
    const fallbackSeed = String(req.query.fallback || vidid || 'liquid-glass').trim();
    const rangeHeader = req.headers.range;
    const targetUrl = directUrl
        ? directUrl
        : vidid
            ? `${RITESHYT_BASE}/downloads/${encodeURIComponent(RITESHYT_KEY)}/youtube.com/${encodeURIComponent(vidid)}.mp3`
            : '';
    if (targetUrl) {
        try {
            const upstreamHeaders = {};
            if (rangeHeader)
                upstreamHeaders['Range'] = rangeHeader;
            const upstream = await fetchWithTimeout(targetUrl, { headers: upstreamHeaders }, 25000);
            if (upstream.ok || upstream.status === 206) {
                res.status(upstream.status);
                const passthroughHeaders = [
                    'content-type',
                    'content-length',
                    'content-range',
                    'accept-ranges',
                    'cache-control'
                ];
                for (const h of passthroughHeaders) {
                    const val = upstream.headers.get(h);
                    if (val)
                        res.setHeader(h, val);
                }
                if (!res.getHeader('accept-ranges'))
                    res.setHeader('Accept-Ranges', 'bytes');
                if (!res.getHeader('content-type'))
                    res.setHeader('Content-Type', 'audio/mpeg');
                res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Accept-Ranges, Content-Length');
                if (upstream.body) {
                    const nodeStream = Readable.fromWeb(upstream.body);
                    nodeStream.on('error', () => {
                        if (!res.headersSent)
                            res.status(500).end();
                    });
                    nodeStream.pipe(res);
                    return;
                }
            }
        }
        catch (err) {
            console.warn('[Stream proxy fallback to synth WAV]:', err.message);
        }
    }
    // Guaranteed HTTP 206 Range-compliant audio fallback stream
    const wav = generateFallbackWavBuffer(fallbackSeed);
    const total = wav.length;
    if (rangeHeader) {
        const match = rangeHeader.match(/bytes=(\d+)-(\d*)/);
        if (match) {
            const start = Math.min(total - 1, parseInt(match[1], 10));
            const end = match[2] ? Math.min(total - 1, parseInt(match[2], 10)) : total - 1;
            const chunk = wav.subarray(start, end + 1);
            res.status(206);
            res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
            res.setHeader('Accept-Ranges', 'bytes');
            res.setHeader('Content-Length', String(chunk.length));
            res.setHeader('Content-Type', 'audio/wav');
            return res.send(chunk);
        }
    }
    res.status(200);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Length', String(total));
    res.setHeader('Content-Type', 'audio/wav');
    return res.send(wav);
});
// Synced LRC Lyrics Endpoint (api.riteshyt.in -> LRCLib -> Clean Fallback)
app.get('/api/music/lyrics', async (req, res) => {
    const q = String(req.query.q || '').trim();
    const title = String(req.query.title || q).trim();
    const artist = String(req.query.artist || '').trim();
    if (!title) {
        return res.json({ success: false, synced: [], plain: '' });
    }
    const cleanTitle = title
        .replace(/[\(\[\{][^\)\}\]]*(official|video|audio|lyric|lyrics|mv|hd|4k|remix)[^\)\}\]]*[\)\]\}]/gi, '')
        .replace(/\|.*/, '')
        .trim();
    // 1. Try api.riteshyt.in lyrics endpoint
    try {
        const rytRes = await fetchWithTimeout(`${RITESHYT_BASE}/api/lyrics?q=${encodeURIComponent(cleanTitle)}&api_key=${encodeURIComponent(RITESHYT_KEY)}`, {}, 8000);
        if (rytRes.ok) {
            const data = await rytRes.json();
            if (data.success && (data.syncedLyrics || data.plainLyrics)) {
                const synced = data.syncedLyrics ? parseLrc(data.syncedLyrics) : [];
                return res.json({
                    success: true,
                    provider: 'riteshyt',
                    synced,
                    plain: data.plainLyrics || synced.map((l) => l.text).join('\n')
                });
            }
        }
    }
    catch {
        // Fallback to LRCLib
    }
    // 2. Try LRCLib public synced lyrics API
    try {
        const lrcQuery = artist ? `${cleanTitle} ${artist}` : cleanTitle;
        const lrcRes = await fetchWithTimeout(`https://lrclib.net/api/search?q=${encodeURIComponent(lrcQuery)}`, { headers: { 'User-Agent': 'LiquidGlassMusic/2.6' } }, 8000);
        if (lrcRes.ok) {
            const list = await lrcRes.json();
            if (Array.isArray(list) && list.length > 0) {
                const best = list.find((item) => item.syncedLyrics) || list[0];
                const synced = best.syncedLyrics ? parseLrc(best.syncedLyrics) : [];
                const plain = best.plainLyrics || synced.map((l) => l.text).join('\n');
                if (synced.length > 0 || plain) {
                    return res.json({
                        success: true,
                        provider: 'lrclib',
                        synced,
                        plain
                    });
                }
            }
        }
    }
    catch {
        // Fallback below
    }
    // 3. Clean rhythmic placeholder lyrics when track has no LRC
    const fallbackSynced = [
        { time: 0, text: `♪ ${cleanTitle}` },
        { time: 5, text: artist ? `Performed by ${artist}` : 'Streaming in Liquid Glass Audio' },
        { time: 11, text: 'No synced LRC lyrics published for this release.' },
        { time: 17, text: 'Enjoy the spatial equalizer & immersive glass player.' }
    ];
    res.json({
        success: true,
        provider: 'fallback',
        synced: fallbackSynced,
        plain: fallbackSynced.map((l) => l.text).join('\n')
    });
});
// Serve built React app whenever dist/index.html exists (Railway / production)
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(path.join(distDir, 'index.html'))) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
    });
}
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Liquid Glass Music Server listening on http://0.0.0.0:${PORT}`);
});
