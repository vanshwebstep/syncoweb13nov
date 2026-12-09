import React, { useState, useMemo, useEffect } from 'react';
import { Check, Gift } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { fetchVenueByIdOrName, resolvePlanAmounts } from '../../../services/venueService';

const months = 'https://webstepdev.com/demo/syncoWebsiteImages/find-a-class/12-months.png';
const month = 'https://webstepdev.com/demo/syncoWebsiteImages/find-a-class/1-month.png';
const months_6 = 'https://webstepdev.com/demo/syncoWebsiteImages/find-a-class/6-months.png';
const starterpackBg = 'https://webstepdev.com/demo/syncoWebsiteImages/find-a-class/starterpackbg.svg';
const starterpackImg = 'https://webstepdev.com/demo/syncoWebsiteImages/find-a-class/starterpackimg.svg';

const Tick = () => (
  <span className="w-4 h-4 rounded-full bg-[#0DD180] flex items-center justify-center shrink-0 mt-0.5">
    <Check className="w-2.5 h-2.5 text-white" strokeWidth={3.5} />
  </span>
);

function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<br\s*[\/]?>/gi, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parsePackageFeatures(plan) {
  if (!plan) return [];
  const details = plan.membershipPackageDetails || plan.HolidayCampPackage;
  if (!details) return [];

  const list = [];
  let text = details
    .replace(/<br\s*[\/]?>/gi, '|||')
    .replace(/<\/?li>/gi, '|||')
    .replace(/[\r\n]+/g, '|||');

  text = stripHtml(text);
  const rawParts = text.split(/\|\|\||\+/);

  rawParts.forEach((part) => {
    let clean = part.replace(/^[-•*]\s*/, '').trim();
    clean = clean.replace(/\.$/, '').trim();
    if (clean) list.push(clean);
  });

  return list;
}

export function PricesModal({ isOpen, onClose, venue }) {
  const [children, setChildren] = useState(1);
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [liveVenueData, setLiveVenueData] = useState(null);

  // Fetch full live venue details by ID if venue.paymentGroups is missing
  useEffect(() => {
    if (!isOpen || !venue) return;
    const vId = venue.venueId != null ? venue.venueId : venue.id;
    const hasPlans = (venue.paymentGroups?.[0]?.paymentPlans?.length || 0) > 0;

    // Reset when venue changes
    setLiveVenueData(null);

    if (!hasPlans && vId) {
      fetchVenueByIdOrName(vId)
        .then((data) => {
          if (data) setLiveVenueData(data);
        })
        .catch((err) => console.warn('Could not fetch venue payment plans in PricesModal:', err));
    }
  }, [isOpen, venue]);

  const activeVenue = liveVenueData || venue;

  // Extract all payment plans from active venue
  const allPaymentPlans = useMemo(() => {
    return (
      activeVenue?.paymentGroups?.[0]?.paymentPlans ||
      activeVenue?.paymentPlans ||
      activeVenue?.raw?.paymentGroups?.[0]?.paymentPlans ||
      []
    );
  }, [activeVenue]);

  // Plans matching selected child count
  const plansForStudentCount = useMemo(() => {
    const matched = allPaymentPlans.filter(
      (p) => Number(p.students) === Number(children)
    );
    if (matched.length > 0) {
      return [...matched].sort((a, b) => (Number(b.duration) || 0) - (Number(a.duration) || 0));
    }
    const fallback1 = allPaymentPlans.filter((p) => Number(p.students) === 1);
    if (fallback1.length > 0) {
      return [...fallback1].sort((a, b) => (Number(b.duration) || 0) - (Number(a.duration) || 0));
    }
    return [...allPaymentPlans].sort((a, b) => (Number(b.duration) || 0) - (Number(a.duration) || 0));
  }, [allPaymentPlans, children]);

  // Default select 12m plan or first plan
  useEffect(() => {
    if (plansForStudentCount.length > 0) {
      const defaultP = plansForStudentCount.find((p) => Number(p.duration) === 12) || plansForStudentCount[0];
      setSelectedPlanId(defaultP?.id);
    }
  }, [plansForStudentCount]);

  // Dynamic priority badges / labels
  const getPlanBadge = (p) => {
    if (p.badge || p.label || p.priorityLabel) {
      return {
        text: p.badge || p.label || p.priorityLabel,
        className: 'bg-[#FFDE14] text-[#042C89]'
      };
    }
    const dur = Number(p.duration);
    if (dur === 12) {
      return {
        text: 'BEST VALUE',
        className: 'bg-[#FFDE14] text-[#042C89]'
      };
    }
    return null;
  };

  // Duration icon renderer
  const renderDurationIcon = (duration) => {
    const dur = Number(duration);
    if (dur === 12) {
      return <img src={months} className="w-11 h-11 object-contain shrink-0" alt="12 months" />;
    }
    if (dur === 6) {
      return <img src={months_6} className="w-11 h-11 object-contain shrink-0" alt="6 months" />;
    }
    return <img src={month} className="w-11 h-11 object-contain shrink-0" alt="1 month" />;
  };

  const getPlanSubtitle = (planItem) => {
    const dur = Number(planItem.duration);
    if (planItem.subtitle) return planItem.subtitle;
    if (dur === 12) return 'The full season';
    if (dur === 6) return 'More flexibility';
    if (dur === 1) return 'Rolling monthly';
    return planItem.termsAndCondition ? stripHtml(planItem.termsAndCondition) : null;
  };

  const formatPlanPrice = (val) => {
    const num = Number(val);
    if (!Number.isFinite(num)) return val ?? '0';
    return Number.isInteger(num) ? String(num) : num.toFixed(2);
  };

  const getAnnualSavings = (planItem) => {
    const dur = Number(planItem.duration);
    if (dur !== 12) return null;
    const { monthly: price12 } = resolvePlanAmounts(planItem, 12);
    if (!Number.isFinite(price12)) return null;
    const comparePlan =
      plansForStudentCount.find((p) => Number(p.duration) === 1) ||
      plansForStudentCount.find((p) => Number(p.duration) === 6);
    if (comparePlan && comparePlan.price != null) {
      const { monthly: compareMonthly } = resolvePlanAmounts(
        comparePlan,
        Number(comparePlan.duration) || 1
      );
      if (Number.isFinite(compareMonthly)) {
        const diff = Math.round((compareMonthly - price12) * 12);
        return diff > 0 ? diff : null;
      }
    }
    return null;
  };

  const starter =
    activeVenue?.starterPack ||
    activeVenue?.starterPacks?.[0] ||
    activeVenue?.raw?.starterPacks?.[0];

  const hasFreeTrial = Boolean(
    activeVenue?.schedule?.classes?.some((c) => c.allowFreeTrial === true)
  );

  // Dynamic starter pack items directly from API starter.items
  const starterItems = useMemo(() => {
    const directItems =
      starter?.items ||
      activeVenue?.starterPacks?.[0]?.items ||
      activeVenue?.raw?.starterPacks?.[0]?.items;

    if (Array.isArray(directItems) && directItems.length > 0) {
      return directItems.map((item) => {
        if (typeof item === 'string') return item;
        return item?.name || item?.title || String(item);
      });
    }

    const desc = starter?.description;
    if (desc && desc !== '-') {
      const clean = desc.replace(/^includes\s+/i, '').trim();
      return clean
        .split(/[,&]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => s.charAt(0).toUpperCase() + s.slice(1));
    }

    return [
      'Samba kit',
      'Road to Rio Skills Tracker',
      'Skills Ball',
      'Drawstring bag'
    ];
  }, [starter, activeVenue]);

  const planCardClass = (active) =>
    `relative rounded-[20px] p-5 sm:p-6 bg-white transition-all cursor-pointer text-left flex flex-col justify-between ${
      active
        ? 'border-2 border-[#042C89] shadow-[0_6px_20px_rgba(4,44,137,0.08)]'
        : 'border border-[#DCE4F2] hover:border-[#B8C7E0]'
    }`;

  const venueTitle = activeVenue?.venueName || activeVenue?.name || '-';

  const numPlans = plansForStudentCount.length;
  const modalMaxWidth =
    numPlans >= 3
      ? 'max-w-[920px]'
      : numPlans === 2
      ? 'max-w-[740px]'
      : 'max-w-[540px]';

  const gridColsClass =
    numPlans >= 3
      ? 'grid-cols-1 md:grid-cols-3'
      : numPlans === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : 'grid-cols-1';

  const starterRegularPrice = Number(starter?.was || starter?.price || 89.99).toFixed(2);
  const starterOfferPrice =
    starter?.hasOffer && starter?.now ? Number(starter.now).toFixed(2) : '49.99';

  if (!isOpen) return null;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Prices"
      subtitle={`${venueTitle} · weekly classes`}
      maxWidth={modalMaxWidth}
      headerDivider={true}
    >
      {/* Child count tabs */}
      <div className="bg-[#F4F6FA] rounded-full p-1 flex items-center mb-3.5">
        {[1, 2, 3].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setChildren(n)}
            className={`flex-1 h-10 rounded-full text-[13px] sm:text-[14px] font-bold transition-all cursor-pointer ${
              children === n
                ? 'bg-[#042C89] text-white shadow-sm'
                : 'text-[#042C89] hover:bg-white/60'
            }`}
          >
            {n} {n === 1 ? 'child' : 'children'}
          </button>
        ))}
      </div>

      {/* Free banner (shown if trial available) */}
      {hasFreeTrial ? (
        <div className="bg-[#E3F9EE] text-[#067A4A] rounded-2xl px-4 py-3 flex items-center gap-2.5 text-[13px] sm:text-[14px] font-bold mb-4">
          <Gift className="w-4 h-4 text-[#067A4A] shrink-0" strokeWidth={2.2} />
          <span>Your first session is FREE</span>
        </div>
      ) : (
        <div className="bg-[#F0F5FA] text-[#042C89] rounded-2xl px-4 py-3 flex items-center gap-2.5 text-[13px] sm:text-[14px] font-bold mb-4">
          <span className="w-2 h-2 rounded-full bg-[#00A3E0]" />
          <span>Membership plans &amp; flexible options</span>
        </div>
      )}

      {/* Dynamic Plans Grid */}
      <div className={`grid ${gridColsClass} gap-3.5 sm:gap-4 mb-4`}>
        {plansForStudentCount.map((planItem) => {
          const isSelected = selectedPlanId === planItem.id;
          const dur = Number(planItem.duration) || 1;
          const badge = getPlanBadge(planItem);
          const subtitle = getPlanSubtitle(planItem);
          const tooltip = planItem.termsAndCondition ? stripHtml(planItem.termsAndCondition) : undefined;
          const { monthly: resolvedMonthly } = resolvePlanAmounts(planItem, dur);
          const displayPrice = formatPlanPrice(resolvedMonthly ?? planItem.price);
          const intervalLabel = planItem.interval || 'month';
          const annualSavings = getAnnualSavings(planItem);

          const parsedFeatures = parsePackageFeatures(planItem);
          const defaultSessions = dur === 12 ? 38 : dur === 6 ? 19 : 4;
          const hasSessionFeature = parsedFeatures.some((f) => /session/i.test(f));
          const features = hasSessionFeature
            ? parsedFeatures
            : [`${defaultSessions} weekly sessions`, ...parsedFeatures];

          return (
            <div
              key={planItem.id}
              onClick={() => setSelectedPlanId(planItem.id)}
              className={planCardClass(isSelected)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedPlanId(planItem.id);
                }
              }}
            >
              <div>
                <div className="flex items-start justify-between mb-4 gap-2">
                  {renderDurationIcon(dur)}
                  {badge && (
                    <span
                      className={`${badge.className} text-[10px] font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wider leading-none shrink-0`}
                    >
                      {badge.text}
                    </span>
                  )}
                </div>

                <p className="text-[18px] font-extrabold text-[#042C89] leading-tight">
                  {dur} month{dur === 1 ? '' : 's'}
                </p>
                {subtitle && (
                  <p
                    className="text-[12.5px] sm:text-[13px] text-[#797A88] font-medium mt-0.5 line-clamp-1"
                    title={tooltip}
                  >
                    {subtitle}
                  </p>
                )}

                <div className="mt-4 flex items-baseline leading-none flex-wrap gap-1.5">
                  <span className="text-[28px] sm:text-[32px] font-black text-[#042C89] tracking-tight">
                    £{displayPrice}
                  </span>
                  <span className="text-[13px] text-[#797A88] font-medium">/{intervalLabel}</span>
                </div>

                <p className="text-[12px] font-bold text-[#00A6E3] mt-1.5">
                  for {children} {children === 1 ? 'child' : 'children'}
                </p>

                {annualSavings != null && (
                  <div className="mt-2.5">
                    <span className="inline-block bg-[#E3F9EE] text-[#067A4A] text-[12px] font-bold px-3 py-1 rounded-full leading-tight">
                      Save £{annualSavings} a year
                    </span>
                  </div>
                )}
              </div>

              {features.length > 0 && (
                <div className="mt-4">
                  <div className="border-t border-[#E8EEF7] mb-4" />
                  <ul className="space-y-2.5 text-[12.5px] sm:text-[13px] text-[#34353B] font-medium leading-snug">
                    {features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Tick />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* STARTER PACK BANNER (Responsive using starterpackbg + img)     */}
      {/* ============================================================== */}
      {starter && (
        <>
          <div className="relative rounded-[22px] bg-[#042C89] overflow-hidden">
            <img
              src={starterpackBg}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover object-left-bottom pointer-events-none select-none z-0"
            />

            <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-stretch justify-between px-5 py-5 sm:px-6 sm:py-5 gap-4 sm:gap-5">
              {/* Left: Starter pack box artwork */}
              <div className="w-[180px] sm:w-[200px] md:w-[220px] shrink-0 flex items-center justify-center">
                <img
                  src={starterpackImg}
                  alt={starter.title || 'Starter pack'}
                  className="w-full h-auto max-h-[160px] object-contain drop-shadow-lg select-none"
                />
              </div>

              {/* Middle: Pricing & 24h offer */}
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left justify-center shrink-0">
                <span className="inline-block bg-[#FFDE14] text-[#042C89] text-[11px] font-extrabold px-3.5 py-1.5 rounded-full leading-none shadow-sm">
                  24h sign-up offer
                </span>

                <p className="text-white text-[16px] sm:text-[17px] font-bold leading-tight mt-3">
                  Starter pack
                </p>

                <p className="leading-tight mt-1 flex items-baseline">
                  <span className="text-[#FFDE14] text-[14px] font-bold line-through">
                    £{starterRegularPrice}
                  </span>
                  <span className="text-white/90 text-[12px] font-medium ml-1.5">per child</span>
                </p>

                <p className="text-white leading-none mt-1.5 flex items-baseline">
                  <span className="text-[28px] sm:text-[32px] font-black tracking-tight">
                    £{starterOfferPrice}
                  </span>
                  <span className="text-white/90 text-[12px] font-medium ml-1.5">per child</span>
                </p>

                <div className="mt-2.5">
                  <span className="inline-block bg-white/15 text-white text-[11px] font-semibold px-3 py-1 rounded-full leading-none">
                    + delivery fee
                  </span>
                </div>
              </div>

              {/* Vertical divider */}
              <div className="hidden sm:block w-px bg-white/20 self-stretch my-2 shrink-0" />

              {/* Right: Items checklist */}
              <div className="w-full sm:w-auto sm:flex-1 flex flex-col justify-center border-t border-white/15 pt-3.5 sm:border-t-0 sm:pt-0">
                <ul className="space-y-2 text-white text-[13px] font-bold">
                  {starterItems.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#0DD180] shrink-0" strokeWidth={3} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Footer notes */}
          <div className="mt-3.5">
            <p className="text-[#9A5B00] text-[12px] font-bold leading-snug">
              Join within 24 hours of the free trial to get this price. After that, £{starterRegularPrice} per child (one-off).
            </p>
            <p className="text-[#797A88] text-[12px] font-normal mt-0.5 leading-snug">
              Delivery fee is added at checkout.
            </p>
          </div>
        </>
      )}
    </ModalShell>
  );
}

export default PricesModal;
