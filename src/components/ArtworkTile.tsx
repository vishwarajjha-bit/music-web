import React, { useState } from 'react';
import { Music } from 'lucide-react';

interface ArtworkTileProps {
  src?: string;
  alt: string;
  colors?: [string, string, string];
  className?: string;
  iconSize?: number;
}

export const ArtworkTile: React.FC<ArtworkTileProps> = ({
  src,
  alt,
  colors = ['#0A84FF', '#5E5CE6', '#141416'],
  className = '',
  iconSize = 22
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center overflow-hidden ${className}`}
        style={{
          background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]}, ${colors[2]})`
        }}
        aria-label={alt}
      >
        <Music size={iconSize} className="text-white/85" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
      loading="lazy"
    />
  );
};
