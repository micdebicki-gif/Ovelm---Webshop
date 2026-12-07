import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

interface GeometricIntroProps {
  onComplete: () => void;
}

export function GeometricIntro({ onComplete }: GeometricIntroProps) {
  const [isExiting, setIsExiting] = useState(false);

  const handleEnter = () => {
    if (isExiting) return;
    setIsExiting(true);
    window.setTimeout(onComplete, 420);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      handleEnter();
    }, 3600);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        handleEnter();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
    };
  });

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1, scale: isExiting ? 1.02 : 1 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 bg-[#050505] flex flex-col items-center justify-center px-6 overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Powitanie w sklepie Forma Digital"
    >
      {/* Atmospheric Obsidian Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(50% 50% at 50% 44%, rgba(58, 12, 163, 0.46) 0%, rgba(58, 12, 163, 0.12) 48%, rgba(5, 5, 5, 0) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-xl w-full flex flex-col items-center text-center space-y-8">
        {/* Geometric Construct SVG */}
        <div className="relative w-44 h-44 flex items-center justify-center">
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            {/* Outer architectural circle */}
            <motion.circle
              cx="100"
              cy="100"
              r="84"
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
              strokeDasharray="4 6"
              initial={{ rotate: 0, opacity: 0 }}
              animate={{ rotate: 90, opacity: 1 }}
              transition={{ duration: 2.8, ease: 'linear' }}
              style={{ transformOrigin: '100px 100px' }}
            />

            {/* Rotating diamond prism */}
            <motion.rect
              x="44"
              y="44"
              width="112"
              height="112"
              rx="6"
              fill="rgba(58, 12, 163, 0.14)"
              stroke="#7C3AED"
              strokeWidth="1.25"
              initial={{ rotate: 0, scale: 0.7, opacity: 0 }}
              animate={{ rotate: 45, scale: 1, opacity: 1 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: '100px 100px' }}
            />

            {/* Isometric hexagon drawn with pathLength */}
            <motion.polygon
              points="100,26 164,63 164,137 100,174 36,137 36,63"
              fill="none"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="1.5"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.15, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            />

            {/* Inner isometric cube edges */}
            <motion.path
              d="M100 26 L100 100 M164 137 L100 100 M36 137 L100 100"
              fill="none"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="1.2"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />

            {/* Center luminous core */}
            <motion.circle
              cx="100"
              cy="100"
              r="7"
              fill="#FFFFFF"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>
        </div>

        {/* Staggered Welcome Copy */}
        <div className="space-y-3">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="text-xs font-mono uppercase tracking-[0.22em] text-violet-300"
          >
            Forma Digital · Systemy Cyfrowe
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-3xl sm:text-4xl font-semibold tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Witaj w architekturze spokojnej pracy
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.68 }}
            className="text-sm sm:text-base text-zinc-400 max-w-md mx-auto leading-relaxed"
          >
            Szablony Notion, systemy Second Brain oraz agenci AI zaprojektowani tak, by każda ścieżka w interfejsie prowadziła od pomysłu do działania.
          </motion.p>
        </div>

        {/* Immediate Action + Subtle Progress Line */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.85 }}
          className="flex flex-col items-center gap-4 w-full"
        >
          <button
            type="button"
            onClick={handleEnter}
            className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium text-white bg-[#3A0CA3] hover:bg-[#4C1D95] rounded-lg shadow-[0_0_32px_rgba(58,12,163,0.65)] transition-all duration-150 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <span>Wejdź do katalogu</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="w-48 h-0.5 bg-white/10 rounded-full overflow-hidden" aria-hidden="true">
            <motion.div
              className="h-full bg-violet-400"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 3.4, ease: 'linear' }}
              style={{ transformOrigin: 'left' }}
            />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
