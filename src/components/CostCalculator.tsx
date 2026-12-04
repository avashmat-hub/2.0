import { ArrowRight, Check } from 'lucide-react';
import {
  AUTONOMY_OPTIONS,
  AutonomyTierId,
  calculateEstimate,
  EXTRA_OPTIONS,
  ExtraOptionId,
  GLAZING_OPTIONS,
  GlazingTierId,
} from '../data/projectData';

export interface CalculatorState {
  areaSqm: number;
  glazingId: GlazingTierId;
  autonomyId: AutonomyTierId;
  extras: Record<ExtraOptionId, boolean>;
}

interface CostCalculatorProps {
  state: CalculatorState;
  onChange: (next: CalculatorState) => void;
  onFixConfiguration: (summaryText: string) => void;
}

const AREA_PRESETS = [
  { area: 850, label: '850 м² (4 яруса)' },
  { area: 1450, label: '1 450 м² (Эталон с фото — 6 ярусов)' },
  { area: 2200, label: '2 200 м² (7 ярусов + вертодром)' },
];

function formatRub(val: number): string {
  return val.toLocaleString('ru-RU') + ' ₽';
}

export function CostCalculator({
  state,
  onChange,
  onFixConfiguration,
}: CostCalculatorProps) {
  const estimate = calculateEstimate(
    state.areaSqm,
    state.glazingId,
    state.autonomyId,
    state.extras
  );

  const toggleExtra = (id: ExtraOptionId) => {
    onChange({
      ...state,
      extras: {
        ...state.extras,
        [id]: !state.extras[id],
      },
    });
  };

  const handlePresetClick = (area: number) => {
    onChange({
      ...state,
      areaSqm: area,
      extras:
        area === 2200 ? { ...state.extras, helipad: true } : state.extras,
    });
  };

  const handleLockConfig = () => {
    const glazing =
      GLAZING_OPTIONS.find((g) => g.id === state.glazingId)?.name ?? '';
    const autonomy =
      AUTONOMY_OPTIONS.find((a) => a.id === state.autonomyId)?.name ?? '';
    const activeExtras = EXTRA_OPTIONS.filter((o) => state.extras[o.id]).map(
      (o) => o.title
    );

    const summary = [
      `Площадь: ${state.areaSqm.toLocaleString('ru-RU')} м²`,
      `Остекление: ${glazing}`,
      `Автономность: ${autonomy}`,
      activeExtras.length > 0 ? `Опции: ${activeExtras.join(', ')}` : '',
      `Ориентировочный бюджет: ${formatRub(estimate.totalRub)} (${estimate.months} мес.)`,
    ]
      .filter(Boolean)
      .join(' · ');

    onFixConfiguration(summary);
  };

  return (
    <section
      id="calculator"
      className="border-t border-white/10 bg-[#0d1420] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="max-w-[780px]">
          <div className="text-[12px] font-semibold tracking-[0.2em] text-[#d9a066] uppercase">
            05 · Финансовая модель и конфигуратор
          </div>
          <h2
            className="mt-3 font-manrope text-[30px] font-semibold leading-[1.14] tracking-tight text-white sm:text-[40px]"
            style={{ textWrap: 'balance' }}
          >
            Калькулятор сметы и сроков строительства SKY RIFT
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-slate-300/90">
            Настройте ключевые параметры вашей будущей скальной резиденции:
            площадь каскадных ярусов, категорию горнопроходческих работ, тип
            панорамного остекления и уровень энергетической автономности.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Controls */}
          <div className="space-y-9 lg:col-span-7">
            {/* 1. Area slider */}
            <div className="rounded-[20px] border border-white/10 bg-[#111a29] p-6 sm:p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <label
                  htmlFor="skyrift-area"
                  className="text-[15px] font-semibold text-white"
                >
                  1. Общая площадь резиденции (включая грот в скале)
                </label>
                <span className="font-manrope text-[26px] font-semibold text-emerald-400 tabular-nums">
                  {state.areaSqm.toLocaleString('ru-RU')} м²
                </span>
              </div>

              <div className="mt-5">
                <input
                  id="skyrift-area"
                  type="range"
                  min={850}
                  max={2200}
                  step={50}
                  value={state.areaSqm}
                  onChange={(e) =>
                    onChange({
                      ...state,
                      areaSqm: Number(e.target.value),
                    })
                  }
                  className="skyrift-slider"
                />
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {AREA_PRESETS.map((preset) => {
                  const active = state.areaSqm === preset.area;
                  return (
                    <button
                      key={preset.area}
                      type="button"
                      onClick={() => handlePresetClick(preset.area)}
                      className={`cursor-pointer rounded-lg border px-3.5 py-2 text-[12px] font-medium transition-colors ${
                        active
                          ? 'border-white/50 bg-white text-[#0d1420]'
                          : 'border-white/12 bg-white/[0.03] text-slate-300 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Glazing & Facades */}
            <div className="rounded-[20px] border border-white/10 bg-[#111a29] p-6 sm:p-7">
              <div className="text-[15px] font-semibold text-white">
                2. Комплектация панорамного остекления и фасадов
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {GLAZING_OPTIONS.map((opt) => {
                  const active = state.glazingId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ ...state, glazingId: opt.id })}
                      className={`flex cursor-pointer flex-col rounded-[14px] border p-4 text-left transition-colors ${
                        active
                          ? 'border-emerald-400/70 bg-white/[0.08]'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                      }`}
                    >
                      <span className="text-[11px] font-semibold tracking-[0.14em] text-[#d9a066] uppercase">
                        {opt.name}
                      </span>
                      <span className="mt-1.5 text-[14px] font-semibold text-white">
                        {opt.tag}
                      </span>
                      <span className="mt-1.5 text-[12px] leading-relaxed text-slate-400">
                        {opt.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Autonomy & Geothermal */}
            <div className="rounded-[20px] border border-white/10 bg-[#111a29] p-6 sm:p-7">
              <div className="text-[15px] font-semibold text-white">
                3. Категория инженерной автономности и геотермии
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {AUTONOMY_OPTIONS.map((opt) => {
                  const active = state.autonomyId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ ...state, autonomyId: opt.id })}
                      className={`flex cursor-pointer flex-col rounded-[14px] border p-4 text-left transition-colors ${
                        active
                          ? 'border-emerald-400/70 bg-white/[0.08]'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                      }`}
                    >
                      <span className="text-[11px] font-semibold tracking-[0.14em] text-[#d9a066] uppercase">
                        {opt.name}
                      </span>
                      <span className="mt-1.5 text-[14px] font-semibold text-white">
                        {opt.tag}
                      </span>
                      <span className="mt-1.5 text-[12px] leading-relaxed text-slate-400">
                        {opt.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Special Architectural & Wellness Options */}
            <div className="rounded-[20px] border border-white/10 bg-[#111a29] p-6 sm:p-7">
              <div className="text-[15px] font-semibold text-white">
                4. Специальные архитектурные и велнес-опции
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {EXTRA_OPTIONS.map((opt) => {
                  const checked = state.extras[opt.id];
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleExtra(opt.id)}
                      className={`flex cursor-pointer items-start gap-3.5 rounded-[14px] border p-4 text-left transition-colors ${
                        checked
                          ? 'border-emerald-400/60 bg-white/[0.07]'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                          checked
                            ? 'border-emerald-400 bg-emerald-400 text-[#0a0f18]'
                            : 'border-white/25 bg-transparent'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-semibold leading-snug text-white">
                          {opt.title}
                        </span>
                        <span className="mt-1 block text-[12px] leading-relaxed text-slate-400">
                          {opt.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Sticky Summary Card */}
          <aside className="rounded-[22px] border border-white/15 bg-[#0a0f18] p-7 sm:p-8 lg:sticky lg:top-24 lg:col-span-5">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <div className="text-[11px] font-semibold tracking-[0.18em] text-[#d9a066] uppercase">
                  Предварительный расчет
                </div>
                <h3 className="mt-1 text-[22px] font-semibold text-white">
                  Инвестиционная смета
                </h3>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-slate-400">Срок цикла</div>
                <div className="mt-0.5 text-[20px] font-semibold text-emerald-400 tabular-nums">
                  {estimate.months} мес.
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="text-[13px] text-slate-400">
                Ориентировочный бюджет реализации «под ключ»
              </div>
              <div className="mt-2 font-manrope text-[34px] font-bold tracking-tight text-white tabular-nums sm:text-[40px]">
                {formatRub(estimate.totalRub)}
              </div>
              <div className="mt-1.5 text-[13px] text-slate-400 tabular-nums">
                ≈ {formatRub(estimate.perSqmRub)} / м² (включая геотехнику и
                скальные работы)
              </div>
            </div>

            <dl className="mt-7 space-y-3.5 border-y border-white/10 py-6 text-[13.5px]">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-300">
                  Геологоразведка, алмазная резка и анкеры:
                </dt>
                <dd className="shrink-0 font-semibold text-white tabular-nums">
                  {estimate.geoMln} млн ₽
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-300">
                  Монолитный консольный каркас (B45/F300):
                </dt>
                <dd className="shrink-0 font-semibold text-white tabular-nums">
                  {estimate.monolithMln} млн ₽
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-300">
                  Фасадное остекление и отделка термокедром:
                </dt>
                <dd className="shrink-0 font-semibold text-white tabular-nums">
                  {estimate.facadeMln} млн ₽
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-300">
                  Автономная инженерия, лифты и SPA-комплекс:
                </dt>
                <dd className="shrink-0 font-semibold text-white tabular-nums">
                  {estimate.mepMln} млн ₽
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleLockConfig}
              className="group mt-7 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-[13.5px] font-semibold text-[#0d1420] transition-colors hover:bg-slate-200"
            >
              Зафиксировать комплектацию и получить детальную смету
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
            </button>

            <p className="mt-4 text-[12px] leading-relaxed text-slate-400">
              Расчет включает ПИР (проектно-изыскательские работы), высотную
              логистику и комплектацию интерьеров.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
