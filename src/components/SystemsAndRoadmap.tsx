import { useState } from 'react';
import { CONSTRUCTION_STAGES, ENGINEERING_NODES } from '../data/projectData';

export function SystemsAndRoadmap() {
  const [activeStageId, setActiveStageId] = useState<number>(1);

  const activeStage =
    CONSTRUCTION_STAGES.find((s) => s.id === activeStageId) ??
    CONSTRUCTION_STAGES[0];

  return (
    <>
      {/* Section 03: Engineering Systems Specification */}
      <section
        id="systems"
        className="border-t border-white/10 bg-[#0d1420] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
          <div className="max-w-[780px]">
            <div className="text-[12px] font-semibold tracking-[0.2em] text-[#d9a066] uppercase">
              03 · Спецификация инженерных систем
            </div>
            <h2
              className="mt-3 font-manrope text-[30px] font-semibold leading-[1.14] tracking-tight text-white sm:text-[40px]"
              style={{ textWrap: 'balance' }}
            >
              Инженерный щит для экстремального горного климата
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-slate-300/90">
              Каждая консольная плита, терраса и стеклянная панель оснащена
              датчиками деформации, температуры и обледенения, объединенными в
              единую BMS-систему управления зданием (KNX / Loxone).
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {ENGINEERING_NODES.map((node) => (
              <article
                key={node.code}
                className="flex flex-col justify-between rounded-[20px] border border-white/10 bg-[#111a29] p-7 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                    <span className="text-[12px] font-semibold tracking-[0.18em] text-[#d9a066] uppercase">
                      {node.code}
                    </span>
                    <span className="text-[12px] font-medium text-emerald-400/90 tabular-nums">
                      {node.metric}
                    </span>
                  </div>
                  <h3 className="mt-5 text-[21px] font-semibold text-white">
                    {node.title}
                  </h3>
                  <p className="mt-3 text-[14px] leading-[1.7] text-slate-300/90">
                    {node.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 04: Construction Technology & 5-Stage Roadmap */}
      <section
        id="roadmap"
        className="border-t border-white/10 bg-[#0a0f18] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
          <div className="max-w-[780px]">
            <div className="text-[12px] font-semibold tracking-[0.2em] text-[#d9a066] uppercase">
              04 · Технология и дорожная карта возведения
            </div>
            <h2
              className="mt-3 font-manrope text-[30px] font-semibold leading-[1.14] tracking-tight text-white sm:text-[40px]"
              style={{ textWrap: 'balance' }}
            >
              Как строится дом на отвесной скале: 5 инженерных этапов
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-slate-300/90">
              Полный цикл реализации проекта составляет от 24 до 30 месяцев с
              привлечением горнопроходческой техники, канатных алмазных пил,
              башенного крана на скальном анкерном фундаменте и команды
              промышленных альпинистов.
            </p>
          </div>

          {/* 5-Stage Interactive Selector */}
          <div
            role="tablist"
            aria-label="Этапы строительства"
            className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
          >
            {CONSTRUCTION_STAGES.map((stage) => {
              const active = stage.id === activeStageId;
              return (
                <button
                  key={stage.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveStageId(stage.id)}
                  className={`cursor-pointer rounded-[16px] border p-4 text-left transition-colors ${
                    active
                      ? 'border-emerald-400/60 bg-white/[0.08] text-white'
                      : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tabular-nums">
                    <span
                      className={active ? 'text-emerald-400' : 'text-[#d9a066]'}
                    >
                      {stage.code.toUpperCase()}
                    </span>
                    <span className="text-slate-400">{stage.months}</span>
                  </div>
                  <div className="mt-2 text-[14px] font-medium leading-snug text-white">
                    {stage.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Stage Engineering Specification */}
          <div className="mt-7 rounded-[22px] border border-white/10 bg-[#111a29] p-7 sm:p-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.18em] text-[#d9a066] uppercase">
                  <span>{activeStage.code}</span>
                  <span aria-hidden="true" className="text-white/30">
                    ·
                  </span>
                  <span className="text-emerald-400/90 tabular-nums">
                    {activeStage.months}
                  </span>
                </div>
                <h3 className="mt-3 text-[26px] font-semibold leading-snug text-white sm:text-[30px]">
                  {activeStage.title}
                </h3>
                <p className="mt-4 text-[15px] leading-[1.7] text-slate-300/90">
                  {activeStage.summary}
                </p>

                <div className="mt-7 border-t border-white/10 pt-5">
                  <div className="text-[11px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                    Задействованные спецсредства и технологии
                  </div>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-200">
                    {activeStage.equipment}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="text-[11px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                  Регламент выполняемых инженерных операций
                </div>
                <ol className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {activeStage.operations.map((op, i) => (
                    <li
                      key={op}
                      className="rounded-[16px] border border-white/10 bg-white/[0.025] p-5"
                    >
                      <div className="text-[13px] font-semibold text-emerald-400 tabular-nums">
                        {String(i + 1).padStart(2, '0')}
                      </div>
                      <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate-200">
                        {op}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
