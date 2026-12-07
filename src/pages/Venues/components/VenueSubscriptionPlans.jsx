import React, { useState, useMemo } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useVenue } from '../VenueContext';
import { resolvePlanAmounts } from '../../../services/venueService';

const STARTER_PACK_IMG = 'https://webstepdev.com/demo/syncoWebsiteImages/venues/Starter%20pack%20box.png';

const fmt = (n) => `£${Number(n).toFixed(2)}`;

function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<br\s*[\/]?>/gi, '|||')
    .replace(/<\/?li>/gi, '|||')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parsePerks(html) {
  if (!html) return [];
  const text = stripHtml(html);
  return text
    .split(/\|\|\||\+/)
    .map((s) => s.trim().replace(/^[-•*]\s*/, '').replace(/\.$/, ''))
    .filter(Boolean);
}

const childLabel = (n) => `${n} ${n === 1 ? 'child' : 'children'}`;

// Fallback prices (used only when API has no plan for that child count / duration)
const fallbackMonthly = (duration, students) =>
  duration === 12 ? 51.99 + (students - 1) * 35 : 61.99 + (students - 1) * 40;

export function VenueSubscriptionPlans() {
  const navigate = useNavigate();
  const { venue } = useVenue();

  const [studentCount, setStudentCount] = useState(1);

  const rawPlans = useMemo(() => {
    return (
      venue?.paymentGroups?.[0]?.paymentPlans ||
      venue?.raw?.paymentGroups?.[0]?.paymentPlans ||
      venue?.paymentPlans ||
      []
    );
  }, [venue]);

  const studentOptions = useMemo(() => {
    const counts = rawPlans.map((p) => Number(p.students)).filter(Boolean);
    return [...new Set([...counts, 1, 2, 3])].sort((a, b) => a - b);
  }, [rawPlans]);

  const findPlan = (students, duration) =>
    rawPlans.find((p) => Number(p.students) === students && Number(p.duration) === duration);

  const monthlyFor = (students, duration) => {
    const p = findPlan(students, duration);
    const { monthly } = resolvePlanAmounts(p, duration);
    return monthly != null ? monthly : fallbackMonthly(duration, students);
  };

  const matchedPlans = useMemo(() => {
    const build = (duration, defaultSessions, featured) => {
      const p = findPlan(studentCount, duration);
      const monthly = monthlyFor(studentCount, duration);
      const sessions = Number(p?.sessions || p?.totalSessions) || defaultSessions;
      const perSession = Number(p?.priceLesson) || (monthly * duration) / sessions;
      return {
        id: p?.id || `${duration}m`,
        title: `${duration}-month plan`,
        duration,
        monthly,
        perSession,
        sessions,
        joiningFee: Number(p?.joiningFee) || 0,
        intervalLabel: p?.interval ? p.interval.toLowerCase() : 'month',
        raw: p || null,
        isFeatured: featured,
      };
    };
    return [build(12, 38, true), build(6, 19, false)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawPlans, studentCount]);

  // Footer note: show prices for another child count
  const noteCount = studentCount === 2 ? 1 : 2;
  const note12 = monthlyFor(noteCount, 12);
  const note6 = monthlyFor(noteCount, 6);

  // Starter pack (from API starterPacks / starterPack)
  const starter = venue?.starterPacks?.[0] || venue?.raw?.starterPacks?.[0] || null;
  const showStarterPack = venue?.hasStarterPack !== false || Boolean(starter);
  const starterRegularUnit =
    Number(starter?.price ?? venue?.starterPack?.was ?? venue?.starterPack?.price) || 89.99;
  const starterOfferUnit =
    starter?.offerPrice != null
      ? Number(starter.offerPrice)
      : venue?.starterPack?.now != null
      ? Number(venue.starterPack.now)
      : starterRegularUnit;
  const hasStarterOffer = starterOfferUnit < starterRegularUnit;
  const starterPrice = starterOfferUnit * studentCount;
  const starterOld = starterRegularUnit * studentCount;
  const starterHoldHours =
    Number(starter?.offerPriceDuration ?? venue?.starterPackHoldHours) || 24;
  const starterTitle = starter?.title
    ? starter.title.charAt(0).toUpperCase() + starter.title.slice(1).toLowerCase()
    : 'Starter pack';
  const starterDesc =
    starter?.shortDescription ||
    starter?.description ||
    venue?.starterPack?.description ||
    'Kit, skills ball, Skills Tracker + bag';

  const venueIdVal = venue?.venueId || venue?.id || '5';

  const handleBookTrial = () => {
    const el = document.getElementById('class-times') || document.querySelector('[data-section="classes"]');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/venues/${venueIdVal}#class-times`);
    }
  };

  const featuresFor = (plan, isFeatured) => {
    const list = [`${plan.sessions} weekly sessions`];

    if (plan.raw?.membershipPackageDetails) {
      parsePerks(plan.raw.membershipPackageDetails).forEach((item) => list.push(item));
    } else if (isFeatured) {
      list.push('£20 holiday camp credit', 'First pick of camps');
    } else {
      list.push('Shorter commitment');
    }

    list.push('Monthly by Direct Debit');

    if (plan.joiningFee > 0) list.push(`${fmt(plan.joiningFee)} joining fee`);
    else if (!isFeatured) list.push('No joining fee');

    return list;
  };

  return (
    <section id="prices" className="py-10 sm:py-14 bg-white text-[#042C89] font-sans">
      <div className="max-w-[1000px] mx-auto px-4">
        {/* Heading */}
        <div className="text-center">
          <span className="poppins block text-[11px] sm:text-[12px] font-bold uppercase tracking-wider text-[#00A6E3]">
            Prices
          </span>
          <h2 className="recline font-extrabold text-[30px] sm:text-[38px] leading-tight text-[#042C89] mt-2">
            Simple prices.
          </h2>
          <div className="relative inline-block mt-0.5 pb-2.5">
            <span className="gasoek relative text-[30px] sm:text-[44px] leading-tight text-[#0DD180]">
              No joining fee.
            </span>
            <svg
              className="absolute left-0 bottom-0 w-full h-[8px] sm:h-[11px] pointer-events-none select-none"
              viewBox="0 0 300 16"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 11 C 70 3, 190 2, 298 7"
                stroke="#FFE600"
                strokeWidth="5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
          <p className="poppins text-[13px] sm:text-[15px] text-slate-600 mt-4">
            Start with a FREE trial. If they love it, choose a plan.
          </p>
        </div>

        {/* Child count toggle */}
        <div className="flex justify-center mt-5">
          <div className="inline-flex items-center bg-white border border-slate-200 rounded-full p-1 sm:p-1.5 shadow-sm w-full max-w-[340px] sm:max-w-none sm:w-auto">
            {studentOptions.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setStudentCount(n)}
                className={`poppins flex-1 sm:flex-none px-4 sm:px-8 py-2 sm:py-2.5 rounded-full text-[12px] sm:text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  studentCount === n ? 'bg-[#042C89] text-white' : 'text-[#042C89] hover:bg-slate-50'
                }`}
              >
                {childLabel(n)}
              </button>
            ))}
          </div>
        </div>

        {/* Cards */}
        <div
          className={`grid grid-cols-1 ${
            showStarterPack ? 'md:grid-cols-3' : 'md:grid-cols-2 max-w-[680px] mx-auto'
          } gap-4 sm:gap-5 mt-6 sm:mt-8 items-stretch`}
        >
          {matchedPlans.map((plan) => {
            const featured = plan.isFeatured;
            return (
              <div
                key={plan.id}
                className={`poppins rounded-[20px] p-5 sm:p-6 flex flex-col justify-between ${
                  featured
                    ? 'bg-[#042C89] text-white'
                    : 'bg-white text-[#042C89] border border-slate-200 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="poppins font-bold text-[17px] sm:text-[18px] leading-tight">{plan.title}</h3>
                    {featured && (
                      <span className="bg-[#FFE600] text-[#042C89] text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide shrink-0">
                        Most popular
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-1.5">
                    <span
                      className={`gasoek text-[38px] sm:text-[44px] leading-none ${
                        featured ? 'text-[#FFE600]' : 'text-[#042C89]'
                      }`}
                    >
                      {fmt(plan.monthly)}
                    </span>
                    <span className={`text-[13px] ${featured ? 'text-white/80' : 'text-slate-500'}`}>
                      /{plan.intervalLabel}
                    </span>
                  </div>

                  <p className="text-[11.5px] font-semibold mt-1.5 text-[#0DD180]">
                    {featured ? 'Best value · ' : ''}
                    {fmt(plan.perSession)} a session
                  </p>

                  <div className={`border-t my-4 ${featured ? 'border-white/20' : 'border-slate-200'}`} />

                  <ul className="space-y-2.5">
                    {featuresFor(plan, featured).map((f, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-[14px] font-semibold leading-snug">
                        <Check className="w-3.5 h-3.5 shrink-0 text-[#0DD180]" strokeWidth={3} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={handleBookTrial}
                    className={`w-full py-3 rounded-full text-[12.5px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      featured
                        ? 'bg-[#0DD180] hover:bg-[#0bb86f] text-[#042C89]'
                        : 'bg-white border border-[#042C89] text-[#042C89] hover:bg-[#042C89]/5'
                    }`}
                  >
                    Start with a FREE trial
                    {featured && <ArrowRight className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}

          {/* Starter pack card */}
          {showStarterPack && (
            <div className="poppins rounded-[20px] p-5 sm:p-6 bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="poppins font-bold text-[17px] sm:text-[18px] leading-tight text-[#042C89]">
                  {starterTitle}
                </h3>
                <p className="text-[13.5px] text-slate-500 mt-1">{starterDesc}</p>

                <div className="flex items-center justify-center py-3 sm:py-4">
                  <img
                    src={STARTER_PACK_IMG}
                    alt={`${starterTitle} box`}
                    className="max-h-[170px] w-auto object-contain"
                    loading="lazy"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-baseline gap-2">
                  <span className="gasoek text-[28px] sm:text-[32px] leading-none text-[#042C89]">
                    {fmt(starterPrice)}
                  </span>
                  {hasStarterOffer && (
                    <span className="text-[12px] font-semibold text-slate-400 line-through">
                      {fmt(starterOld)}
                    </span>
                  )}
                </div>
                <p className="text-[11.5px] font-semibold text-[#067A4B] mt-1.5 leading-snug">
                  When you join within {starterHoldHours} hours
                  <br className="hidden sm:block" /> of your FREE trial.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer note */}
        <p className="poppins text-center text-[11px] sm:text-[12px] text-slate-500 mt-6 sm:mt-7">
          First month is pro-rata. Then monthly by Direct Debit on the 1st. {childLabel(noteCount)}:{' '}
          {fmt(note12)} (12 months) or {fmt(note6)} (6 months).
        </p>
      </div>
    </section>
  );
}

export default VenueSubscriptionPlans;