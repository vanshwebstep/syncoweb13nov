import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Clock, ChevronRight, Loader2 } from 'lucide-react';
import { Container } from '../../../components/common/Container';
import { fetchHolidayCamps, fetchHolidayCampById } from '../../../services/venueService';
import blueBgTexture from 'https://webstepdev.com/demo/syncoWebsiteImages/bluetexturedbg.png';

const WHITELINE = 'https://webstepdev.com/demo/syncoWebsiteImages/roadtorio/whiteline.png';

const STATUS_STYLES = {
  few: { pill: 'bg-[#FFF1D6] text-[#8A5300]', dot: 'bg-[#F5A623]' },
  available: { pill: 'bg-[#E3F8EE] text-[#067A4B]', dot: 'bg-[#0DD180]' },
  full: { pill: 'bg-[#FDE8E8] text-[#C2383D]', dot: 'bg-[#E5484D]' },
};

function formatClock(t) {
  if (!t) return '';
  const clean = String(t).trim();
  const m12 = clean.match(/^(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*(am|pm)$/i);
  if (m12) {
    const h = parseInt(m12[1], 10);
    const mins = m12[2] && m12[2] !== '00' ? `:${m12[2]}` : '';
    return `${h}${mins}${m12[3].toLowerCase()}`;
  }
  const m24 = clean.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (m24) {
    const h24 = parseInt(m24[1], 10);
    const mins = m24[2] && m24[2] !== '00' ? `:${m24[2]}` : '';
    const ampm = h24 >= 12 ? 'pm' : 'am';
    return `${h24 % 12 || 12}${mins}${ampm}`;
  }
  return clean.toLowerCase();
}

function formatCampTime(rawTime, startTime, endTime) {
  if (startTime && endTime) {
    return `${formatClock(startTime)} – ${formatClock(endTime)}`;
  }
  if (rawTime) {
    const parts = String(rawTime).split(/\s*[-–—]\s*/);
    if (parts.length === 2) {
      return `${formatClock(parts[0])} – ${formatClock(parts[1])}`;
    }
    return String(rawTime);
  }
  return '';
}

function getUpcomingDateObj(item) {
  const dateList = Array.isArray(item.holidayCampDates) ? item.holidayCampDates : [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    dateList.find((d) => d?.endDate && new Date(d.endDate) >= today) ||
    dateList[0] ||
    null
  );
}

function formatCampDates(item, upcomingDateObj) {
  const matchingCamp =
    (Array.isArray(item.holidayCamps) &&
      upcomingDateObj?.holidayCampId &&
      item.holidayCamps.find((c) => Number(c.id) === Number(upcomingDateObj.holidayCampId))) ||
    item.holidayCamps?.[0];

  const campName = matchingCamp?.name || '';
  const shortSeason = campName
    ? campName.replace(/\s*\d{4}$/, '').split(/\s+/).slice(0, 2).join(' ')
    : '';

  if (upcomingDateObj?.startDate && upcomingDateObj?.endDate) {
    const dStart = new Date(upcomingDateObj.startDate);
    const dEnd = new Date(upcomingDateObj.endDate);
    if (!Number.isNaN(dStart.getTime()) && !Number.isNaN(dEnd.getTime())) {
      const startDay = dStart.toLocaleDateString('en-GB', { weekday: 'short' });
      const endDay = dEnd.toLocaleDateString('en-GB', { weekday: 'short' });
      const endMonth = dEnd.toLocaleDateString('en-GB', { month: 'short' });
      const rangeStr = `${startDay} ${dStart.getDate()} – ${endDay} ${dEnd.getDate()} ${endMonth}`;
      return shortSeason ? `${shortSeason} · ${rangeStr}` : rangeStr;
    }
  }

  return campName || 'Upcoming holiday dates';
}

function mapCampItem(item, idx) {
  const classes = Array.isArray(item.classes)
    ? item.classes
    : Array.isArray(item.groups)
    ? item.groups
    : [];

  const firstAvailableClass =
    classes.find((c) => !c.isFull && (c.capacity == null || Number(c.capacity) > 0)) ||
    classes[0] ||
    null;

  const hasCapacityInfo = classes.some((c) => c.capacity != null || c.isFull != null);
  const totalCapacity = classes.reduce((sum, c) => sum + Math.max(0, Number(c.capacity ?? 0)), 0);
  const allFull =
    classes.length > 0 &&
    hasCapacityInfo &&
    classes.every((c) => Boolean(c.isFull) || Number(c.capacity ?? 0) <= 0);

  let status = 'available';
  let statusText = 'Places available';
  if (allFull) {
    status = 'full';
    statusText = 'Fully booked';
  } else if (hasCapacityInfo && totalCapacity > 0 && totalCapacity <= 10) {
    status = 'few';
    statusText = `${totalCapacity} ${totalCapacity === 1 ? 'place' : 'places'} left`;
  }

  const venueName = item.venueName || item.name || 'Samba Holiday Camp';
  const postcode = item.postal_code || item.postcode || '';
  const venueLabel =
    item.address ||
    [item.area, postcode].filter(Boolean).join(', ') ||
    'London';

  const upcomingDateObj = getUpcomingDateObj(item);
  const firstTime = formatCampTime(
    firstAvailableClass?.time || item.time,
    firstAvailableClass?.startTime,
    firstAvailableClass?.endTime
  );
  const totalDays = upcomingDateObj?.totalDays || item.totalDays;
  const timeDisplay = [
    firstTime || 'Morning sessions',
    totalDays ? `${totalDays} days` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const distanceNum =
    item.distanceMiles != null && !Number.isNaN(Number(item.distanceMiles))
      ? Number(item.distanceMiles)
      : null;

  const searchText = [
    venueName,
    item.area,
    item.address,
    postcode,
    ...(Array.isArray(item.holidayCamps) ? item.holidayCamps.map((h) => h.name) : []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return {
    id: item.venueId || item.id || `camp-${idx}`,
    campId: firstAvailableClass?.classId ?? firstAvailableClass?.id ?? item.classId ?? item.id,
    firstClass: firstAvailableClass,
    name: venueName,
    distance: distanceNum != null ? `${distanceNum} mi` : item.distance || '',
    distanceNum: distanceNum ?? Number.MAX_SAFE_INTEGER,
    venue: venueLabel,
    dates: formatCampDates(item, upcomingDateObj),
    time: timeDisplay,
    status,
    statusText,
    searchText,
    raw: item,
  };
}

export function Section3() {
  const [query, setQuery] = useState('');
  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [navigatingId, setNavigatingId] = useState(null);
  const navigate = useNavigate();

  const loadCamps = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetchHolidayCamps();
      const list = Array.isArray(res)
        ? res
        : res?.data || res?.camps || res?.venues || [];
      if (Array.isArray(list)) {
        const mapped = list.map(mapCampItem).sort((a, b) => a.distanceNum - b.distanceNum);
        setCamps(mapped);
      } else {
        setCamps([]);
      }
    } catch (err) {
      console.error('Error loading holiday camps in Section3:', err);
      setLoadError('Unable to load camps right now.');
      setCamps([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCamps();
  }, []);

  const filteredCamps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return camps;
    const tokens = q.split(/\s+/).filter(Boolean);
    return camps.filter((c) => tokens.every((t) => c.searchText.includes(t)));
  }, [camps, query]);

  const visibleCamps = useMemo(() => filteredCamps.slice(0, 3), [filteredCamps]);

  const goFindCamp = () => {
    const trimmed = query.trim();
    navigate(trimmed ? `/find-a-camp?postcode=${encodeURIComponent(trimmed)}` : '/find-a-camp');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    goFindCamp();
  };

  const handleCardAction = async (camp) => {
    const targetId = camp.campId;
    const isFull = camp.status === 'full';
    const baseRoute = isFull ? '/find-a-camp/add-to-waiting-list' : '/find-a-camp/book-camp';
    const targetUrl = targetId ? `${baseRoute}?campId=${encodeURIComponent(targetId)}` : baseRoute;

    setNavigatingId(camp.id);
    let selectedCamp = {
      ...camp.raw,
      id: camp.raw?.venueId || camp.raw?.id || camp.id,
      venueId: camp.raw?.venueId || camp.raw?.id,
      name: camp.name,
      venueName: camp.name,
      selectedGroup: camp.firstClass || null,
      classId: targetId,
      time: camp.firstClass?.time || camp.time,
    };

    if (targetId) {
      try {
        const details = await fetchHolidayCampById(targetId);
        if (details) {
          const vData = details.venue || {};
          const holidayCampsList = vData.holidayCamps || details.holidayCamps || camp.raw?.holidayCamps;
          const paymentGroupsList = vData.paymentGroups || details.paymentGroups || camp.raw?.paymentGroups;
          selectedCamp = {
            ...selectedCamp,
            ...vData,
            ...details,
            venueId: details.venueId || vData.id || selectedCamp.venueId,
            holidayCampId: details.holidayCampId || holidayCampsList?.[0]?.id || selectedCamp.id,
            paymentPlanId: details.paymentPlanId || paymentGroupsList?.[0]?.holidayPaymentPlans?.[0]?.id,
            holidayCamps: holidayCampsList,
            paymentGroups: paymentGroupsList,
            classId: targetId,
          };
          try {
            sessionStorage.setItem('holiday_camp_details', JSON.stringify(details));
          } catch {
            // ignore storage error
          }
        }
      } catch (err) {
        console.warn(`Could not fetch details for camp ${targetId}:`, err);
      }
    }

    try {
      sessionStorage.setItem('holiday_camp_selected', JSON.stringify(selectedCamp));
    } catch {
      // ignore storage error
    }

    setNavigatingId(null);
    navigate(targetUrl, {
      state: isFull
        ? { camp: selectedCamp, group: camp.firstClass, campId: targetId }
        : { selectedCamp, campId: targetId },
    });
  };

  return (
    <section className="relative w-full overflow-hidden bg-[#042C89] pt-10 pb-12 sm:py-16 lg:py-20">
      <img
        src={blueBgTexture}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-75 pointer-events-none select-none z-0"
      />

      <Container className="relative z-10 w-full px-5 md:px-6">
        {/* ===== Heading ===== */}
        <div className="text-left md:text-center">
          <p className="font-['Poppins',sans-serif] font-bold text-[#0DD180] text-[11px] lg:text-[13px] tracking-[0.06em] uppercase">
            <span className="md:hidden">Find a camp</span>
            <span className="hidden md:inline">Find a Skills Accelerator camp</span>
          </p>
          <h2 className="mt-2 md:mt-3 leading-[1.1]">
            <span className="block font-['Recline',sans-serif] font-bold text-white text-[30px] sm:text-[36px] lg:text-[44px]">
              Four days of Samba.
            </span>
            <span className="relative inline-block font-['Gasoek_One',sans-serif] text-[#FFDE14] text-[36px] sm:text-[44px] lg:text-[54px] mt-1">
              <span className="md:hidden">
                Somewhere
                <br />
                near you.
              </span>
              <span className="hidden md:inline">Somewhere near you.</span>
              <img src={WHITELINE} alt="" aria-hidden="true" className="absolute left-0 -bottom-1.5 md:-bottom-2 w-full h-auto pointer-events-none select-none" />
            </span>
          </h2>
          <p className="mt-6 md:mt-8 font-['Poppins',sans-serif] text-white text-[14px] lg:text-[17px] leading-[1.5] md:leading-normal">
            Enter your postcode to see upcoming camps, dates and availability.
          </p>
        </div>

        {/* ===== Search: mobile = white card (input + full-width button), desktop = pill ===== */}
        <form
          onSubmit={handleSubmit}
          className="mt-6 md:mt-8 mx-auto max-w-[766px] flex flex-col gap-3 md:flex-row md:items-center bg-white rounded-[20px] md:rounded-full p-3 md:pl-5 md:pr-2 md:py-2 shadow-2xl"
        >
          <div className="flex items-center flex-1 min-w-0 bg-[#F4F6FB] md:bg-transparent rounded-full md:rounded-none pl-4 pr-2 md:p-0">
            <MapPin className="w-4 h-4 text-[#042C89] shrink-0" />
            <input
              type="text"
              placeholder="Enter your postcode or town"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 min-w-0 bg-transparent px-3 py-3 text-[#042C89] placeholder-[#6B7280] text-[13px] lg:text-[15px] outline-none font-['Poppins',sans-serif]"
            />
          </div>
          <button
            type="submit"
            className="w-full md:w-auto shrink-0 bg-[#0DD180] hover:bg-[#0bbd73] active:scale-95 text-[#042C89] font-['Poppins',sans-serif] font-bold text-[13px] lg:text-[15px] px-6 lg:px-8 py-3.5 md:py-3 lg:py-3.5 rounded-full transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            Find a camp
          </button>
        </form>

        {/* ===== Results header ===== */}
        <div className="mt-6 md:mt-10 mx-auto max-w-[1150px] flex items-center justify-between">
          <p className="font-['Poppins',sans-serif] font-bold text-white text-[13px] lg:text-[15px]">
            {query.trim() ? `Camps near ${query.trim().toUpperCase()}` : 'Upcoming holiday camps'}
          </p>
          <p className="font-['Poppins',sans-serif] font-semibold text-[#C9D3F0] text-[11px] lg:text-[13px]">
            {loading
              ? 'Loading camps...'
              : `Showing ${visibleCamps.length} of ${filteredCamps.length}`}
          </p>
        </div>

        {/* ===== Camp cards ===== */}
        {loading ? (
          <div className="mt-6 mx-auto max-w-[1150px] flex items-center justify-center py-12 bg-white/10 rounded-[20px] text-white font-['Poppins',sans-serif] text-sm gap-2.5">
            <Loader2 className="w-5 h-5 animate-spin text-[#0DD180]" />
            <span>Loading live holiday camps...</span>
          </div>
        ) : loadError ? (
          <div className="mt-6 mx-auto max-w-[1150px] bg-white/10 border border-white/20 rounded-[20px] p-6 text-center text-white space-y-3">
            <p className="font-['Poppins',sans-serif] text-sm">{loadError}</p>
            <button
              type="button"
              onClick={loadCamps}
              className="bg-[#0DD180] hover:bg-[#0bbd73] text-[#042C89] font-['Poppins',sans-serif] font-bold text-xs px-5 py-2.5 rounded-full cursor-pointer"
            >
              Try again
            </button>
          </div>
        ) : visibleCamps.length === 0 ? (
          <div className="mt-6 mx-auto max-w-[1150px] bg-white/10 border border-white/20 rounded-[20px] p-6 text-center text-white space-y-3">
            <p className="font-['Poppins',sans-serif] text-sm">
              {query.trim()
                ? `No holiday camps matched "${query.trim()}".`
                : 'No holiday camps are currently open for booking.'}
            </p>
            {query.trim() && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="bg-white text-[#042C89] font-['Poppins',sans-serif] font-bold text-xs px-5 py-2 rounded-full cursor-pointer"
              >
                Show all camps
              </button>
            )}
          </div>
        ) : (
          <div className="mt-3 md:mt-4 mx-auto max-w-[1150px] grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5">
            {visibleCamps.map((c) => {
              const st = STATUS_STYLES[c.status] || STATUS_STYLES.available;
              const isBusy = navigatingId === c.id;

              return (
                <div key={c.id} className="bg-white rounded-[20px] p-5 lg:p-6 shadow-xl text-left flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-['Poppins',sans-serif] font-bold text-[#042C89] text-[16px] lg:text-[18px] leading-tight">
                        {c.name}
                      </h3>
                      {c.distance && (
                        <span className="font-['Poppins',sans-serif] font-semibold text-[#4B5268] text-[11px] lg:text-[13px] whitespace-nowrap">
                          {c.distance}
                        </span>
                      )}
                    </div>

                    {/* Mobile: venue row + status pill on same line */}
                    <ul className="mt-3 space-y-2.5">
                      <li className="flex items-center justify-between gap-2 font-['Poppins',sans-serif] text-[#4B5268] text-[12px] lg:text-[13.5px]">
                        <span className="flex items-center gap-2.5 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-[#9AA3B5] shrink-0" />
                          <span className="truncate md:whitespace-normal">{c.venue}</span>
                        </span>
                        <span className={`${st.pill} md:hidden inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-['Poppins',sans-serif] font-semibold text-[10.5px] whitespace-nowrap shrink-0`}>
                          <span className={`${st.dot} w-1.5 h-1.5 rounded-full`} />
                          {c.statusText}
                        </span>
                      </li>
                      <li className="flex items-center gap-2.5 font-['Poppins',sans-serif] font-semibold text-[#042C89] text-[12px] lg:text-[13.5px]">
                        <Calendar className="w-3.5 h-3.5 text-[#00A6E3] shrink-0" />
                        <span>{c.dates}</span>
                      </li>
                      <li className="flex items-center gap-2.5 font-['Poppins',sans-serif] font-semibold text-[#042C89] text-[12px] lg:text-[13.5px]">
                        <Clock className="w-3.5 h-3.5 text-[#00A6E3] shrink-0" />
                        <span>{c.time}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3">
                    {/* Desktop status pill */}
                    <span className={`${st.pill} hidden md:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-['Poppins',sans-serif] font-semibold text-[10.5px] lg:text-[12px] whitespace-nowrap`}>
                      <span className={`${st.dot} w-1.5 h-1.5 rounded-full`} />
                      {c.statusText}
                    </span>

                    {c.status === 'full' ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleCardAction(c)}
                        className="w-full md:w-auto bg-[#E6F4FB] hover:bg-[#d3ebf7] text-[#042C89] font-['Poppins',sans-serif] font-bold text-[11.5px] lg:text-[13px] px-4 lg:px-5 py-3 md:py-2.5 rounded-full transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                      >
                        {isBusy ? 'Loading...' : 'Join waiting list'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleCardAction(c)}
                        className="w-full md:w-auto bg-[#042C89] hover:bg-[#021840] text-white font-['Poppins',sans-serif] font-bold text-[11.5px] lg:text-[13px] px-4 lg:px-5 py-3 md:py-2.5 rounded-full transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                      >
                        {isBusy ? 'Loading...' : 'Book this camp'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ===== See all ===== */}
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={goFindCamp}
            className="inline-flex items-center gap-1.5 text-[#FFDE14] hover:underline font-['Poppins',sans-serif] font-bold text-[12px] lg:text-[14px] cursor-pointer"
          >
            See all camps near you <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </Container>
    </section>
  );
}

export { Section3 as CampSearchBanner };
export default Section3;
