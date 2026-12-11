import React from 'react';
import { MascotAccessoryId, WorldId } from '../../types/curriculum';

interface WorldMascotProps {
  worldId: WorldId;
  size?: number;
  accessory?: MascotAccessoryId;
}

const renderAccessoryOverlay = (accessory?: MascotAccessoryId) => {
  switch (accessory) {
    case 'crown':
      return (
        <g>
          <polygon
            points="38,24 44,6 54,18 60,4 66,18 76,6 82,24"
            fill="#FFD54F"
            stroke="#F57F17"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="17" r="3" fill="#EF4444" />
        </g>
      );
    case 'sunglasses':
      return (
        <g>
          <rect x="35" y="48" width="21" height="14" rx="5" fill="#1E293B" stroke="#38BDF8" strokeWidth="2.5" />
          <rect x="64" y="48" width="21" height="14" rx="5" fill="#1E293B" stroke="#38BDF8" strokeWidth="2.5" />
          <line x1="56" y1="54" x2="64" y2="54" stroke="#38BDF8" strokeWidth="3" />
          <line x1="39" y1="52" x2="45" y2="52" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <line x1="68" y1="52" x2="74" y2="52" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'wizard-hat':
      return (
        <g>
          <ellipse cx="60" cy="26" rx="30" ry="7" fill="#5B21B6" />
          <polygon points="38,25 60,1 82,25" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2" />
          <circle cx="60" cy="14" r="3.5" fill="#FDE047" />
        </g>
      );
    case 'bow':
      return (
        <g>
          <polygon points="44,24 60,30 44,36" fill="#EC4899" />
          <polygon points="76,24 60,30 76,36" fill="#EC4899" />
          <circle cx="60" cy="30" r="5" fill="#F472B6" stroke="#BE185D" strokeWidth="2" />
        </g>
      );
    case 'cape':
      return (
        <g>
          <path d="M26 84 Q14 106 32 114 L88 114 Q106 106 94 84 Q60 96 26 84 Z" fill="#EF4444" opacity="0.92" />
          <circle cx="60" cy="92" r="5" fill="#FACC15" />
        </g>
      );
    case 'grad-cap':
      return (
        <g>
          <polygon points="60,4 90,16 60,28 30,16" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <line x1="86" y1="16" x2="88" y2="32" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
          <circle cx="88" cy="34" r="3.5" fill="#FACC15" />
        </g>
      );
    default:
      return null;
  }
};

export const WorldMascot: React.FC<WorldMascotProps> = ({
  worldId,
  size = 104,
  accessory = 'none',
}) => {
  const body = (() => {
    switch (worldId) {
      case 'jungle':
        return (
          <>
            <circle cx="60" cy="62" r="44" fill="#F57C00" />
            <circle cx="28" cy="34" r="14" fill="#FFB74D" />
            <circle cx="92" cy="34" r="14" fill="#FFB74D" />
            <circle cx="28" cy="34" r="7" fill="#FFE0B2" />
            <circle cx="92" cy="34" r="7" fill="#FFE0B2" />
            <circle cx="60" cy="64" r="32" fill="#FFCA28" />
            <circle cx="48" cy="57" r="5" fill="#3E2723" />
            <circle cx="72" cy="57" r="5" fill="#3E2723" />
            <circle cx="49.5" cy="55.5" r="1.8" fill="#FFFFFF" />
            <circle cx="73.5" cy="55.5" r="1.8" fill="#FFFFFF" />
            <ellipse cx="60" cy="70" rx="13" ry="9" fill="#FFF8E1" />
            <polygon points="55,66 65,66 60,72" fill="#5D4037" />
            <path d="M53 75 Q60 82 67 75" fill="none" stroke="#5D4037" strokeWidth="3" strokeLinecap="round" />
            <path d="M92 92 Q112 78 106 106 Q86 110 92 92 Z" fill="#43A047" />
          </>
        );
      case 'dinosaurs':
        return (
          <>
            <path d="M35 30 L45 18 L52 32 Z" fill="#FF8A65" />
            <path d="M52 24 L64 14 L69 29 Z" fill="#FF7043" />
            <path d="M68 30 L80 22 L82 38 Z" fill="#FF8A65" />
            <rect x="26" y="30" width="68" height="58" rx="28" fill="#26A69A" />
            <ellipse cx="60" cy="80" rx="24" ry="14" fill="#B2DFDB" />
            <circle cx="46" cy="52" r="5.5" fill="#1B3A37" />
            <circle cx="74" cy="52" r="5.5" fill="#1B3A37" />
            <circle cx="48" cy="50" r="2" fill="#FFFFFF" />
            <circle cx="76" cy="50" r="2" fill="#FFFFFF" />
            <circle cx="38" cy="64" r="5" fill="#FFAB91" opacity="0.7" />
            <circle cx="82" cy="64" r="5" fill="#FFAB91" opacity="0.7" />
            <path d="M48 66 Q60 76 72 66" fill="none" stroke="#1B3A37" strokeWidth="3.5" strokeLinecap="round" />
          </>
        );
      case 'space':
        return (
          <>
            <circle cx="22" cy="28" r="4" fill="#FFD54F" />
            <circle cx="98" cy="36" r="5" fill="#80DEEA" />
            <circle cx="94" cy="86" r="3.5" fill="#FFD54F" />
            <path d="M48 88 Q60 116 72 88 Z" fill="#FF7043" />
            <path d="M53 88 Q60 105 67 88 Z" fill="#FFD54F" />
            <path d="M36 68 L22 90 L42 86 Z" fill="#FF5252" />
            <path d="M84 68 L98 90 L78 86 Z" fill="#FF5252" />
            <path d="M60 14 C82 30 84 62 80 88 L40 88 C36 62 38 30 60 14 Z" fill="#FFFFFF" stroke="#3949AB" strokeWidth="4" />
            <path d="M60 14 C70 22 76 32 78 40 L42 40 C44 32 50 22 60 14 Z" fill="#FF5252" />
            <circle cx="60" cy="58" r="14" fill="#4FC3F7" stroke="#3949AB" strokeWidth="4" />
            <circle cx="55" cy="53" r="4" fill="#E1F5FE" />
          </>
        );
      case 'magic':
        return (
          <>
            <path d="M26 52 Q8 34 26 24 Q38 36 38 50 Z" fill="#FF80AB" />
            <path d="M94 52 Q112 34 94 24 Q82 36 82 50 Z" fill="#FF80AB" />
            <polygon points="40,34 32,14 52,28" fill="#FFD54F" />
            <polygon points="80,34 88,14 68,28" fill="#FFD54F" />
            <circle cx="60" cy="64" r="34" fill="#9C27B0" />
            <ellipse cx="60" cy="78" rx="22" ry="15" fill="#F3E5F5" />
            <circle cx="48" cy="56" r="5" fill="#2A0836" />
            <circle cx="72" cy="56" r="5" fill="#2A0836" />
            <circle cx="50" cy="54" r="1.8" fill="#FFFFFF" />
            <circle cx="74" cy="54" r="1.8" fill="#FFFFFF" />
            <circle cx="40" cy="67" r="5" fill="#FF80AB" opacity="0.65" />
            <circle cx="80" cy="67" r="5" fill="#FF80AB" opacity="0.65" />
            <path d="M50 72 Q60 80 70 72" fill="none" stroke="#2A0836" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M98 18 L101 25 L108 28 L101 31 L98 38 L95 31 L88 28 L95 25 Z" fill="#FFD54F" />
          </>
        );
      case 'island':
        return (
          <>
            {/* Cheerful Tropical Parrot */}
            <circle cx="60" cy="64" r="36" fill="#0284C7" />
            <path d="M24 64 Q10 46 28 36 Q38 50 36 68 Z" fill="#EF4444" />
            <path d="M96 64 Q110 46 92 36 Q82 50 84 68 Z" fill="#EF4444" />
            <circle cx="48" cy="54" r="11" fill="#FFFFFF" />
            <circle cx="72" cy="54" r="11" fill="#FFFFFF" />
            <circle cx="49" cy="54" r="5" fill="#0F172A" />
            <circle cx="71" cy="54" r="5" fill="#0F172A" />
            <circle cx="50.5" cy="52" r="1.8" fill="#FFFFFF" />
            <circle cx="72.5" cy="52" r="1.8" fill="#FFFFFF" />
            <path d="M52 66 Q60 84 68 66 Z" fill="#FACC15" stroke="#D97706" strokeWidth="2.5" />
            <path d="M50 26 Q60 12 68 28 Z" fill="#FACC15" />
            <path d="M58 26 Q72 10 76 30 Z" fill="#10B981" />
          </>
        );
    }
  })();

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" className="mascot-svg float-gentle">
      {accessory === 'cape' && renderAccessoryOverlay('cape')}
      {body}
      {accessory !== 'cape' && renderAccessoryOverlay(accessory)}
    </svg>
  );
};
