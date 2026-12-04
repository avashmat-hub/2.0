import { ArrowDownRight, Calculator, Layers } from 'lucide-react';

interface OverviewAndArchitectureProps {
  onScrollToSection: (id: string) => void;
}

const KPI_METRICS = [
  {
    label: 'Общая площадь',
    value: '1 450 м²',
    sub: '+ 480 м² каскадных террас',
  },
  {
    label: 'Этажность в скале',
    value: '6 ярусов',
    sub: 'Винтовой атриум + лифт',
  },
  {
    label: 'Высота над рекой',
    value: '420 м',
    sub: 'Панорама каньона 270°',
  },
  {
    label: 'Энергостандарт',
    value: 'A++',
    sub: 'Геотермия в скале',
  },
];

const DISCIPLINES = [
  {
    section: 'Раздел КР · Геотехника',
    title: 'Анкерное крепление и консольный монолит',
    intro:
      'Устойчивость 6-уровневой структуры над 420-метровым обрывом обеспечивается пространственной рамой-ядром, защемленной в скальном массиве с помощью преднапряженных буроинъекционных анкеров.',
    bullets: [
      {
        lead: 'Глубинные скальные анкеры:',
        body: '48 высокопрочных тросовых анкеров DYWIDAG длиной до 25 метров, зацементированных в коренную породу под углом 15–35°.',
      },
      {
        lead: 'Спецбетон B45 / F300 / W12:',
        body: 'Монолитный железобетонный каркас с добавлением кристаллической гидроизоляции и базальтовой фибры, выдерживающий 300 циклов замораживания.',
      },
      {
        lead: 'Преднапряженные консоли до 6,2 м:',
        body: 'Криволинейные плиты перекрытий с канатами преднапряжения, встроенным кабельным обогревом кромок и контурной LED-линией (IP68).',
      },
      {
        lead: 'Нижние опорные пилоны:',
        body: 'Мощные железобетонные контрфорсы на отметке -18.000 м, передающие вертикальную нагрузку на нижний скальный уступ.',
      },
    ],
    metricLabel: 'Коэффициент запаса прочности',
    metricValue: 'K = 2.85 (СНиП / Eurocode 8)',
    image: './assets/aistudio/IMG_8864_73fd6ce1.png',
  },
  {
    section: 'Раздел АР · Фасадные системы',
    title: 'Антиобледенительное остекление и термокедр',
    intro:
      'Экстремальная ветровая нагрузка каньона и зимние температуры до -38°C потребовали применения авиационных стандартов герметичности и активного электрообогрева стеклопакетов.',
    bullets: [
      {
        lead: 'Стеклопакеты Guardian SunGuard (68 мм):',
        body: 'Трехкамерные джамбо-пакеты (закаленный триплекс 10+10 мм снаружи), заполненные криптоном и аргоном, с селективным ИК-напылением.',
      },
      {
        lead: 'Греющее стекло ThermoGlass:',
        body: 'Прозрачный токопроводящий слой внутри стеклопакета предотвращает запотевание, наледь и холодное излучение от панорамных окон высотой 3,8 м.',
      },
      {
        lead: 'Натуральный термокедр и лиственница:',
        body: 'Фасадные панели и потолки софитов выполнены из вакуумно-термированного канадского красного кедра, устойчивого к влаге и УФ-лучам.',
      },
      {
        lead: 'Цельностеклянные парапеты террас:',
        body: 'Бесстоечное ограждение из осветленного триплекса 24 мм в скрытом алюминиевом профиле с дренажным подогревом.',
      },
    ],
    metricLabel: 'Сопротивление теплопередаче',
    metricValue: 'R₀ = 1.68 м²·°C/Вт',
    image: './assets/aistudio/IMG_8866_dc447b56.jpeg',
  },
  {
    section: 'Раздел ИОС · Автономность',
    title: 'Геотермия скалы и жизнеобеспечение',
    intro:
      'Резиденция способна функционировать в полностью автономном режиме до 90 суток благодаря отбору низкопотенциального тепла недр утеса и собственному водозабору.',
    bullets: [
      {
        lead: 'Скальный геотермальный контур:',
        body: '12 наклонных геотермальных зондов глубиной по 140 м в толще скалы обеспечивают работу каскада тепловых насосов мощностью 110 кВт (COP 4.8).',
      },
      {
        lead: 'Климат-контроль с рекуперацией 92%:',
        body: 'Приточно-вытяжные установки с роторными энтальпийными рекуператорами, адиабатическим увлажнением и фильтрацией класса F9/HEPA.',
      },
      {
        lead: 'Интеллектуальное снеготаяние:',
        body: 'Гидравлические контуры с антифризом под всеми открытыми террасами, ступенями скального грота и вокруг уличного инфинити-бассейна.',
      },
      {
        lead: 'Артезианская скважина и биоочистка:',
        body: 'Глубинный водозабор (185 м) с минерализацией и замкнутая станция глубокой мембранной биоочистки стоков.',
      },
    ],
    metricLabel: 'Резерв энергохранилища',
    metricValue: '240 кВт·ч LiFePO4 + ДГУ',
    image: './assets/aistudio/IMG_8870_23553fcc.jpeg',
  },
];

export function OverviewAndArchitecture({
  onScrollToSection,
}: OverviewAndArchitectureProps) {
  return (
    <>
      {/* Project Overview & Architectural Schema */}
      <section
        id="overview"
        className="relative border-t border-white/10 bg-[#0a0f18] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
          {/* Top split: Dossier introduction & action buttons */}
          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] font-medium tracking-[0.18em] text-[#d9a066] uppercase">
                <span>Инженерный проект класса De Luxe</span>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="text-white/65">Каньонный тип</span>
              </div>
              <h2
                className="mt-4 font-manrope text-[32px] font-semibold leading-[1.1] tracking-tight text-white sm:text-[44px] lg:text-[52px]"
                style={{ textWrap: 'balance' }}
              >
                Проект SKY RIFT: Архитектура на грани возможного
              </h2>
              <p className="mt-6 max-w-[760px] text-[15px] leading-[1.7] text-slate-300/90 sm:text-[16px]">
                Эксклюзивная шестиуровневая резиденция, интегрированная методом
                алмазной выемки прямо в вертикальный известняково-базальтовый
                утес над заснеженной долиной реки. Каскад криволинейных
                железобетонных консолей с контурным изумрудным свечением,
                трехкамерное панорамное остекление с подогревом, фасады из
                канадского термокедра, внутренняя скульптурная винтовая
                лестница, открытый термальный инфинити-бассейн над пропастью и
                парадный вход-грот, вырубленный в толще скалы.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
              <button
                type="button"
                onClick={() => onScrollToSection('section-tiers')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-3.5 text-[13px] font-semibold text-[#0d1420] transition-colors hover:bg-slate-200 whitespace-nowrap"
              >
                <Layers className="h-4 w-4" />
                Изучить разрез 6 ярусов
              </button>
              <button
                type="button"
                onClick={() => onScrollToSection('calculator')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3.5 text-[13px] font-semibold text-white transition-colors hover:border-white/45 hover:bg-white/[0.09] whitespace-nowrap"
              >
                <Calculator className="h-4 w-4" />
                Калькулятор сметы
              </button>
            </div>
          </div>

          {/* 4-column Architectural KPI Strip */}
          <div className="mt-14 grid grid-cols-2 border-y border-white/10 lg:grid-cols-4">
            {KPI_METRICS.map((item, idx) => (
              <div
                key={item.label}
                className={`py-7 pr-6 ${
                  idx > 0 ? 'lg:border-l lg:border-white/10 lg:pl-8' : ''
                } ${idx % 2 === 1 ? 'border-l border-white/10 pl-6 lg:pl-8' : ''} ${
                  idx >= 2 ? 'border-t border-white/10 lg:border-t-0' : ''
                }`}
              >
                <div className="text-[12px] font-medium text-slate-400">
                  {item.label}
                </div>
                <div className="mt-2 font-manrope text-[30px] font-semibold tracking-tight text-white tabular-nums sm:text-[36px]">
                  {item.value}
                </div>
                <div className="mt-1.5 text-[13px] text-slate-400">
                  {item.sub}
                </div>
              </div>
            ))}
          </div>

          {/* Architectural Schema Visual */}
          <div className="mt-16 overflow-hidden rounded-[22px] border border-white/10 bg-[#0f1726]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4 sm:px-8">
              <div className="flex items-center gap-2 text-[13px] font-medium text-slate-200">
                <span>Архитектурная схема объекта</span>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="text-slate-400">Заснеженный каньон</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-medium text-slate-400 tabular-nums">
                <span className="text-emerald-400/90">B45 / F300</span>
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
                <span>Вылет консоли 6.2 м</span>
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
                <span>SPA-бассейн +38°C</span>
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
                <span>Вход-грот в скале</span>
              </div>
            </div>

            <div className="relative aspect-[21/9] min-h-[280px] w-full overflow-hidden bg-[#0b111c]">
              <img
                src="./assets/aistudio/IMG_8864_73fd6ce1.png"
                alt="Архитектурная схема SKY RIFT в скальном массиве каньона"
                className="h-full w-full object-cover object-[56%_50%]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to top, rgba(10,15,24,0.82) 0%, rgba(10,15,24,0.12) 45%, rgba(10,15,24,0.32) 100%)',
                }}
              />

              {/* Crisp architectural callout pins on desktop */}
              <div className="pointer-events-none absolute inset-0 hidden md:block">
                <div
                  className="absolute flex items-center gap-2"
                  style={{ left: '43%', top: '34%' }}
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                  <span className="h-[1px] w-8 bg-emerald-400/70" />
                  <span className="rounded bg-[#0a0f18]/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm border border-white/15 tabular-nums">
                    Вылет консоли 6.2 м · B45 / F300
                  </span>
                </div>

                <div
                  className="absolute flex items-center gap-2"
                  style={{ left: '57%', top: '69%' }}
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                  <span className="h-[1px] w-8 bg-emerald-400/70" />
                  <span className="rounded bg-[#0a0f18]/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm border border-white/15 tabular-nums">
                    SPA-бассейн +38°C
                  </span>
                </div>

                <div
                  className="absolute flex items-center gap-2"
                  style={{ left: '72%', top: '53%' }}
                >
                  <span className="h-2 w-2 rounded-full bg-[#d9a066] shadow-[0_0_10px_rgba(217,160,102,0.9)]" />
                  <span className="h-[1px] w-8 bg-[#d9a066]/70" />
                  <span className="rounded bg-[#0a0f18]/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm border border-white/15">
                    Вход-грот в скале
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="px-6 py-5 sm:px-8">
                <div className="text-[11px] font-medium tracking-[0.16em] text-slate-400 uppercase">
                  Скальные анкеры
                </div>
                <div className="mt-1.5 text-[18px] font-semibold text-white tabular-nums">
                  48 шт. × 25 м
                </div>
              </div>
              <div className="px-6 py-5 sm:px-8">
                <div className="text-[11px] font-medium tracking-[0.16em] text-slate-400 uppercase">
                  Остекление
                </div>
                <div className="mt-1.5 text-[18px] font-semibold text-white">
                  Guardian 4-Cam
                </div>
              </div>
              <div className="px-6 py-5 sm:px-8">
                <div className="text-[11px] font-medium tracking-[0.16em] text-slate-400 uppercase">
                  Сейсмостойкость
                </div>
                <div className="mt-1.5 text-[18px] font-semibold text-white tabular-nums">
                  До 9.0 баллов
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 01: Engineering Architecture & Geotechnics */}
      <section
        id="architecture"
        className="border-t border-white/10 bg-[#0d1420] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
          <div className="max-w-[780px]">
            <div className="text-[12px] font-semibold tracking-[0.2em] text-[#d9a066] uppercase">
              01 · Инженерная архитектура и геотехника
            </div>
            <h2
              className="mt-3 font-manrope text-[30px] font-semibold leading-[1.14] tracking-tight text-white sm:text-[40px]"
              style={{ textWrap: 'balance' }}
            >
              Симбиоз монолитного бетона, теплого дерева и вековой скальной
              породы
            </h2>
            <p className="mt-5 text-[15px] leading-[1.7] text-slate-300/90">
              Здание спроектировано не просто на поверхности утеса, а вживлено в
              естественную тектоническую нишу каньона. Плавные волнообразные
              линии бетонных перекрытий повторяют горизонтальную стратификацию
              скального массива, а янтарное внутреннее освещение и отделка из
              термомодифицированного кедра создают эффект «живого кристалла»
              среди снежных вершин.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-7 lg:grid-cols-3">
            {DISCIPLINES.map((item) => (
              <article
                key={item.section}
                className="flex flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#111a29]"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#0a0f18]">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="text-[11px] font-semibold tracking-[0.18em] text-[#d9a066] uppercase">
                    {item.section}
                  </div>
                  <h3 className="mt-2.5 text-[20px] font-semibold leading-snug text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-slate-300/85">
                    {item.intro}
                  </p>

                  <ul className="mt-6 space-y-3.5 border-t border-white/10 pt-5 text-[13px] leading-relaxed text-slate-300">
                    {item.bullets.map((b) => (
                      <li key={b.lead} className="flex gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400/80"
                        />
                        <span>
                          <strong className="font-semibold text-white">
                            {b.lead}
                          </strong>{' '}
                          {b.body}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-6">
                    <div className="flex items-end justify-between gap-3 border-t border-white/10 pt-4">
                      <div>
                        <div className="text-[11px] text-slate-400">
                          {item.metricLabel}
                        </div>
                        <div className="mt-1 text-[16px] font-semibold text-white tabular-nums">
                          {item.metricValue}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onScrollToSection('section-tiers')}
                        aria-label={`Перейти к разрезу для ${item.section}`}
                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-slate-300 transition-colors hover:border-white/40 hover:text-white"
                      >
                        <ArrowDownRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
