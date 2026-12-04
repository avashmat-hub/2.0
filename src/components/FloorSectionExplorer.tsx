import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { ExtraOptionId, TIERS } from '../data/projectData';

interface FloorSectionExplorerProps {
  onIncludeInEstimate: (optionId?: ExtraOptionId) => void;
}

const BLUEPRINT_TIERS = [
  { id: 6, y: 58, xLeft: 138, width: 178, label: '06 · +11.400', tag: '' },
  { id: 5, y: 112, xLeft: 118, width: 204, label: '05 · +7.600', tag: '' },
  { id: 4, y: 166, xLeft: 102, width: 222, label: '04 · +3.800', tag: '' },
  { id: 3, y: 220, xLeft: 92, width: 242, label: '03 · 0.000', tag: 'ГРОТ-ВХОД' },
  { id: 2, y: 274, xLeft: 78, width: 250, label: '02 · -4.200', tag: 'POOL' },
  { id: 1, y: 328, xLeft: 122, width: 200, label: '01 · -9.000', tag: '' },
];

export function FloorSectionExplorer({
  onIncludeInEstimate,
}: FloorSectionExplorerProps) {
  // Default to Tier 03 (0.000 м — Парадный ярус) as specified
  const [selectedId, setSelectedId] = useState<number>(3);

  const selectedTier =
    TIERS.find((t) => t.id === selectedId) ?? TIERS[3];

  return (
    <section
      id="section-tiers"
      className="border-t border-white/10 bg-[#0a0f18] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="max-w-[780px]">
          <div className="text-[12px] font-semibold tracking-[0.2em] text-[#d9a066] uppercase">
            02 · Интерактивная поэтажная экспликация
          </div>
          <h2
            className="mt-3 font-manrope text-[30px] font-semibold leading-[1.14] tracking-tight text-white sm:text-[40px]"
            style={{ textWrap: 'balance' }}
          >
            Вертикальное зонирование 6 каскадных ярусов
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-slate-300/90">
            Выберите интересующий ярус на интерактивной схеме разреза или с
            помощью переключателя, чтобы изучить планировку, высотную отметку и
            инженерное назначение каждого этажа.
          </p>
        </div>

        {/* 6-tier horizontal quick switcher */}
        <div
          role="tablist"
          aria-label="Выбор яруса резиденции"
          className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
        >
          {TIERS.map((tier) => {
            const active = tier.id === selectedId;
            return (
              <button
                key={tier.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedId(tier.id)}
                className={`cursor-pointer rounded-[14px] border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-emerald-400/60 bg-white/[0.08] text-white'
                    : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25 hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tabular-nums">
                  <span className={active ? 'text-emerald-400' : 'text-[#d9a066]'}>
                    ЯРУС {tier.code}
                  </span>
                  <span className="text-slate-400">{tier.elevation}</span>
                </div>
                <div className="mt-1.5 line-clamp-2 text-[12px] font-medium leading-snug text-white/90">
                  {tier.shortName}
                </div>
              </button>
            );
          })}
        </div>

        {/* Main 2-column split: Interactive SVG Section Blueprint + Selected Tier Spec */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-7 lg:grid-cols-12">
          {/* Interactive Longitudinal Blueprint A-A */}
          <div className="flex flex-col rounded-[20px] border border-white/10 bg-[#0f1726] p-6 sm:p-7 lg:col-span-5">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="text-[13px] font-semibold text-white">
                  Интерактивный продольный разрез А-А
                </div>
                <div className="mt-1 text-[12px] text-emerald-400/90 tabular-nums">
                  Уровень {selectedTier.id} · {selectedTier.elevationDetail}
                </div>
              </div>
              <span className="text-[11px] text-slate-400">Масштаб 1:200</span>
            </div>

            <div className="my-5 flex-1">
              <svg
                viewBox="0 0 460 445"
                className="h-full w-full"
                role="img"
                aria-label="Интерактивный продольный разрез А-А шести ярусов в скальном массиве"
              >
                <defs>
                  <pattern
                    id="rockHatch"
                    width="12"
                    height="12"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(35)"
                  >
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="12"
                      stroke="rgba(148, 163, 184, 0.14)"
                      strokeWidth="1"
                    />
                  </pattern>
                  <linearGradient id="canyonDrop" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="rgba(56, 189, 248, 0.08)" />
                    <stop offset="100%" stopColor="rgba(15, 23, 38, 0)" />
                  </linearGradient>
                </defs>

                {/* Canyon air background */}
                <rect x="0" y="0" width="460" height="445" fill="#0b1220" rx="12" />
                <rect x="0" y="0" width="120" height="445" fill="url(#canyonDrop)" rx="12" />

                {/* Subtle vertical elevation grid */}
                {[60, 120, 180, 240, 300, 360].map((gx) => (
                  <line
                    key={gx}
                    x1={gx}
                    y1="16"
                    x2={gx}
                    y2="425"
                    stroke="rgba(255,255,255,0.04)"
                    strokeDasharray="3 4"
                  />
                ))}

                {/* Basalt cliff rock profile on right & beneath */}
                <path
                  d="M 295 16 L 448 16 L 448 430 L 148 430 L 178 390 L 315 380 L 322 330 L 328 274 L 336 220 L 324 166 L 320 112 L 316 58 Z"
                  fill="url(#rockHatch)"
                  stroke="rgba(148, 163, 184, 0.35)"
                  strokeWidth="1.2"
                />
                <text
                  x="388"
                  y="44"
                  textAnchor="middle"
                  fill="rgba(203, 213, 225, 0.72)"
                  fontSize="9"
                  fontWeight="600"
                  letterSpacing="0.12em"
                >
                  СКАЛЬНЫЙ МАССИВ
                </text>
                <text
                  x="388"
                  y="57"
                  textAnchor="middle"
                  fill="rgba(148, 163, 184, 0.65)"
                  fontSize="8.5"
                  letterSpacing="0.12em"
                >
                  (БАЗАЛЬТ)
                </text>

                {/* Rock anchors DYWIDAG L=25m */}
                {[92, 146, 200, 254, 308, 355].map((ay) => (
                  <g key={ay}>
                    <line
                      x1="316"
                      y1={ay}
                      x2="432"
                      y2={ay + 22}
                      stroke="rgba(217, 160, 102, 0.55)"
                      strokeWidth="1.2"
                      strokeDasharray="5 3"
                    />
                    <circle cx="432" cy={ay + 22} r="2.2" fill="#d9a066" />
                  </g>
                ))}
                <text
                  x="388"
                  y="142"
                  textAnchor="middle"
                  fill="#d9a066"
                  fontSize="9"
                  fontWeight="600"
                  letterSpacing="0.08em"
                >
                  АНКЕРЫ L=25м
                </text>

                {/* Lower support pylons down to -18.000 */}
                <path
                  d="M 148 378 L 166 378 L 194 428 L 166 428 Z M 224 378 L 246 378 L 268 428 L 236 428 Z"
                  fill="rgba(148, 163, 184, 0.2)"
                  stroke="rgba(148, 163, 184, 0.4)"
                  strokeWidth="1"
                />
                <text
                  x="130"
                  y="416"
                  textAnchor="end"
                  fill="rgba(148, 163, 184, 0.55)"
                  fontSize="8.5"
                >
                  ПИЛОНЫ -18.000
                </text>

                {/* Vertical elevator + spiral staircase core */}
                <rect
                  x="252"
                  y="58"
                  width="30"
                  height="320"
                  fill="rgba(217, 160, 102, 0.1)"
                  stroke="rgba(217, 160, 102, 0.35)"
                  strokeWidth="1"
                />
                <path
                  d="M 255 76 C 279 92, 255 112, 279 130 C 255 148, 279 168, 255 186 C 279 204, 255 224, 279 242 C 255 260, 279 280, 255 298 C 279 316, 255 336, 279 354"
                  fill="none"
                  stroke="rgba(217, 160, 102, 0.55)"
                  strokeWidth="1.2"
                />

                {/* 6 Interactive Clickable Tiers */}
                {BLUEPRINT_TIERS.map((bt) => {
                  const isSelected = bt.id === selectedId;
                  return (
                    <g
                      key={bt.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Ярус ${bt.id}`}
                      onClick={() => setSelectedId(bt.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(bt.id);
                        }
                      }}
                      className="cursor-pointer outline-none"
                    >
                      {/* Room interior volume */}
                      <rect
                        x={bt.xLeft}
                        y={bt.y}
                        width={bt.width}
                        height="44"
                        rx="4"
                        fill={
                          isSelected
                            ? 'rgba(217, 160, 102, 0.24)'
                            : 'rgba(255, 255, 255, 0.04)'
                        }
                        stroke={
                          isSelected
                            ? 'rgba(255, 255, 255, 0.78)'
                            : 'rgba(255, 255, 255, 0.18)'
                        }
                        strokeWidth={isSelected ? '1.5' : '1'}
                      />

                      {/* Cantilevered floor slab with emerald contour glow */}
                      <rect
                        x={bt.xLeft - 14}
                        y={bt.y + 42}
                        width={bt.width + 18}
                        height="6"
                        rx="2"
                        fill={
                          isSelected
                            ? 'rgba(52, 211, 153, 0.9)'
                            : 'rgba(52, 211, 153, 0.35)'
                        }
                      />

                      {/* Pool cutout on Tier 02 */}
                      {bt.id === 2 && (
                        <rect
                          x={bt.xLeft - 10}
                          y={bt.y + 34}
                          width="56"
                          height="8"
                          rx="2"
                          fill="rgba(56, 189, 248, 0.75)"
                        />
                      )}

                      {/* Grotto entrance arch on Tier 03 */}
                      {bt.id === 3 && (
                        <path
                          d={`M ${bt.xLeft + bt.width - 2} ${bt.y + 42} L ${
                            bt.xLeft + bt.width - 2
                          } ${bt.y + 10} Q ${bt.xLeft + bt.width + 24} ${
                            bt.y + 2
                          } ${bt.xLeft + bt.width + 36} ${bt.y + 22} L ${
                            bt.xLeft + bt.width + 36
                          } ${bt.y + 42} Z`}
                          fill={
                            isSelected
                              ? 'rgba(217, 160, 102, 0.45)'
                              : 'rgba(217, 160, 102, 0.18)'
                          }
                          stroke="rgba(217, 160, 102, 0.7)"
                          strokeWidth="1"
                        />
                      )}

                      {/* Elevation label */}
                      <text
                        x={bt.xLeft + 10}
                        y={bt.y + 26}
                        fill={isSelected ? '#ffffff' : 'rgba(226, 232, 240, 0.78)'}
                        fontSize="10.5"
                        fontWeight={isSelected ? '700' : '500'}
                      >
                        {bt.label}
                      </text>

                      {/* Optional callout tag (ГРОТ-ВХОД / POOL) */}
                      {bt.tag && (
                        <text
                          x={
                            bt.id === 3
                              ? bt.xLeft + bt.width + 42
                              : bt.xLeft - 18
                          }
                          y={bt.y + 26}
                          textAnchor={bt.id === 3 ? 'start' : 'end'}
                          fill={bt.id === 2 ? '#38bdf8' : '#d9a066'}
                          fontSize="9"
                          fontWeight="700"
                          letterSpacing="0.06em"
                        >
                          {bt.tag}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[12px] text-slate-400">
              <span>Нажмите на любой ярус на чертеже</span>
              <span className="text-slate-300">
                Связь: Лифт + Винтовая лестница
              </span>
            </div>
          </div>

          {/* Right Detailed Specification Card for the Selected Tier */}
          <div className="flex flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#111a29] lg:col-span-7">
            <div className="relative h-[220px] w-full overflow-hidden bg-[#0a0f18] sm:h-[260px]">
              <img
                src={selectedTier.imageSrc}
                alt={selectedTier.title}
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to top, rgba(17,26,41,0.95) 0%, rgba(17,26,41,0.15) 60%, rgba(10,15,24,0.3) 100%)',
                }}
              />
              <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-3 sm:left-8 sm:right-8">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2.5 text-[12px] font-semibold text-[#d9a066] uppercase tracking-[0.18em]">
                    <span>ЯРУС {selectedTier.code}</span>
                    <span aria-hidden="true" className="text-white/30">
                      ·
                    </span>
                    <span className="text-white/85 normal-case tracking-normal tabular-nums">
                      Отметка: {selectedTier.elevationDetail}
                    </span>
                  </div>
                </div>
                <div className="text-[12px] font-medium text-slate-300 tabular-nums">
                  Высота потолка: {selectedTier.ceilingHeight}
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <h3 className="text-[24px] font-semibold leading-snug text-white sm:text-[28px]">
                {selectedTier.title}
              </h3>
              <p className="mt-2 text-[14px] font-medium text-emerald-400/90">
                {selectedTier.lead}
              </p>
              <p className="mt-4 text-[14px] leading-[1.7] text-slate-300/90">
                {selectedTier.description}
              </p>

              <div className="mt-6 border-t border-white/10 pt-5">
                <div className="text-[12px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                  Экспликация помещений яруса ({selectedTier.areaSummary}):
                </div>
                <ul className="mt-3.5 space-y-2.5 text-[14px] text-slate-200">
                  {selectedTier.rooms.map((room) => (
                    <li key={room} className="flex gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d9a066]"
                      />
                      <span>{room}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 rounded-[14px] border border-white/10 bg-white/[0.03] p-4">
                <div className="text-[11px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                  Инженерная особенность яруса
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-200">
                  {selectedTier.engineeringFeature}
                </p>
              </div>

              <div className="mt-auto flex items-center justify-end pt-6">
                <button
                  type="button"
                  onClick={() =>
                    onIncludeInEstimate(selectedTier.linkedOptionId)
                  }
                  className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-3 text-[13px] font-semibold text-[#0d1420] transition-colors hover:bg-slate-200"
                >
                  Учесть в смете
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
