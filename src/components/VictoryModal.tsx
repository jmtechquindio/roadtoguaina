import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { LevelConfig, PlayerBoat } from '../types/game';
import { Star, ArrowRight, RotateCcw, Map, Trophy, Sparkles, Compass } from 'lucide-react';
import coverImage from '../assets/images/road_to_guainia_cover_1791085865118.jpg';

interface VictoryModalProps {
  level: LevelConfig;
  player: PlayerBoat;
  stars: number;
  isGameComplete: boolean;
  onNextLevel: () => void;
  onReplayLevel: () => void;
  onOpenLevelSelect: () => void;
}

interface LevelAnimTheme {
  accent: string;
  accentSoft: string;
  particleColors: string[];
  badgeLabel: string;
  ringStyle: 'ripple' | 'vortex' | 'star' | 'wave' | 'storm' | 'mystic' | 'sunset';
}

const LEVEL_THEMES: Record<number, LevelAnimTheme> = {
  1: {
    accent: '#34d399',
    accentSoft: 'rgba(52, 211, 153, 0.18)',
    particleColors: ['#6ee7b7', '#34d399', '#fde68a', '#ffffff'],
    badgeLabel: 'Aguas Calmas Superadas',
    ringStyle: 'ripple',
  },
  2: {
    accent: '#4ade80',
    accentSoft: 'rgba(74, 222, 128, 0.18)',
    particleColors: ['#86efac', '#22c55e', '#d9f99d', '#cbd5e1'],
    badgeLabel: 'Acecho Superado',
    ringStyle: 'mystic',
  },
  3: {
    accent: '#2dd4bf',
    accentSoft: 'rgba(45, 212, 191, 0.2)',
    particleColors: ['#5eead4', '#2dd4bf', '#a5f3fc', '#fde68a'],
    badgeLabel: 'Vórtices Dominados',
    ringStyle: 'vortex',
  },
  4: {
    accent: '#38bdf8',
    accentSoft: 'rgba(56, 189, 248, 0.2)',
    particleColors: ['#bae6fd', '#38bdf8', '#ffffff', '#7dd3fc'],
    badgeLabel: 'Aguas Bravas Vencidas',
    ringStyle: 'wave',
  },
  5: {
    accent: '#fb923c',
    accentSoft: 'rgba(251, 146, 60, 0.22)',
    particleColors: ['#fdba74', '#fb7185', '#f97316', '#fde047'],
    badgeLabel: 'Cardumen Evadido',
    ringStyle: 'sunset',
  },
  6: {
    accent: '#a78bfa',
    accentSoft: 'rgba(167, 139, 250, 0.2)',
    particleColors: ['#c4b5fd', '#2dd4bf', '#67e8f9', '#e9d5ff'],
    badgeLabel: 'Espíritu de la Anaconda',
    ringStyle: 'mystic',
  },
  7: {
    accent: '#60a5fa',
    accentSoft: 'rgba(96, 165, 250, 0.22)',
    particleColors: ['#93c5fd', '#fef08a', '#e2e8f0', '#38bdf8'],
    badgeLabel: 'Cañón de Tormenta Cruzado',
    ringStyle: 'storm',
  },
  8: {
    accent: '#fbbf24',
    accentSoft: 'rgba(251, 191, 36, 0.22)',
    particleColors: ['#fde047', '#34d399', '#fb7185', '#ffffff'],
    badgeLabel: 'Confluencia Sagrada',
    ringStyle: 'star',
  },
  9: {
    accent: '#22d3ee',
    accentSoft: 'rgba(34, 211, 238, 0.22)',
    particleColors: ['#67e8f9', '#fde047', '#ffffff', '#818cf8'],
    badgeLabel: 'Raudal de Mapiripana Vencido',
    ringStyle: 'storm',
  },
  10: {
    accent: '#fbbf24',
    accentSoft: 'rgba(251, 191, 36, 0.26)',
    particleColors: ['#fde047', '#fbbf24', '#fb7185', '#34d399', '#ffffff'],
    badgeLabel: 'Leyenda del Guainía',
    ringStyle: 'star',
  },
};

export const VictoryModal: React.FC<VictoryModalProps> = ({
  level,
  player,
  stars,
  isGameComplete,
  onNextLevel,
  onReplayLevel,
  onOpenLevelSelect,
}) => {
  const theme = LEVEL_THEMES[level.id] || LEVEL_THEMES[1];
  const elapsedSec = Math.floor(player.timeElapsed || 0);
  const minutes = Math.floor(elapsedSec / 60);
  const seconds = elapsedSec % 60;
  const timeStr = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  // Deterministic celebratory particles seeded by level.id
  const particles = useMemo(() => {
    const count = isGameComplete ? 28 : 18;
    return Array.from({ length: count }, (_, i) => {
      const seed = (level.id * 37 + i * 17) % 100;
      const angle = (i / count) * Math.PI * 2 + (seed % 10) * 0.05;
      const dist = isGameComplete ? 120 + (seed % 160) : 70 + (seed % 105);
      return {
        id: i,
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist * 0.72 - 18,
        size: isGameComplete ? 5 + (seed % 6) : 4 + (seed % 5),
        delay: (i % 6) * 0.06,
        duration: 1.0 + (seed % 8) * 0.12,
        rotate: (seed % 2 === 0 ? 1 : -1) * (120 + seed * 2),
        color: theme.particleColors[i % theme.particleColors.length],
        isPetal: i % 3 === 0,
      };
    });
  }, [isGameComplete, level.id, theme.particleColors]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xs p-4 overflow-y-auto"
    >
      {/* Full-viewport ambient celebration rings */}
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden">
        {[0, 1, 2].map((ring) => (
          <motion.div
            key={ring}
            initial={{ scale: 0.25, opacity: 0.55 }}
            animate={{
              scale: theme.ringStyle === 'vortex' ? [0.3, 2.2] : [0.25, 2.4],
              opacity: [0.55, 0],
              rotate: theme.ringStyle === 'vortex' ? [0, 180] : theme.ringStyle === 'star' ? [0, 45] : 0,
            }}
            transition={{
              duration: theme.ringStyle === 'storm' ? 1.15 : 1.9,
              delay: ring * 0.28,
              repeat: Infinity,
              ease: 'easeOut',
            }}
            style={{
              borderColor: theme.accent,
              borderRadius: theme.ringStyle === 'star' ? '26%' : '9999px',
              borderStyle: theme.ringStyle === 'vortex' ? 'dashed' : 'solid',
            }}
            className="absolute w-72 h-72 border-2"
          />
        ))}
      </div>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.86, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="relative bg-[#0b1913] border rounded-xl max-w-lg w-full text-slate-200 overflow-hidden shadow-2xl flex flex-col"
        style={{ borderColor: `${theme.accent}66` }}
      >
        {/* Particle Burst Layer */}
        <div className="pointer-events-none absolute inset-x-0 top-20 flex items-center justify-center z-20">
          {particles.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, opacity: 1, scale: 0.2, rotate: 0 }}
              animate={{
                x: p.tx,
                y: p.ty,
                opacity: [1, 1, 0],
                scale: [0.3, 1.15, 0.5],
                rotate: p.rotate,
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: 'easeOut',
              }}
              style={{
                width: p.size,
                height: p.isPetal ? p.size * 1.45 : p.size,
                backgroundColor: p.color,
                borderRadius: p.isPetal ? '9999px 0 9999px 0' : '9999px',
              }}
              className="absolute block shadow-sm"
            />
          ))}
        </div>

        {/* If Grand Finale completed (Level 10) */}
        {isGameComplete ? (
          <div>
            <div className="relative h-52 sm:h-60 w-full overflow-hidden bg-[#09140f]">
              <motion.img
                src={coverImage}
                alt="Cerros de Mavecure Guainía"
                referrerPolicy="no-referrer"
                initial={{ scale: 1.12 }}
                animate={{ scale: 1.0 }}
                transition={{ duration: 4.5, ease: 'easeOut' }}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1913] via-[#0b1913]/35 to-transparent" />
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="absolute bottom-3 left-4 right-4"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-amber-300 font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  ¡Gran Hazaña Amazónica!
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-amber-100 drop-shadow">
                  Llegada a los Cerros de Mavecure
                </h2>
              </motion.div>
            </div>

            <div className="p-5 space-y-4">
              {/* Staggered Stars */}
              <div className="flex items-center justify-center gap-3 -mt-2">
                {[1, 2, 3].map((s) => (
                  <motion.div
                    key={s}
                    initial={{ scale: 0, rotate: -35 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 14, delay: 0.22 + s * 0.14 }}
                  >
                    <Star
                      className={`w-8 h-8 ${
                        s <= stars
                          ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.85)]'
                          : 'text-slate-700'
                      }`}
                    />
                  </motion.div>
                ))}
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed text-center">
                Has surcado los diez tramos fluviales del Guainía. Tu curiara y los dos remeros han coronado los tres monolitos sagrados.
              </p>

              {/* Unlocked Legendary Title */}
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.65 }}
                className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-amber-950/60 border border-amber-500/50 text-amber-200 text-xs font-mono"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>Título: <strong>{level.rewardTitle}</strong></span>
              </motion.div>

              {/* Grand Stats */}
              <div className="grid grid-cols-3 gap-2 bg-[#12261b] p-3 rounded-lg border border-[#1f4231] text-center font-mono">
                <div>
                  <span className="text-[10px] text-slate-400 block">Tiempo</span>
                  <span className="text-sm font-bold text-emerald-300">{timeStr}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Puntaje</span>
                  <span className="text-sm font-bold text-amber-300">{player.score}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Flores</span>
                  <span className="text-sm font-bold text-rose-300">{player.flowersCollected}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={onOpenLevelSelect}
                  className="flex-1 py-2.5 px-3 text-xs font-semibold bg-[#1a3828] hover:bg-[#234d37] border border-[#2d6146] text-slate-200 rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Map className="w-4 h-4 text-emerald-400" />
                  <span>Ver Mapa</span>
                </button>
                <button
                  onClick={onReplayLevel}
                  className="flex-1 py-2.5 px-3 text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Volver a Jugar</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            {/* Standard Level Success with Unique Theme Animation */}
            <div
              className="relative p-5 border-b border-[#1c3b2d] text-center overflow-hidden"
              style={{ background: `linear-gradient(180deg, ${theme.accentSoft} 0%, #0e2119 100%)` }}
            >
              {/* Animated banner shimmer sweep */}
              <motion.div
                initial={{ x: '-120%' }}
                animate={{ x: '220%' }}
                transition={{ duration: 1.5, delay: 0.2, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12"
              />

              <motion.span
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-bold"
                style={{ color: theme.accent }}
              >
                <Compass className="w-3.5 h-3.5" />
                {theme.badgeLabel} · Nivel {level.id} / 10
              </motion.span>

              <motion.h2
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16 }}
                className="font-serif text-xl sm:text-2xl font-bold text-amber-100 mt-1"
              >
                {level.name}
              </motion.h2>
              <p className="text-xs text-slate-300/90 mt-0.5">{level.landmark}</p>

              {/* Animated Stars Earned */}
              <div className="flex items-center justify-center gap-3 mt-4 relative z-10">
                {[1, 2, 3].map((s) => {
                  const earned = s <= stars;
                  return (
                    <motion.div
                      key={s}
                      initial={{ scale: 0, rotate: -40, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 340,
                        damping: 14,
                        delay: 0.22 + s * 0.15,
                      }}
                    >
                      <Star
                        className={`w-8 h-8 ${
                          earned
                            ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]'
                            : 'text-slate-700'
                        }`}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="p-5 space-y-3.5">
              {/* Unlocked Reward Title Pill */}
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.52 }}
                className="flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg border text-xs font-mono"
                style={{ backgroundColor: theme.accentSoft, borderColor: `${theme.accent}66`, color: '#fef3c7' }}
              >
                <Trophy className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                <span>Insignia: <strong>{level.rewardTitle}</strong></span>
              </motion.div>

              {/* Lore quote */}
              <blockquote className="italic text-xs text-emerald-300/90 bg-[#12281d] p-3 rounded-md border-l-2 border-emerald-500">
                "{level.lore}"
              </blockquote>

              {/* Level Stats */}
              <div className="grid grid-cols-4 gap-2 bg-[#12261b] p-3 rounded-lg border border-[#1f4231] text-center font-mono">
                <div>
                  <span className="text-[10px] text-slate-400 block">Distancia</span>
                  <span className="text-sm font-bold text-slate-200">{level.targetDistance}m</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Tiempo</span>
                  <span className="text-sm font-bold text-emerald-400">{timeStr}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Casco</span>
                  <span className="text-sm font-bold text-slate-200">{Math.round(player.health)}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Puntos</span>
                  <span className="text-sm font-bold text-amber-300">{player.score}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={onReplayLevel}
                  className="py-2.5 px-3 text-xs font-semibold bg-[#173022] hover:bg-[#204230] border border-[#26533c] text-slate-300 rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  title="Repetir nivel para mejorar estrellas"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Repetir</span>
                </button>

                <button
                  onClick={onOpenLevelSelect}
                  className="py-2.5 px-3 text-xs font-semibold bg-[#173022] hover:bg-[#204230] border border-[#26533c] text-emerald-300 rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  title="Ver avance en el mapa"
                >
                  <Map className="w-4 h-4" />
                  <span>Mapa</span>
                </button>

                <button
                  onClick={onNextLevel}
                  className="flex-1 py-2.5 px-4 text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-md transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-md"
                >
                  <span>Siguiente Nivel</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
