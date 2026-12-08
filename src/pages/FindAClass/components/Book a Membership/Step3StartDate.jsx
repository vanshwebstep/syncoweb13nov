import React, { useMemo, useEffect, useState } from 'react';
import { Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { fetchMembershipPaymentPreview } from '../../../../services/venueService';
import {
  getClassDay,
  normalizeIsoDate,
  isSessionExpired
} from '../../../../utils/classHelpers';

const YELLOW_SPLASH = 'https://webstepdev.com/demo/syncoWebsiteImages/find-a-class/yellow.png';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];
const FULL_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function Step3StartDate({
  venueId = null,
  venue = null,
  selectedClass,
  terms = [],
  selectedPlan,
  childrenCount = 1,
  selectedDate,
  setSelectedDate,
  onContinue,
  onBack,
  onBreakdownChange
}) {
  const dayName = getClassDay(selectedClass, venue) || 'Saturday';
  const dayAbbr = dayName.slice(0, 3).toUpperCase();
  const dayPlural = dayName.endsWith('s') ? dayName : `${dayName}s`;

  // Compute the next 4 non-expired dates dynamically from API terms or upcoming dates
  const availableDates = useMemo(() => {
    const DAY_MAP = {
      sunday: 0,
      monday: 1,
      tuesday: 2,
      wednesday: 3,
      thursday: 4,
      friday: 5,
      saturday: 6
    };
    const targetDay = DAY_MAP[dayName.toLowerCase()] ?? 6;

    // Collect terms from props + venue/selectedClass
    const rawTerms = [];
    if (Array.isArray(terms) && terms.length > 0) {
      rawTerms.push(...terms);
    } else {
      const termGroups = selectedClass?.venue?.termGroups || venue?.termGroups || [];
      if (Array.isArray(termGroups)) {
        termGroups.forEach((tg) => {
          if (Array.isArray(tg.terms)) rawTerms.push(...tg.terms);
        });
      }
      if (Array.isArray(venue?.terms)) rawTerms.push(...venue.terms);
    }

    // Filter terms by class termIds or matching weekday
    let parsedTermIds = null;
    if (selectedClass?.termIds) {
      try {
        const parsed =
          typeof selectedClass.termIds === 'string'
            ? JSON.parse(selectedClass.termIds)
            : selectedClass.termIds;
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsedTermIds = parsed.map(Number);
        }
      } catch {
        parsedTermIds = null;
      }
    }

    let filteredTerms = rawTerms;
    if (parsedTermIds && parsedTermIds.length > 0) {
      const matched = rawTerms.filter((t) => parsedTermIds.includes(Number(t.id)));
      if (matched.length > 0) filteredTerms = matched;
    } else if (dayName) {
      const matched = rawTerms.filter(
        (t) => !t.day || t.day.toLowerCase() === dayName.toLowerCase()
      );
      if (matched.length > 0) filteredTerms = matched;
    }

    const extractFromTerms = (list) => {
      const found = [];
      const seen = new Set();
      list.forEach((term) => {
        const exclusions = Array.isArray(term.exclusionDates)
          ? term.exclusionDates.map(normalizeIsoDate).filter(Boolean)
          : [];
        const sessions = Array.isArray(term.sessionsMap) ? term.sessionsMap : [];

        if (sessions.length > 0) {
          sessions.forEach((s) => {
            const status = String(s?.status || '').toLowerCase();
            if (
              s?.isAvailable === false ||
              status === 'cancelled' ||
              status === 'excluded' ||
              status === 'unavailable'
            ) {
              return;
            }
            const iso = normalizeIsoDate(s?.sessionDate || s?.date || s);
            if (!iso || exclusions.includes(iso) || seen.has(iso)) return;
            if (isSessionExpired(iso, selectedClass)) return;
            const [y, m, d] = iso.split('-').map(Number);
            seen.add(iso);
            found.push(new Date(y, m - 1, d));
          });
        } else {
          const tStart = normalizeIsoDate(term.startDate || term.start);
          const tEnd = normalizeIsoDate(term.endDate || term.end);
          if (tStart && tEnd) {
            const [sy, sm, sd] = tStart.split('-').map(Number);
            const [ey, em, ed] = tEnd.split('-').map(Number);
            const cur = new Date(sy, sm - 1, sd);
            const end = new Date(ey, em - 1, ed);
            while (cur <= end) {
              if (cur.getDay() === targetDay) {
                const iso = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
                if (!exclusions.includes(iso) && !seen.has(iso) && !isSessionExpired(iso, selectedClass)) {
                  seen.add(iso);
                  found.push(new Date(cur));
                }
              }
              cur.setDate(cur.getDate() + 1);
            }
          }
        }
      });
      return found.sort((a, b) => a - b);
    };

    let futureDates = extractFromTerms(filteredTerms);

    // If matched termIds were expired, check other same-day terms at the venue
    if (futureDates.length === 0 && filteredTerms !== rawTerms) {
      const sameDayTerms = rawTerms.filter(
        (t) => !t.day || t.day.toLowerCase() === dayName.toLowerCase()
      );
      futureDates = extractFromTerms(sameDayTerms);
    }

    // Fallback: If no valid upcoming dates in API terms (or all expired), generate next 4 occurrences of this weekday
    if (futureDates.length === 0) {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const cursor = new Date(now);
      let daysToAdd = (targetDay - cursor.getDay() + 7) % 7;
      if (daysToAdd === 0) daysToAdd = 7;
      cursor.setDate(cursor.getDate() + daysToAdd);

      const generated = [];
      for (let i = 0; i < 4; i++) {
        generated.push(new Date(cursor));
        cursor.setDate(cursor.getDate() + 7);
      }
      futureDates = generated;
    }

    // Format the top 4 dates
    return futureDates.slice(0, 4).map((d) => {
      const dayNum = d.getDate();
      const monthAbbr = MONTH_NAMES[d.getMonth()];
      const monthFull = FULL_MONTHS[d.getMonth()];
      const year = d.getFullYear();
      const isoDate = `${year}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;

      return {
        isoDate,
        dateObj: d,
        dayAbbr,
        dayNum,
        monthAbbr,
        monthFull,
        year,
        displayShort: `${dayAbbr.charAt(0) + dayAbbr.slice(1).toLowerCase()} ${dayNum} ${monthAbbr}`,
        formattedDate: `${dayName} ${dayNum} ${monthFull} ${year}`
      };
    });
  }, [terms, venue, selectedClass, dayName, dayAbbr]);

  // Keep selected date valid whenever availableDates updates
  useEffect(() => {
    if (availableDates.length > 0) {
      if (!selectedDate || !availableDates.some((d) => d.isoDate === selectedDate?.isoDate)) {
        setSelectedDate(availableDates[0]);
      }
    }
  }, [selectedDate, availableDates, setSelectedDate]);

  const [apiPreview, setApiPreview] = useState(null);

  const activeDate = selectedDate || availableDates[0];
  const resolvedVenueId = Number(venueId || selectedClass?.venueId || selectedClass?.venue?.id) || null;
  const resolvedClassId = Number(selectedClass?.classId || selectedClass?.id || selectedClass?.classScheduleId) || null;
  const resolvedPlanId = Number(selectedPlan?.id || selectedPlan?.paymentPlanId) || null;

  // Fetch accurate pro-rata and Direct Debit preview from backend API
  useEffect(() => {
    const startIso = activeDate?.isoDate;
    if (!resolvedVenueId || !resolvedClassId || !resolvedPlanId || !startIso) {
      setApiPreview(null);
      return;
    }

    let cancelled = false;
    fetchMembershipPaymentPreview({
      venueId: resolvedVenueId,
      classId: resolvedClassId,
      paymentPlanId: resolvedPlanId,
      startDate: startIso,
      students: Number(childrenCount) || 1
    })
      .then((data) => {
        if (!cancelled && data) {
          setApiPreview(data);
        }
      })
      .catch((err) => {
        console.warn('Could not load payment-preview from API, using local fallback:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [resolvedVenueId, resolvedClassId, resolvedPlanId, activeDate?.isoDate, childrenCount]);

  // Calculate payment breakdown using API preview first, with local fallback
  const paymentBreakdown = useMemo(() => {
    if (!activeDate || !activeDate.dateObj) return null;

    const monthlyPrice = Number(selectedPlan?.monthlyPrice || 51.99);
    const duration = selectedPlan?.duration || 12;

    const d = activeDate.dateObj;
    const year = d.getFullYear();
    const startMonth = d.getMonth();
    const currentDay = d.getDate();
    const lastDayOfMonth = new Date(year, startMonth + 1, 0).getDate();
    const targetWeekday = d.getDay();

    // Accurately count how many occurrences of targetWeekday remain in this calendar month from activeDate onwards
    let remainingSessions = 0;
    for (let day = currentDay; day <= lastDayOfMonth; day++) {
      const cur = new Date(year, startMonth, day);
      if (cur.getDay() === targetWeekday) {
        remainingSessions++;
      }
    }
    const sessionsThisMonth = Math.max(1, remainingSessions);

    // Session lesson price
    const perSession = Number(
      apiPreview?.plan?.priceLesson ?? selectedPlan?.priceLesson ?? (monthlyPrice / 4)
    );
    const fallbackProrated = (sessionsThisMonth * perSession).toFixed(2);

    // Next month for 1st direct debit
    const nextMonthIdx = (startMonth + 1) % 12;
    const nextMonthAbbr = MONTH_NAMES[nextMonthIdx];

    const apiProRataAmt = apiPreview?.proRata?.amount;
    const proratedNum = apiProRataAmt != null ? Number(apiProRataAmt) : Number(fallbackProrated);
    const firstPayNum =
      apiPreview?.firstPayment?.amount != null
        ? Number(apiPreview.firstPayment.amount)
        : monthlyPrice;
    const recurringNum =
      apiPreview?.recurring?.amount != null
        ? Number(apiPreview.recurring.amount)
        : firstPayNum;

    return {
      sessionsLeft: apiPreview?.proRata?.remainingSessions ?? sessionsThisMonth,
      monthName: apiPreview?.proRata?.month || activeDate.monthFull,
      proRataLabel: apiPreview?.proRata?.label || null,
      perSession: perSession.toFixed(2),
      proratedAmount: proratedNum.toFixed(2),
      proRataAmount: proratedNum,
      nextMonthDirectDebit: apiPreview?.firstPayment?.formattedDate || `1 ${nextMonthAbbr}`,
      firstPaymentLabel: apiPreview?.firstPayment?.label || 'First monthly Direct Debit',
      firstPaymentAmount: firstPayNum.toFixed(2),
      monthlyPrice: recurringNum.toFixed(2),
      recurringBillingDay: apiPreview?.recurring?.billingDay || '1st of each month',
      recurringLabel: apiPreview?.recurring?.label || null,
      duration: apiPreview?.recurring?.totalDurationMonths ?? apiPreview?.plan?.duration ?? duration
    };
  }, [activeDate, selectedPlan, apiPreview]);

  // Sync breakdown with parent
  useEffect(() => {
    if (paymentBreakdown && onBreakdownChange) {
      onBreakdownChange(paymentBreakdown);
    }
  }, [paymentBreakdown, onBreakdownChange]);

  return (
    <div className="space-y-5 sm:space-y-6 animate-badge-fade-in">
      {/* Step Heading */}
      <div className="pb-1">
        <h1 className="text-[32px] sm:text-[36px] lg:text-[42px] font-bold text-[#042C89] leading-[1.05] recline">
          When would they <br />
          <span className="relative text-[44px] sm:text-[50px] gasoek font-normal inline-block text-[#0DD180] mt-1">
            like to start?
            <img
              src={YELLOW_SPLASH}
              alt=""
              className="absolute -bottom-2 left-0 w-[98%] object-fill pointer-events-none"
            />
          </span>
        </h1>

        <p className="text-[#797A88] font-bold text-[13px] sm:text-[14px] mt-4 sm:mt-5">
          Pick the first session. {dayPlural} only.
        </p>
      </div>

      {/* The next 4 dates you can start */}
      <div>
        <h4 className="text-[12px] sm:text-[13px] font-bold text-[#042C89] mb-3">
          The next 4 dates you can start
        </h4>

        <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
          {availableDates.map((item) => {
            const isSelected = selectedDate?.isoDate === item.isoDate;

            return (
              <button
                key={item.isoDate}
                type="button"
                onClick={() => setSelectedDate(item)}
                className={`rounded-[16px] px-2 py-3.5 sm:py-4 text-center transition-all cursor-pointer min-w-0 border ${
                  isSelected
                    ? 'bg-[#042C89] border-[#042C89]'
                    : 'bg-white border-[#CFD6F3] hover:border-[#9FB0E8]'
                }`}
              >
                <div
                  className={`text-[8px] sm:text-[9px] font-bold uppercase tracking-wide leading-none ${
                    isSelected ? 'text-white' : 'text-[#042C89]'
                  }`}
                >
                  {item.dayAbbr}
                </div>

                <div
                  className={`gasoek font-normal text-[28px] sm:text-[34px] leading-none my-3 ${
                    isSelected ? 'text-[#FFE100]' : 'text-[#042C89]'
                  }`}
                >
                  {item.dayNum}
                </div>

                <div
                  className={`text-[8px] sm:text-[9px] font-bold leading-none ${
                    isSelected ? 'text-white' : 'text-[#042C89]'
                  }`}
                >
                  {item.monthAbbr}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* How payments work Box */}
      {paymentBreakdown && (
        <div className="bg-white border border-[#E2E4EC] rounded-[16px] px-4 py-4 sm:px-5">
          <h4 className="text-[12px] sm:text-[13px] font-bold text-[#042C89] mb-3.5">
            How payments work
          </h4>

          {/* Timeline */}
          <div className="relative space-y-3.5">
            {/* Dotted connector */}
            <div className="absolute left-[7px] top-3 bottom-3 border-l-2 border-dotted border-[#0DD180]" />

            {/* Today */}
            <div className="flex items-start justify-between gap-4 relative pl-6">
              <div className="absolute left-0 top-[2px] w-[15px] h-[15px] rounded-full bg-[#0DD180]" />
              <div className="min-w-0">
                <p className="font-bold text-[11px] sm:text-[12px] text-[#042C89] leading-tight">
                  Today
                </p>
                <p className="text-[#797A88] text-[9px] sm:text-[10px] mt-0.5 leading-tight">
                  {paymentBreakdown.proRataLabel || `${paymentBreakdown.sessionsLeft} sessions left in ${paymentBreakdown.monthName} (pro-rata)`}
                </p>
              </div>
              <span className="font-bold text-[11px] sm:text-[12px] text-[#042C89] shrink-0">
                £{paymentBreakdown.proratedAmount}
              </span>
            </div>

            {/* First Direct Debit */}
            <div className="flex items-start justify-between gap-4 relative pl-6">
              <div className="absolute left-0 top-[2px] w-[15px] h-[15px] rounded-full border-2 border-[#0DD180] bg-white" />
              <div className="min-w-0">
                <p className="font-bold text-[11px] sm:text-[12px] text-[#042C89] leading-tight">
                  {paymentBreakdown.nextMonthDirectDebit}
                </p>
                <p className="text-[#797A88] text-[9px] sm:text-[10px] mt-0.5 leading-tight">
                  {paymentBreakdown.firstPaymentLabel || 'First monthly Direct Debit'}
                </p>
              </div>
              <span className="font-bold text-[11px] sm:text-[12px] text-[#042C89] shrink-0">
                £{paymentBreakdown.firstPaymentAmount || paymentBreakdown.monthlyPrice}
              </span>
            </div>

            {/* 1st of each month */}
            <div className="flex items-start justify-between gap-4 relative pl-6">
              <div className="absolute left-0 top-[2px] w-[15px] h-[15px] rounded-full border-2 border-[#0DD180] bg-white" />
              <div className="min-w-0">
                <p className="font-bold text-[11px] sm:text-[12px] text-[#042C89] leading-tight">
                  {paymentBreakdown.recurringBillingDay || '1st of each month'}
                </p>
                <p className="text-[#797A88] text-[9px] sm:text-[10px] mt-0.5 leading-tight">
                  {paymentBreakdown.recurringLabel || `Then every month, ${paymentBreakdown.duration} months`}
                </p>
              </div>
              <span className="font-bold text-[11px] sm:text-[12px] text-[#042C89] shrink-0">
                £{paymentBreakdown.monthlyPrice}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Starting mid-month Callout */}
      <div className="bg-[#E6F8EE] rounded-[12px] px-3.5 py-3 flex items-center gap-3 text-left">
        <div className="w-5 h-5 rounded-full bg-[#0A6B45] text-white flex items-center justify-center shrink-0">
          <Check className="w-3 h-3 stroke-[3.5]" />
        </div>
        <div>
          <p className="font-bold text-[10px] sm:text-[11px] text-[#0A4F34] leading-tight">
            Starting mid-month? No problem.
          </p>
          <p className="text-[9px] sm:text-[10px] text-[#2F7A5A] mt-0.5 leading-tight">
            You only pay for the sessions left this month.
          </p>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-7 mt-2 border-t border-[#E2E4EC]">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-[#002B9A] hover:underline font-bold text-[11px] sm:text-[12px] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="bg-[#002B9A] hover:bg-[#001f70] text-white font-bold text-[13px] sm:text-[14px] w-[200px] sm:w-[205px] h-[42px] rounded-full flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
        >
          <span>Continue</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export default Step3StartDate;