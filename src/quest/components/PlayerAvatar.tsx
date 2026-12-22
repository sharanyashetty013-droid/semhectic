import React, { useEffect, useState } from 'react';
import { ensureGirlSpriteLoaded, getGirlPortraitUrl } from '../sprite';
import type { CollectibleKind, SkinId } from '../types';

interface PlayerAvatarProps {
  skinId: SkinId;
  className?: string;
}

/**
 * Displays the user's real uploaded pixel-art girl character
 * with her white/light backdrop cleanly stripped and sharp nearest-neighbor rendering.
 */
export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({ skinId, className = 'h-14 w-14' }) => {
  const [src, setSrc] = useState<string>(() => getGirlPortraitUrl(skinId));

  useEffect(() => {
    let active = true;
    ensureGirlSpriteLoaded().then(() => {
      if (active) setSrc(getGirlPortraitUrl(skinId));
    });
    return () => {
      active = false;
    };
  }, [skinId]);

  return (
    <div
      className={`overflow-hidden rounded-full border-[2.5px] border-[#593b29] bg-[#ffefc9] flex items-end justify-center shadow-[0_2px_0_rgba(89,59,41,0.4)] ${className}`}
    >
      <img
        src={src}
        alt="Student character"
        className="h-[118%] w-auto object-contain object-top translate-y-[12%]"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
};

export const ItemIconSvg: React.FC<{ kind: CollectibleKind; className?: string }> = ({
  kind,
  className = 'h-5 w-5',
}) => {
  switch (kind) {
    case 'books':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3" y="12" width="18" height="7" rx="1.5" fill="#4f93df" stroke="#3c281c" strokeWidth="1.2" />
          <rect x="5" y="5" width="15" height="7" rx="1.5" fill="#e86258" stroke="#3c281c" strokeWidth="1.2" />
          <rect x="5" y="14.5" width="14" height="2" fill="#fff5e0" />
        </svg>
      );
    case 'keys':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="8" cy="12" r="4.5" fill="#ffda75" stroke="#593b29" strokeWidth="1.6" />
          <circle cx="8" cy="12" r="1.6" fill="#fffbf2" />
          <rect x="12" y="10.5" width="9" height="3" rx="1" fill="#ffda75" stroke="#593b29" strokeWidth="1.2" />
          <rect x="17" y="13.5" width="2.5" height="3.2" fill="#ffda75" stroke="#593b29" strokeWidth="1" />
        </svg>
      );
    case 'chai':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="5" y="8" width="11" height="12" rx="2" fill="#fffbf2" stroke="#593b29" strokeWidth="1.4" />
          <rect x="6.2" y="9.5" width="8.6" height="4" fill="#c0733d" />
          <path d="M16 10.5 Q20 10.5 20 14 Q20 17.5 16 17.5" fill="none" stroke="#593b29" strokeWidth="2" />
          <path d="M9 4 Q10 6 9 7 M12.5 3.5 Q13.5 5.5 12.5 7" stroke="#b0764a" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'charger':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="5" y="9" width="14" height="11" rx="2" fill="#eef4fa" stroke="#593b29" strokeWidth="1.4" />
          <rect x="8.5" y="12.5" width="7" height="4" rx="1" fill="#38ba86" />
          <rect x="8" y="4.5" width="2.5" height="4.5" fill="#7c8d9e" stroke="#593b29" strokeWidth="1" />
          <rect x="13.5" y="4.5" width="2.5" height="4.5" fill="#7c8d9e" stroke="#593b29" strokeWidth="1" />
        </svg>
      );
    case 'lanyard':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M7 3 L12 11 L17 3" fill="none" stroke="#3c8de6" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="7.5" y="10.5" width="9" height="11" rx="1.5" fill="#ffffff" stroke="#593b29" strokeWidth="1.3" />
          <rect x="9.5" y="13" width="5" height="3" rx="0.5" fill="#f0655b" />
        </svg>
      );
    case 'samosa':
    case 'dosa':
    case 'puff':
    case 'maggi':
    case 'juice': {
      const col =
        kind === 'samosa' ? '#f0a642' : kind === 'dosa' ? '#df9938' : kind === 'puff' ? '#f2be63' : kind === 'maggi' ? '#ffcf33' : '#f26f82';
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          {kind === 'samosa' ? (
            <polygon points="12,4 21,19 3,19" fill={col} stroke="#593b29" strokeWidth="1.5" strokeLinejoin="round" />
          ) : kind === 'juice' ? (
            <>
              <rect x="7" y="7" width="10" height="13" rx="1.5" fill={col} stroke="#593b29" strokeWidth="1.4" />
              <line x1="12" y1="3" x2="14" y2="7" stroke="#593b29" strokeWidth="2" strokeLinecap="round" />
            </>
          ) : (
            <rect x="3.5" y="7" width="17" height="11" rx="4" fill={col} stroke="#593b29" strokeWidth="1.4" />
          )}
        </svg>
      );
    }
    case 'page':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="5" y="3" width="14" height="18" rx="1.5" fill="#fffaf0" stroke="#593b29" strokeWidth="1.4" />
          <rect x="8" y="7" width="8" height="2" fill="#8f6b47" />
          <rect x="8" y="11" width="6.5" height="2" fill="#8f6b47" />
          <rect x="8" y="15" width="7.5" height="2" fill="#8f6b47" />
        </svg>
      );
    case 'machine':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="4" y="4" width="16" height="13" rx="2" fill="#3b5b7d" stroke="#223447" strokeWidth="1.3" />
          <rect x="6.5" y="6.5" width="11" height="8" rx="1" fill="#f0655b" />
          <rect x="8.5" y="17" width="7" height="3.5" fill="#23364c" />
        </svg>
      );
    case 'focus':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="6" fill="#ffd95a" stroke="#593b29" strokeWidth="1.3" />
          <ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="#f58a3d" strokeWidth="1.8" transform="rotate(-24 12 12)" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7" fill="#b5a5bd" stroke="#593b29" strokeWidth="1.3" />
          <line x1="8" y1="8" x2="16" y2="16" stroke="#e85858" strokeWidth="2.4" />
        </svg>
      );
  }
};
