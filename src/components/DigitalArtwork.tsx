import { useState } from 'react';
import { ArtworkVariant } from '../types/shop';

interface DigitalArtworkProps {
  variant: ArtworkVariant;
  title: string;
  interactive?: boolean;
  className?: string;
}

export function DigitalArtwork({
  variant,
  title,
  interactive = false,
  className = '',
}: DigitalArtworkProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: px * 10, y: py * -10 });
  };

  const handleMouseLeave = () => {
    if (!interactive) return;
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative w-full h-full overflow-hidden bg-[#07070B] flex items-center justify-center ${className}`}
      role="img"
      aria-label={title}
    >
      {/* Obsidian Glow backdrop */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(75% 75% at 50% 45%, rgba(58, 12, 163, 0.36) 0%, rgba(58, 12, 163, 0.08) 55%, rgba(5, 5, 5, 0.96) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Subtle architectural coordinate grid */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
        aria-hidden="true"
      />

      <div
        className="relative z-10 w-full h-full flex items-center justify-center p-6 transition-transform duration-200 ease-out"
        style={
          interactive
            ? {
                transform: `perspective(800px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) scale(1.02)`,
              }
            : undefined
        }
      >
        {variant === 'notion-kit' && (
          <svg viewBox="0 0 320 220" className="w-full h-full max-w-[280px]" aria-hidden="true">
            <rect x="30" y="24" width="260" height="172" rx="12" fill="#0B0B11" stroke="rgba(255,255,255,0.14)" />
            {/* Modular Icon Matrix */}
            {[0, 1, 2, 3].map((col) =>
              [0, 1, 2].map((row) => {
                const x = 58 + col * 56;
                const y = 46 + row * 48;
                const isAccent = (col + row) % 3 === 0;
                return (
                  <g key={`${col}-${row}`}>
                    <rect
                      x={x}
                      y={y}
                      width="36"
                      height="36"
                      rx="8"
                      fill={isAccent ? 'rgba(58, 12, 163, 0.45)' : 'rgba(255,255,255,0.03)'}
                      stroke={isAccent ? '#8B5CF6' : 'rgba(255,255,255,0.14)'}
                    />
                    {row === 0 && (
                      <circle cx={x + 18} cy={y + 18} r="6" fill="none" stroke="#F4F4F6" strokeWidth="1.5" />
                    )}
                    {row === 1 && (
                      <polygon
                        points={`${x + 18},${y + 11} ${x + 25},${y + 24} ${x + 11},${y + 24}`}
                        fill="none"
                        stroke="#F4F4F6"
                        strokeWidth="1.5"
                      />
                    )}
                    {row === 2 && (
                      <rect x={x + 12} y={y + 12} width="12" height="12" rx="2" fill="none" stroke="#F4F4F6" strokeWidth="1.5" />
                    )}
                  </g>
                );
              })
            )}
          </svg>
        )}

        {variant === 'second-brain' && (
          <svg viewBox="0 0 320 220" className="w-full h-full max-w-[280px]" aria-hidden="true">
            <circle cx="160" cy="110" r="76" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 5" />
            <circle cx="160" cy="110" r="46" fill="rgba(58, 12, 163, 0.16)" stroke="#7C3AED" strokeWidth="1.2" />
            {/* Connections */}
            <path d="M160 110 L76 58 M160 110 L244 58 M160 110 L76 162 M160 110 L244 162" stroke="rgba(167, 139, 250, 0.45)" strokeWidth="1.4" />
            {/* PARA Nodes */}
            {[
              { x: 76, y: 58, label: 'P' },
              { x: 244, y: 58, label: 'A' },
              { x: 76, y: 162, label: 'R' },
              { x: 244, y: 162, label: 'A' },
            ].map((node, i) => (
              <g key={i}>
                <circle cx={node.x} cy={node.y} r="18" fill="#0B0B11" stroke="rgba(255,255,255,0.28)" />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fill="#F4F4F6"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.label}
                </text>
              </g>
            ))}
            <circle cx="160" cy="110" r="22" fill="#3A0CA3" stroke="#C4B5FD" strokeWidth="1.4" />
            <circle cx="160" cy="110" r="5" fill="#FFFFFF" />
          </svg>
        )}

        {variant === 'agent-research' && (
          <svg viewBox="0 0 320 220" className="w-full h-full max-w-[280px]" aria-hidden="true">
            {/* Pipeline Flow */}
            <path
              d="M46 110 L116 110 L160 66 L204 110 L274 110 M116 110 L160 154 L204 110"
              fill="none"
              stroke="rgba(167, 139, 250, 0.55)"
              strokeWidth="1.5"
            />
            {[
              { x: 46, y: 110, r: 12, active: false },
              { x: 116, y: 110, r: 16, active: true },
              { x: 160, y: 66, r: 14, active: false },
              { x: 160, y: 154, r: 14, active: false },
              { x: 204, y: 110, r: 16, active: true },
              { x: 274, y: 110, r: 12, active: false },
            ].map((n, idx) => (
              <g key={idx}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={n.r}
                  fill={n.active ? '#3A0CA3' : '#0B0B11'}
                  stroke={n.active ? '#C4B5FD' : 'rgba(255,255,255,0.28)'}
                  strokeWidth="1.4"
                />
                <circle cx={n.x} cy={n.y} r="3" fill="#FFFFFF" />
              </g>
            ))}
          </svg>
        )}

        {variant === 'notion-studio' && (
          <svg viewBox="0 0 320 220" className="w-full h-full max-w-[280px]" aria-hidden="true">
            <rect x="26" y="28" width="268" height="164" rx="10" fill="#0B0B11" stroke="rgba(255,255,255,0.16)" />
            {/* 3 Kanban columns */}
            {[0, 1, 2].map((col) => {
              const x = 42 + col * 84;
              return (
                <g key={col}>
                  <rect x={x} y="46" width="70" height="128" rx="6" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" />
                  <rect x={x + 8} y="56" width="32" height="5" rx="2.5" fill="rgba(255,255,255,0.35)" />
                  <rect
                    x={x + 8}
                    y="72"
                    width="54"
                    height="32"
                    rx="4"
                    fill={col === 1 ? 'rgba(58, 12, 163, 0.45)' : 'rgba(255,255,255,0.06)'}
                    stroke={col === 1 ? '#8B5CF6' : 'rgba(255,255,255,0.12)'}
                  />
                  <rect x={x + 8} y="112" width="54" height="28" rx="4" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.1)" />
                </g>
              );
            })}
          </svg>
        )}

        {variant === 'zettelkasten' && (
          <svg viewBox="0 0 320 220" className="w-full h-full max-w-[280px]" aria-hidden="true">
            {/* Constellation lines */}
            <path
              d="M78 72 L160 48 L242 84 L208 164 L106 168 Z M78 72 L208 164 M160 48 L106 168"
              fill="none"
              stroke="rgba(167, 139, 250, 0.4)"
              strokeWidth="1.2"
            />
            {[
              { x: 78, y: 72, w: 36, h: 26, accent: false },
              { x: 160, y: 48, w: 42, h: 28, accent: true },
              { x: 242, y: 84, w: 36, h: 26, accent: false },
              { x: 208, y: 164, w: 40, h: 26, accent: true },
              { x: 106, y: 168, w: 36, h: 26, accent: false },
            ].map((card, i) => (
              <g key={i}>
                <rect
                  x={card.x - card.w / 2}
                  y={card.y - card.h / 2}
                  width={card.w}
                  height={card.h}
                  rx="4"
                  fill={card.accent ? '#3A0CA3' : '#0B0B11'}
                  stroke={card.accent ? '#C4B5FD' : 'rgba(255,255,255,0.28)'}
                />
                <line
                  x1={card.x - 10}
                  y1={card.y - 2}
                  x2={card.x + 10}
                  y2={card.y - 2}
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="1.5"
                />
                <line
                  x1={card.x - 10}
                  y1={card.y + 4}
                  x2={card.x + 4}
                  y2={card.y + 4}
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1.5"
                />
              </g>
            ))}
          </svg>
        )}

        {variant === 'agent-suite' && (
          <svg viewBox="0 0 320 220" className="w-full h-full max-w-[280px]" aria-hidden="true">
            {/* Tri-core geometric system */}
            <polygon
              points="160,34 244,172 76,172"
              fill="rgba(58, 12, 163, 0.14)"
              stroke="rgba(167, 139, 250, 0.55)"
              strokeWidth="1.4"
            />
            <polygon
              points="160,186 226,74 94,74"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            {[
              { x: 160, y: 34 },
              { x: 244, y: 172 },
              { x: 76, y: 172 },
            ].map((v, idx) => (
              <g key={idx}>
                <circle cx={v.x} cy={v.y} r="14" fill="#0B0B11" stroke="#A78BFA" strokeWidth="1.4" />
                <circle cx={v.x} cy={v.y} r="4" fill="#FFFFFF" />
              </g>
            ))}
            <circle cx="160" cy="116" r="22" fill="#3A0CA3" stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="160" cy="116" r="5" fill="#FFFFFF" />
          </svg>
        )}
      </div>
    </div>
  );
}
