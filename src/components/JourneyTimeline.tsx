import React, { useRef, useState } from 'react';
import { CalendarDays } from 'lucide-react';

const JOURNEY_EVENTS = [
  { year: '2025', date: '16–30 December', title: 'Machine Learning Workshop', organization: 'Brainery Spot Technology' },
  { year: '2025', date: '16–30 December', title: 'Machine Learning Internship', organization: 'Brainery Spot Technology' },
  { year: '2025', date: 'Academic development', title: 'AI & Data Science', organization: 'SVHEC' },
  { year: '2026', date: 'Verified date pending', title: 'Queuing Models Seminar', organization: 'Nandha College' },
  { year: '2026', date: 'Verified date pending', title: 'Industrial 4.0 Workshop', organization: 'Elect-ERA’25' },
  { year: '2026', date: '17 June–1 July', title: 'Data Science Internship', organization: 'Crescent Infotech' },
  { year: '2026', date: 'Verified date pending', title: 'JCT SDG Hackathon', organization: 'Participation' },
  { year: '2026', date: 'Verified date pending', title: 'ECOSYNC Project Exhibition', organization: 'SVHEC' },
];

export const JourneyTimeline: React.FC = () => {
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  return (
    <section id="journey" ref={rootRef} className="relative w-full border-t border-white/5 px-5 py-24 md:px-12 lg:px-20">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 text-center">
          <span className="mb-2 block text-sm font-bold uppercase tracking-[0.2em] text-[#a31515]">2025 — 2026</span>
          <h2 className="text-4xl font-black uppercase tracking-tight text-white sm:text-6xl">MY JOURNEY.</h2>
          <div className="mx-auto mt-3 h-1.5 w-20 rounded-full bg-[#a31515]" />
        </header>

        <div className="grid gap-5 md:grid-cols-[220px_1fr]">
          <div className="flex gap-2 overflow-x-auto pb-2 md:flex-col md:overflow-visible">
            {JOURNEY_EVENTS.map((event, index) => (
              <button
                key={`${event.title}-${index}`}
                type="button"
                onClick={() => setActive(index)}
                aria-pressed={active === index}
                className={`min-w-48 rounded-2xl border px-5 py-4 text-left transition md:min-w-0 ${
                  active === index
                    ? 'border-red-400/50 bg-red-950/40 shadow-[0_0_35px_-18px_rgba(255,32,55,.9)]'
                    : 'border-white/10 bg-black/30 hover:border-red-400/25'
                }`}
              >
                <span className="text-xs font-black text-red-300">{event.year}</span>
                <span className="mt-1 block text-sm font-bold text-white">{event.title}</span>
              </button>
            ))}
          </div>

          <article className="glass glass-panel-card relative min-h-72 rounded-3xl p-7 md:p-10" aria-live="polite">
            <div className="absolute right-6 top-6 text-7xl font-black text-white/[0.035]">{JOURNEY_EVENTS[active].year}</div>
            <CalendarDays className="text-red-400" size={28} />
            <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-red-300">
              {JOURNEY_EVENTS[active].date}
            </p>
            <h3 className="mt-3 max-w-xl text-3xl font-black uppercase text-white md:text-5xl">
              {JOURNEY_EVENTS[active].title}
            </h3>
            <p className="mt-5 text-lg font-semibold text-gray-300">{JOURNEY_EVENTS[active].organization}</p>
          </article>
        </div>
      </div>
    </section>
  );
};
