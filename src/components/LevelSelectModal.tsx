import React, { useMemo, useState } from 'react';
import { LevelConfig, LevelProgress } from '../types/game';
import { X, Lock, Star, Play, Compass, Map as MapIcon, List, Check, Trophy, Waves } from 'lucide-react';

interface LevelSelectModalProps {
  levels: LevelConfig[];
  progress: Record<number, LevelProgress>;
  currentLevelId: number;
  onSelectLevel: (levelId: number) => void;
  onClose: () => void;
}

const WEATHER_LABELS: Record<LevelConfig['weather'], string> = {
  SUNNY: 'Soleado',
  MIST: 'Niebla',
  RAIN: 'Lluvia',
  SUNSET: 'Atardecer',
  STORM: 'Tormenta',
  GOLDEN_HOUR: 'Hora dorada',
};

// Carefully spaced winding river coordinates from Level 1 (Puerto Inírida) to Level 10 (Cerros de Mavecure)
const MAP_NODES: Array<{ x: number; y: number; labelPos: 'top' | 'bottom' }> = [
  { x: 75, y: 360, labelPos: 'bottom' },   // 1
  { x: 180, y: 315, labelPos: 'top' },     // 2
  { x: 265, y: 375, labelPos: 'bottom' },  // 3
  { x: 355, y: 280, labelPos: 'top' },     // 4
  { x: 275, y: 185, labelPos: 'top' },     // 5
  { x: 390, y: 120, labelPos: 'top' },     // 6
  { x: 495, y: 225, labelPos: 'bottom' },  // 7
  { x: 565, y: 330, labelPos: 'bottom' },  // 8
  { x: 645, y: 205, labelPos: 'top' },     // 9
  { x: 720, y: 108, labelPos: 'bottom' },  // 10
];

function buildSegmentPath(a: { x: number; y: number }, b: { x: number; y: number }): string {
  const dx = b.x - a.x;
  const cx1 = a.x + dx * 0.45;
  const cy1 = a.y;
  const cx2 = a.x + dx * 0.55;
  const cy2 = b.y;
  return `M ${a.x} ${a.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${b.x} ${b.y}`;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  levels,
  progress,
  currentLevelId,
  onSelectLevel,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [selectedId, setSelectedId] = useState<number>(currentLevelId);

  const stats = useMemo(() => {
    let completed = 0;
    let totalStars = 0;
    let navigatedMeters = 0;
    let totalMeters = 0;
    let nextUnlockedId = 1;

    levels.forEach((lvl) => {
      totalMeters += lvl.targetDistance;
      const p = progress[lvl.id] || { unlocked: lvl.id === 1, stars: 0, highScore: 0, completed: false };
      if (p.completed) {
        completed += 1;
        navigatedMeters += lvl.targetDistance;
      }
      totalStars += p.stars || 0;
      if (p.unlocked && lvl.id >= nextUnlockedId) {
        nextUnlockedId = lvl.id;
      }
    });

    const pct = levels.length > 0 ? Math.round((completed / levels.length) * 100) : 0;
    return { completed, totalStars, navigatedMeters, totalMeters, pct, nextUnlockedId };
  }, [levels, progress]);

  const selectedLevel = levels.find((l) => l.id === selectedId) || levels[0];
  const selectedProgress = progress[selectedLevel.id] || {
    unlocked: selectedLevel.id === 1,
    stars: 0,
    highScore: 0,
    completed: false,
  };

  const fullRiverPath = useMemo(() => {
    if (MAP_NODES.length === 0) return '';
    let d = `M ${MAP_NODES[0].x} ${MAP_NODES[0].y}`;
    for (let i = 0; i < MAP_NODES.length - 1; i++) {
      const a = MAP_NODES[i];
      const b = MAP_NODES[i + 1];
      const dx = b.x - a.x;
      d += ` C ${a.x + dx * 0.45} ${a.y}, ${a.x + dx * 0.55} ${b.y}, ${b.x} ${b.y}`;
    }
    return d;
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#0b1913] border border-[#234736] rounded-xl max-w-4xl w-full text-slate-200 overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 border-b border-[#1c3b2d] flex flex-wrap items-center justify-between gap-3 bg-[#0e2119]">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <h2 className="font-serif text-lg md:text-xl font-bold text-amber-100 leading-tight">
                Mapa de la Expedición Guainía
              </h2>
              <p className="text-xs text-slate-400">
                Recorrido fluvial desde Puerto Inírida hasta los Cerros de Mavecure
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Map / List Toggle */}
            <div className="flex items-center bg-[#08130e] border border-[#1f3d2e] rounded-lg p-0.5 text-xs">
              <button
                onClick={() => setViewMode('map')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Mapa</span>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Lista</span>
              </button>
            </div>

            <button
              onClick={onClose}
              aria-label="Cerrar mapa"
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Expedition Progress Summary Bar */}
        <div className="px-4 py-3 bg-[#091510] border-b border-[#193528] flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5 font-mono text-emerald-300">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <strong>{stats.completed}</strong>/{levels.length} niveles superados
              </span>
              <span className="flex items-center gap-1.5 font-mono text-amber-300">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <strong>{stats.totalStars}</strong>/{levels.length * 3} estrellas
              </span>
              <span className="flex items-center gap-1.5 font-mono text-cyan-300">
                <Waves className="w-3.5 h-3.5 text-cyan-400" />
                <strong>{(stats.navigatedMeters / 1000).toFixed(1)}</strong>/{(stats.totalMeters / 1000).toFixed(1)} km
              </span>
            </div>
            <span className="font-mono text-amber-400 font-bold">{stats.pct}%</span>
          </div>
          <div className="w-full h-2 bg-[#132920] rounded-full overflow-hidden border border-[#1f4232]">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 transition-all duration-500"
              style={{ width: `${Math.max(stats.pct, stats.completed > 0 ? 4 : 0)}%` }}
            />
          </div>
        </div>

        {/* Main Body */}
        {viewMode === 'map' ? (
          <div className="p-3 sm:p-4 overflow-y-auto flex-1 flex flex-col gap-3">
            {/* Interactive SVG River Route Map */}
            <div className="relative w-full rounded-xl border border-[#1f4232] bg-[#07150f] overflow-hidden shadow-inner">
              <svg
                viewBox="0 0 800 440"
                className="w-full h-auto block select-none"
                role="img"
                aria-label="Mapa del recorrido de los 10 niveles del río Guainía"
              >
                <defs>
                  <radialGradient id="jungleGlow" cx="75%" cy="22%" r="45%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#07150f" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="riverBase" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#123135" />
                    <stop offset="50%" stopColor="#0f2f36" />
                    <stop offset="100%" stopColor="#1d352d" />
                  </linearGradient>
                  <linearGradient id="riverDone" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="65%" stopColor="#2dd4bf" />
                    <stop offset="100%" stopColor="#fbbf24" />
                  </linearGradient>
                  <filter id="glowSoft" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Ambient Jungle Background */}
                <rect x="0" y="0" width="800" height="440" fill="#07150f" />
                <rect x="0" y="0" width="800" height="440" fill="url(#jungleGlow)" />

                {/* Subtle topographic contour lines */}
                <path d="M 0 110 Q 150 60 320 115 T 620 65 T 800 90" fill="none" stroke="#132e22" strokeWidth="1.5" />
                <path d="M 0 235 Q 200 185 380 245 T 800 205" fill="none" stroke="#11291e" strokeWidth="1.5" />
                <path d="M 0 390 Q 210 340 430 405 T 800 355" fill="none" stroke="#11291e" strokeWidth="1.5" />

                {/* Symbolic jungle canopy clusters */}
                {[
                  [60, 70, 26], [110, 145, 22], [150, 82, 18], [520, 75, 22],
                  [70, 230, 20], [160, 210, 24], [430, 355, 24], [690, 330, 28],
                  [745, 265, 22], [650, 375, 20], [500, 390, 18], [210, 415, 16],
                ].map(([cx, cy, r], i) => (
                  <circle key={i} cx={cx} cy={cy} r={r} fill="#0e261a" stroke="#163a28" strokeWidth="1" />
                ))}

                {/* Sacred Cerros de Mavecure monoliths behind Level 10 */}
                <g opacity="0.88">
                  <path d="M 658 106 L 675 56 L 690 48 L 703 58 L 716 106 Z" fill="#1e2d29" stroke="#3b544c" strokeWidth="1" />
                  <path d="M 692 106 L 708 38 L 725 26 L 743 38 L 758 106 Z" fill="#253631" stroke="#b48a3e" strokeWidth="1.2" />
                  <path d="M 744 106 L 756 62 L 770 52 L 784 62 L 796 106 Z" fill="#1e2d29" stroke="#476359" strokeWidth="1" />
                </g>

                {/* Compass rose decoration (bottom right) */}
                <g transform="translate(745, 385)" opacity="0.55">
                  <circle r="22" fill="none" stroke="#2d5b45" strokeWidth="1" />
                  <path d="M 0 -18 L 4 0 L 0 18 L -4 0 Z" fill="#fbbf24" />
                  <path d="M -18 0 L 0 -4 L 18 0 L 0 4 Z" fill="#34d399" />
                  <text y="-25" textAnchor="middle" fill="#a7f3d0" fontSize="9" fontFamily="monospace">N</text>
                </g>

                {/* River banks outline */}
                <path
                  d={fullRiverPath}
                  fill="none"
                  stroke="#1c3f2e"
                  strokeWidth="36"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Uncompleted river channel base */}
                <path
                  d={fullRiverPath}
                  fill="none"
                  stroke="url(#riverBase)"
                  strokeWidth="26"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Completed segments glow */}
                {levels.slice(0, -1).map((lvl, idx) => {
                  const p = progress[lvl.id] || { unlocked: lvl.id === 1, stars: 0, highScore: 0, completed: false };
                  if (!p.completed) return null;
                  const segPath = buildSegmentPath(MAP_NODES[idx], MAP_NODES[idx + 1]);
                  return (
                    <g key={`seg-${lvl.id}`}>
                      <path
                        d={segPath}
                        fill="none"
                        stroke="url(#riverDone)"
                        strokeWidth="12"
                        strokeLinecap="round"
                        filter="url(#glowSoft)"
                        opacity="0.85"
                      />
                    </g>
                  );
                })}

                {/* Dashed current flow guide line */}
                <path
                  d={fullRiverPath}
                  fill="none"
                  stroke="#5eead4"
                  strokeWidth="1.5"
                  strokeDasharray="6 10"
                  opacity="0.32"
                />

                {/* Origin badge */}
                <text x="75" y="418" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="monospace" opacity="0.85">
                  PUERTO INÍRIDA
                </text>
                {/* Destination badge */}
                <text x="720" y="20" textAnchor="middle" fill="#fcd34d" fontSize="10" fontFamily="monospace" fontWeight="bold">
                  CERROS DE MAVECURE
                </text>

                {/* Level Nodes 1..10 */}
                {levels.map((lvl, idx) => {
                  const node = MAP_NODES[idx];
                  if (!node) return null;
                  const p = progress[lvl.id] || { unlocked: lvl.id === 1, stars: 0, highScore: 0, completed: false };
                  const isSelected = lvl.id === selectedId;
                  const isCurrentFrontier = p.unlocked && !p.completed && lvl.id === stats.nextUnlockedId;
                  const labelY = node.labelPos === 'top' ? node.y - 30 : node.y + 38;
                  const starsY = node.labelPos === 'top' ? node.y + 27 : node.y - 25;

                  const shortName =
                    lvl.name.length > 19 ? `${lvl.name.slice(0, 17).trim()}…` : lvl.name;

                  return (
                    <g
                      key={lvl.id}
                      transform={`translate(${node.x}, ${node.y})`}
                      onClick={() => setSelectedId(lvl.id)}
                      className="cursor-pointer"
                    >
                      {/* Pulsing halo for current frontier / selected */}
                      {(isCurrentFrontier || isSelected) && (
                        <circle
                          r={isSelected ? 26 : 23}
                          fill="none"
                          stroke={isSelected ? '#fbbf24' : '#34d399'}
                          strokeWidth={isSelected ? 2.5 : 2}
                          opacity={isSelected ? 0.9 : 0.65}
                          className={isCurrentFrontier ? 'animate-pulse' : undefined}
                        />
                      )}

                      {/* Main node circle */}
                      <circle
                        r="18"
                        fill={
                          p.completed
                            ? '#065f46'
                            : p.unlocked
                            ? '#78350f'
                            : '#141e1a'
                        }
                        stroke={
                          p.completed
                            ? '#34d399'
                            : p.unlocked
                            ? '#fbbf24'
                            : '#334155'
                        }
                        strokeWidth={isSelected ? 3 : 2}
                      />

                      {/* Node number / icon */}
                      {p.completed ? (
                        <text
                          y="5"
                          textAnchor="middle"
                          fill="#ecfdf5"
                          fontSize="13"
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          {lvl.id}✓
                        </text>
                      ) : p.unlocked ? (
                        <text
                          y="5"
                          textAnchor="middle"
                          fill="#fef3c7"
                          fontSize="14"
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          {lvl.id}
                        </text>
                      ) : (
                        <text
                          y="5"
                          textAnchor="middle"
                          fill="#64748b"
                          fontSize="12"
                          fontFamily="monospace"
                        >
                          {lvl.id}
                        </text>
                      )}

                      {/* Tiny star pips for unlocked levels */}
                      {p.unlocked && (
                        <g transform={`translate(0, ${starsY - node.y})`}>
                          {[0, 1, 2].map((s) => (
                            <circle
                              key={s}
                              cx={(s - 1) * 9}
                              cy="0"
                              r="3"
                              fill={s < p.stars ? '#fbbf24' : '#1f3329'}
                              stroke={s < p.stars ? '#f59e0b' : '#334155'}
                              strokeWidth="0.8"
                            />
                          ))}
                        </g>
                      )}

                      {/* Mini canoe marker on the current frontier node */}
                      {isCurrentFrontier && (
                        <g transform="translate(22, -18) rotate(-25)">
                          <ellipse cx="0" cy="0" rx="10" ry="4" fill="#b45309" stroke="#fde68a" strokeWidth="1" />
                          <circle cx="-3" cy="0" r="1.6" fill="#fef3c7" />
                          <circle cx="3" cy="0" r="1.6" fill="#fef3c7" />
                        </g>
                      )}

                      {/* Compact label */}
                      <text
                        y={labelY - node.y}
                        textAnchor="middle"
                        fill={p.unlocked ? '#e2f1ea' : '#64748b'}
                        fontSize="10"
                        fontWeight={isSelected ? 'bold' : 'normal'}
                      >
                        {shortName}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Map Legend */}
              <div className="px-3 py-2 bg-[#06100c]/90 border-t border-[#183327] flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                  Superado
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                  Disponible / Actual
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-700 border border-slate-500 inline-block" />
                  Bloqueado
                </span>
              </div>
            </div>

            {/* Selected Level Detail Panel */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-[#0f241a] border border-[#224835] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold font-mono text-base shrink-0 ${
                    selectedProgress.completed
                      ? 'bg-emerald-900/90 text-emerald-300 border border-emerald-500/60'
                      : selectedProgress.unlocked
                      ? 'bg-amber-950/90 text-amber-300 border border-amber-500/60'
                      : 'bg-slate-800 text-slate-500 border border-slate-700'
                  }`}
                >
                  {selectedProgress.unlocked ? selectedLevel.id : <Lock className="w-4 h-4" />}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-sm sm:text-base text-amber-100">
                      Nivel {selectedLevel.id}: {selectedLevel.name}
                    </h3>
                    {selectedProgress.completed && (
                      <span className="text-[10px] font-mono uppercase bg-emerald-950 text-emerald-300 border border-emerald-600/50 px-1.5 py-0.5 rounded-sm">
                        Superado
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-emerald-400/90 font-medium">
                    {selectedLevel.landmark} · {selectedLevel.targetDistance}m · {WEATHER_LABELS[selectedLevel.weather]}
                  </p>
                  <p className="text-xs text-slate-300 mt-1 max-w-xl">
                    {selectedLevel.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] font-mono text-slate-400">
                    <span className="flex items-center gap-1 text-amber-300/90">
                      <Trophy className="w-3 h-3" />
                      {selectedLevel.rewardTitle}
                    </span>
                    {selectedProgress.highScore > 0 && (
                      <span>Récord: {selectedProgress.highScore.toLocaleString()} pts</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1c3c2c]">
                {selectedProgress.unlocked && (
                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((starNum) => (
                      <Star
                        key={starNum}
                        className={`w-4 h-4 ${
                          starNum <= selectedProgress.stars
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                )}

                {selectedProgress.unlocked ? (
                  <button
                    onClick={() => {
                      onSelectLevel(selectedLevel.id);
                      onClose();
                    }}
                    className="px-4 py-2 text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{selectedLevel.id === currentLevelId ? 'Continuar' : 'Navegar'}</span>
                  </button>
                ) : (
                  <span className="text-xs text-slate-500 flex items-center gap-1 font-medium px-3 py-1.5 bg-black/30 rounded-md border border-slate-800">
                    <Lock className="w-3.5 h-3.5" />
                    Bloqueado
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Classic List View */
          <div className="p-4 md:p-5 overflow-y-auto space-y-2.5 flex-1">
            {levels.map((lvl) => {
              const lvlProgress = progress[lvl.id] || {
                unlocked: lvl.id === 1,
                stars: 0,
                highScore: 0,
                completed: false,
              };
              const isUnlocked = lvlProgress.unlocked;
              const isSelected = lvl.id === currentLevelId;

              return (
                <div
                  key={lvl.id}
                  className={`p-3 rounded-lg border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isUnlocked
                      ? isSelected
                        ? 'bg-[#142e22] border-emerald-500/80 shadow-md'
                        : 'bg-[#0f241a] hover:bg-[#142d20] border-[#224835]'
                      : 'bg-black/40 border-slate-800 opacity-60'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold font-mono text-sm shrink-0 ${
                        lvlProgress.completed
                          ? 'bg-emerald-900 text-emerald-200 border border-emerald-500/60'
                          : isUnlocked
                          ? 'bg-amber-950 text-amber-300 border border-amber-600/50'
                          : 'bg-slate-800 text-slate-500 border border-slate-700'
                      }`}
                    >
                      {lvlProgress.completed ? <Check className="w-4 h-4" /> : isUnlocked ? lvl.id : <Lock className="w-4 h-4 text-slate-500" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-sm text-slate-100">
                          {lvl.id}. {lvl.name}
                        </h3>
                        {lvl.id === 10 && (
                          <span className="text-[10px] font-mono uppercase bg-amber-950 text-amber-300 border border-amber-600/50 px-1.5 py-0.5 rounded-sm">
                            Cerros Sagrados
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-emerald-400/90 font-medium">
                        {lvl.landmark} · {lvl.targetDistance}m · {WEATHER_LABELS[lvl.weather]}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                        {lvl.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1a3829]">
                    {isUnlocked && (
                      <div className="flex items-center gap-1">
                        {[1, 2, 3].map((starNum) => (
                          <Star
                            key={starNum}
                            className={`w-4 h-4 ${
                              starNum <= lvlProgress.stars
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                    )}

                    {isUnlocked ? (
                      <button
                        onClick={() => {
                          onSelectLevel(lvl.id);
                          onClose();
                        }}
                        className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-md transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{isSelected ? 'Continuar' : 'Navegar'}</span>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                        <Lock className="w-3.5 h-3.5" />
                        Bloqueado
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer info */}
        <div className="px-4 py-3 border-t border-[#1c3b2d] bg-[#0a1611] text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>Haz clic en cualquier tramo del mapa para ver detalles o iniciar la navegación.</span>
          <span className="font-mono text-emerald-400">
            {stats.completed} / {levels.length} superados
          </span>
        </div>
      </div>
    </div>
  );
};
