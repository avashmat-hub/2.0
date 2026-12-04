import { Check, Compass, FileText } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';

interface InquiryAndFooterProps {
  prefilledConfig: string;
}

export function InquiryAndFooter({ prefilledConfig }: InquiryAndFooterProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState(prefilledConfig);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefilledConfig) {
      setNotes(prefilledConfig);
      setSubmitted(false);
    }
  }, [prefilledConfig]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitted(true);
  };

  return (
    <>
      <section
        id="inquiry"
        className="border-t border-white/10 bg-[#0a0f18] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Left Bureau Information */}
            <div className="lg:col-span-5">
              <div className="text-[12px] font-semibold tracking-[0.2em] text-[#d9a066] uppercase">
                Архитектурно-инженерное бюро SKY RIFT
              </div>
              <h2
                className="mt-3 font-manrope text-[30px] font-semibold leading-[1.16] tracking-tight text-white sm:text-[38px]"
                style={{ textWrap: 'balance' }}
              >
                Запросить альбом проектной документации или консультацию
                Главного инженера
              </h2>
              <p className="mt-5 text-[15px] leading-[1.7] text-slate-300/90">
                Мы предоставим презентационный альбом АР/КР с узлами анкерного
                крепления в скалу, теплотехническим расчетом консолей и проведем
                экспертную оценку вашего горного или прибрежного участка со
                сложным рельефом.
              </p>

              <div className="mt-8 space-y-5 border-t border-white/10 pt-7">
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.03] text-[#d9a066]">
                    <FileText className="h-4 w-4" />
                  </span>
                  <p className="text-[14px] leading-relaxed text-slate-200">
                    Альбом чертежей разрезов, планов 1–6 ярусов и узлов
                    примыкания к скале (PDF / BIM-модель)
                  </p>
                </div>
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.03] text-emerald-400">
                    <Compass className="h-4 w-4" />
                  </span>
                  <p className="text-[14px] leading-relaxed text-slate-200">
                    Адаптация проекта под геологию Алтая, Кавказа, Карелии,
                    Урала или зарубежных локаций
                  </p>
                </div>
              </div>
            </div>

            {/* Right Request Form */}
            <div className="rounded-[22px] border border-white/12 bg-[#111a29] p-7 sm:p-9 lg:col-span-7">
              {submitted ? (
                <div className="flex min-h-[340px] flex-col items-start justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400 text-[#0a0f18]">
                    <Check className="h-6 w-6" strokeWidth={2.5} />
                  </div>
                  <h3 className="mt-5 text-[24px] font-semibold text-white">
                    Запрос на проектную документацию принят
                  </h3>
                  <p className="mt-2.5 max-w-[520px] text-[14px] leading-relaxed text-slate-300">
                    Благодарим, {name}. Главный инженер бюро SKY RIFT подготовит
                    альбом АР/КР и детализированную смету и свяжется с вами по
                    номеру {phone}
                    {email ? ` и почте ${email}` : ''}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-7 cursor-pointer rounded-full border border-white/25 px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:border-white/50"
                  >
                    Отправить еще один запрос
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="lead-name"
                      className="block text-[12px] font-medium text-slate-300"
                    >
                      Ваше имя / Представитель заказчика
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Александр Воронцов"
                      className="mt-2 w-full rounded-[12px] border border-white/15 bg-[#0a0f18] px-4 py-3 text-[14px] text-white placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="lead-phone"
                        className="block text-[12px] font-medium text-slate-300"
                      >
                        Телефон / Мессенджер
                      </label>
                      <input
                        id="lead-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+7 (999) 000-00-00"
                        className="mt-2 w-full rounded-[12px] border border-white/15 bg-[#0a0f18] px-4 py-3 text-[14px] text-white placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="lead-email"
                        className="block text-[12px] font-medium text-slate-300"
                      >
                        Корпоративный E-mail
                      </label>
                      <input
                        id="lead-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="office@domain.ru"
                        className="mt-2 w-full rounded-[12px] border border-white/15 bg-[#0a0f18] px-4 py-3 text-[14px] text-white placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="lead-notes"
                      className="block text-[12px] font-medium text-slate-300"
                    >
                      Выбранная конфигурация и регион участка
                    </label>
                    <textarea
                      id="lead-notes"
                      rows={4}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Укажите регион предполагаемого строительства или параметры из калькулятора..."
                      className="mt-2 w-full resize-none rounded-[12px] border border-white/15 bg-[#0a0f18] px-4 py-3 text-[14px] leading-relaxed text-white placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-full bg-white px-6 py-4 text-[14px] font-semibold text-[#0d1420] transition-colors hover:bg-slate-200"
                  >
                    Получить презентацию проекта и расчет сметы
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#080c14] py-9">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-6 text-[12.5px] text-slate-400 sm:flex-row sm:items-center sm:px-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-marcellus text-[14px] tracking-[0.18em] text-white">
              SKY RIFT RESIDENCE
            </span>
            <span aria-hidden="true" className="text-white/25">
              |
            </span>
            <span>Экстремальное высотное и скальное домостроение</span>
          </div>
          <div>
            © 2026 SKY RIFT Engineering &amp; Architecture. Все технические
            решения защищены.
          </div>
        </div>
      </footer>
    </>
  );
}
