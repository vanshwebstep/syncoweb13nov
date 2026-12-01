import React, { useState, useEffect } from 'react';
import { ArrowRight, X, Star, Check, Lock, QrCode } from 'lucide-react';
import { Container } from '../../../components/common/Container';

const BASE = 'https://webstepdev.com/demo/syncoWebsiteImages/roadtorio';
const img = (name, ext = 'png') => `${BASE}/${encodeURIComponent(name)}.${ext}`;
const BG_HERO = 'https://webstepdev.com/demo/syncoWebsiteImages/programs/Hero.svg';

const STEPS = [
  { icon: 'Skilllearnt', text: 'Skill learnt' },
  { icon: 'Staradded', text: 'Star added' },
  { icon: 'PlayerBadgecollected', text: 'Player Badge collected' },
  { icon: 'Nextcity', text: 'Next city, here we come' },
];

// ===== Sample tracker data =====
const SAMPLE = {
  player: 'Alex',
  level: 'Level 2',
  skills: [
    { name: 'Dribbling', stars: 3 },
    { name: 'Passing', stars: 5 },
    { name: 'Shooting', stars: 2 },
    { name: 'Ball Control', stars: 4 },
    { name: 'Teamwork', stars: 1 },
    { name: 'Samba Flair', stars: 0 },
  ],
  badges: [
    { name: 'First Touch', earned: true },
    { name: 'Pass Master', earned: true },
    { name: 'Goal Scorer', earned: false },
    { name: 'Team Player', earned: false },
  ],
  cities: [
    { name: 'London', done: true },
    { name: 'Madrid', done: true },
    { name: 'Paris', current: true },
    { name: 'Lisbon' },
    { name: 'Rio' },
  ],
};

function Stars({ count }) {
  return (
    <div className="flex gap-0.5">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star
          key={i}
          className={`w-4 h-4 lg:w-5 lg:h-5 ${
            i < count ? 'fill-[#FFDE14] text-[#FFDE14]' : 'fill-transparent text-[#042C89]/25'
          }`}
        />
      ))}
    </div>
  );
}

function SampleTrackerModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const totalStars = SAMPLE.skills.reduce((a, s) => a + s.stars, 0);
  const maxStars = SAMPLE.skills.length * 5;
  const pct = Math.round((totalStars / maxStars) * 100);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-3 lg:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Sample Skills Tracker"
    >
      <div
        className="relative w-full max-w-[760px] max-h-[92vh] overflow-y-auto rounded-[20px] lg:rounded-[28px] bg-[#FFF9DB] shadow-2xl font-['Poppins',sans-serif]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFDE14] text-[#042C89] shadow-md hover:scale-105 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div
          className="relative bg-[#0A9BE5] bg-cover bg-center px-5 lg:px-8 py-6 lg:py-8 text-white"
          style={{ backgroundImage: `url('${BG_HERO}')` }}
        >
          <p className="text-[#FFDE14] font-bold text-[10px] lg:text-[12px] tracking-[0.08em] uppercase">
            Samba Skills Tracker · Sample
          </p>
          <h3 className="mt-1 font-bold text-[24px] lg:text-[34px] leading-tight">
            {SAMPLE.player}&apos;s Road to Rio
          </h3>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] lg:text-[13px] font-semibold">
            <span className="rounded-full bg-[#FFDE14] px-3 py-1 text-[#042C89]">{SAMPLE.level}</span>
            <span className="rounded-full bg-white/20 px-3 py-1">
              {totalStars}/{maxStars} stars
            </span>
          </div>
          <div className="mt-4 h-2.5 w-full rounded-full bg-white/25 overflow-hidden">
            <div className="h-full rounded-full bg-[#FFDE14]" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="p-4 lg:p-8 space-y-6 lg:space-y-8">
          {/* Skills */}
          <section>
            <h4 className="font-bold text-[#042C89] text-[14px] lg:text-[18px] mb-3">Skills</h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-3">
              {SAMPLE.skills.map((s) => (
                <li
                  key={s.name}
                  className="flex items-center justify-between gap-3 rounded-[12px] bg-white px-4 py-3 shadow-sm"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {s.stars === 5 ? (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-500 text-white">
                        <Check className="w-3 h-3" />
                      </span>
                    ) : (
                      <span className="h-5 w-5 shrink-0 rounded-full border-2 border-[#042C89]/25" />
                    )}
                    <span className="truncate font-semibold text-[#042C89] text-[12px] lg:text-[14px]">
                      {s.name}
                    </span>
                  </div>
                  <Stars count={s.stars} />
                </li>
              ))}
            </ul>
          </section>

          {/* Badges */}
          <section>
            <h4 className="font-bold text-[#042C89] text-[14px] lg:text-[18px] mb-3">Player Badges</h4>
            <div className="grid grid-cols-4 gap-2.5 lg:gap-4">
              {SAMPLE.badges.map((b) => (
                <div key={b.name} className="flex flex-col items-center text-center gap-1.5">
                  <div
                    className={`relative flex h-14 w-14 lg:h-20 lg:w-20 items-center justify-center rounded-full ${
                      b.earned ? 'bg-[#FFDE14] shadow-md' : 'bg-[#042C89]/10'
                    }`}
                  >
                    {b.earned ? (
                      <img src={img('PlayerBadgecollected')} alt="" className="h-8 w-8 lg:h-12 lg:w-12 object-contain" />
                    ) : (
                      <Lock className="h-5 w-5 lg:h-7 lg:w-7 text-[#042C89]/40" />
                    )}
                  </div>
                  <span
                    className={`text-[10px] lg:text-[12px] font-semibold leading-tight ${
                      b.earned ? 'text-[#042C89]' : 'text-[#042C89]/50'
                    }`}
                  >
                    {b.name}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Cities */}
          <section>
            <h4 className="font-bold text-[#042C89] text-[14px] lg:text-[18px] mb-4">Road to Rio</h4>
            <div className="relative flex items-start justify-between">
              <div className="absolute left-[10%] right-[10%] top-[14px] lg:top-[18px] h-0.5 bg-[#042C89]/15" />
              {SAMPLE.cities.map((c) => (
                <div key={c.name} className="relative z-10 flex w-1/5 flex-col items-center gap-1.5">
                  <div
                    className={`flex h-7 w-7 lg:h-9 lg:w-9 items-center justify-center rounded-full text-[11px] font-bold ${
                      c.done
                        ? 'bg-green-500 text-white'
                        : c.current
                        ? 'bg-[#FFDE14] text-[#042C89] ring-4 ring-[#FFDE14]/40'
                        : 'bg-white text-[#042C89]/40 border-2 border-[#042C89]/15'
                    }`}
                  >
                    {c.done ? <Check className="w-4 h-4" /> : c.current ? '★' : ''}
                  </div>
                  <span
                    className={`text-[10px] lg:text-[12px] font-semibold ${
                      c.done || c.current ? 'text-[#042C89]' : 'text-[#042C89]/50'
                    }`}
                  >
                    {c.name}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* QR */}
          <div className="flex items-center gap-3 lg:gap-4 rounded-[14px] bg-[#042C89] px-4 lg:px-5 py-3.5 lg:py-4 text-white">
            <span className="flex h-10 w-10 lg:h-12 lg:w-12 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#042C89]">
              <QrCode className="w-6 h-6 lg:w-7 lg:h-7" />
            </span>
            <div>
              <p className="font-bold text-[12px] lg:text-[15px]">Scan a QR tutorial. Practise at home.</p>
              <p className="text-white/80 text-[11px] lg:text-[13px]">Every skill has a video in the Tracker.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RoadToRioHandsSection() {
  const [showTracker, setShowTracker] = useState(false);

  return (
    <section
      className="relative bg-[#0A9BE5] bg-cover bg-center bg-no-repeat pt-8 pb-8 lg:py-20 overflow-hidden font-sans"
      style={{ backgroundImage: `url('${BG_HERO}')` }}
    >
      {/* Mobile yellow circle (top right) */}
      <div className="lg:hidden absolute -top-10 -right-8 w-[120px] h-[120px] rounded-full bg-[#FFDE14] pointer-events-none z-0" />

      <Container className="relative z-10 px-5 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          {/* ===== Left: Content ===== */}
          <div>
            <p className="font-['Poppins',sans-serif] font-bold text-[#FFDE14] text-[9px] lg:text-[13px] tracking-[0.06em] uppercase">
              Samba Skills Tracker
            </p>

            <h2 className="mt-1.5 lg:mt-3 leading-[1.1]">
              <span className="block font-['Recline',sans-serif] font-bold text-white lg:text-[#042C89] text-[28px] sm:text-[38px] lg:text-[44px]">
                Their Road to Rio.
              </span>
              <span className="relative inline-block font-['Gasoek_One',sans-serif] text-[#042C89] text-[32px] sm:text-[46px] lg:text-[52px] mt-0.5 lg:mt-1">
                In their hands.
                <img src={img('Swoosh')} alt="" className="absolute left-0 -bottom-1.5 lg:-bottom-2 w-full h-auto pointer-events-none" />
              </span>
            </h2>

            <p className="mt-4 lg:mt-6 max-w-[520px] font-['Poppins',sans-serif] font-medium lg:font-semibold text-white text-[12px] lg:text-[17px] leading-[1.5] lg:leading-relaxed">
              Every child gets their own Skills Tracker, turning their progress into something they can see, collect and take home.
            </p>

            {/* Mobile image (below paragraph, full width) */}
            <div className="lg:hidden mt-5 -mx-5 p-4 w-[calc(100%+2.5rem)]">
              <img
                src={img('SAMBASKILLSTRACKERMOBILE')}
                alt="Child reading the Samba Skills Tracker"
                className="w-full h-auto object-contain"
              />
            </div>

            {/* Steps with vertical connector */}
            <ul className="relative  md:top-[0px] top-[-50px] md:mt-5 lg:mt-7 space-y-3.5 lg:space-y-6 before:content-[''] before:absolute before:left-[22px] lg:before:left-[24px] before:top-[14px] lg:before:top-[24px] before:bottom-[14px] lg:before:bottom-[24px] before:w-px before:bg-white/60">
              {STEPS.map((s) => (
                <li key={s.text} className="relative z-10 flex items-center gap-5 lg:gap-4">
                  <img src={img(s.icon)} alt="" className="w-[44px] h-[44px] lg:w-[48px] lg:h-[48px] object-contain shrink-0" />
                  <span className="font-['Poppins',sans-serif] font-bold text-white text-[16px] lg:text-[17px]">
                    {s.text}
                  </span>
                </li>
              ))}
            </ul>

            {/* QR card */}
            <div className="mt-[-16px] lg:mt-8 max-w-[500px] bg-[#042c8942] rounded-[12px] lg:rounded-[18px] px-4 lg:px-5 py-3.5 lg:py-4 flex items-center gap-3 lg:gap-4">
              <img src={img('qrimg')} alt="" className="w-[40px] h-[40px] lg:w-[44px] lg:h-[44px] object-contain shrink-0" />
              <div>
                <p className="font-['Poppins',sans-serif] font-bold text-white text-[14px] lg:text-[15px]">
                  Scan a QR tutorial. Practise at home.
                </p>
                <p className="font-['Poppins',sans-serif] text-white/90 text-[14px] lg:text-[13.5px] mt-0.5">
                  Every skill has a video in the Tracker.
                </p>
              </div>
            </div>

            {/* Button */}
            <div className="mt-5 lg:mt-8">
              <button
                type="button"
                onClick={() => setShowTracker(true)}
                className="flex lg:inline-flex w-full lg:w-auto items-center justify-center gap-2 bg-[#FFDE14] hover:bg-[#f2d100] text-[#042C89] font-['Poppins',sans-serif] font-bold text-[16px] lg:text-[15px] px-7 lg:px-8 py-3.5 rounded-full shadow-md transition-all duration-300 hover:scale-[1.03] active:scale-95 whitespace-nowrap"
              >
                Open a sample Tracker <ArrowRight className="w-4 h-4 lg:w-[18px] lg:h-[18px]" />
              </button>
            </div>
          </div>

          {/* ===== Right: Photos (desktop only) ===== */}
          <div className="hidden lg:flex justify-end">
            <img
              src={img('SAMBASKILLSTRACKER')}
              alt="Child reading the Samba Skills Tracker"
              className="w-full max-w-[540px] h-auto object-contain drop-shadow-xl"
            />
          </div>
        </div>
      </Container>

      <SampleTrackerModal open={showTracker} onClose={() => setShowTracker(false)} />
    </section>
  );
}

export default RoadToRioHandsSection;