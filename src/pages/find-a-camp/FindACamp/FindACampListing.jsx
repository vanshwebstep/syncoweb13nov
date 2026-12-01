import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { List, Map as MapIcon, Clock, Users, Bell, Search, Filter, ArrowUpDown } from 'lucide-react';
import Loader from '../../../components/Loader';
import { Container } from '../../../components/common/Container';
import CampHeroBanner from './components/CampHeroBanner';
import CampCard from './components/CampCard';
import CampCardCompact from './components/CampCardCompact';
import CampInfoModal from './components/CampInfoModal';
import CampPricesModal from './components/CampPricesModal';
import { VenueMap } from '../../FindAClass/components/VenueMap';
import { DirectionsModal } from '../../FindAClass/components/DirectionsModal';
import { ParkingModal } from '../../FindAClass/components/ParkingModal';
import { fetchHolidayCamps, fetchHolidayCampById } from '../../../services/venueService';
import { useProfile } from '../../../context/ProfileContext';
import { showSuccess } from '../../../utils/swalHelper';
import './styles/find-a-camp.css';

function formatClock(t) {
    if (!t) return '';
    t = String(t).trim();
    const match12 = t.match(/^(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*(am|pm)$/i);
    if (match12) {
        const h = parseInt(match12[1], 10);
        const m = match12[2] && match12[2] !== '00' ? `:${match12[2]}` : '';
        const ampm = match12[3].toLowerCase();
        return `${h}${m}${ampm}`;
    }
    const match24 = t.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (match24) {
        const h24 = parseInt(match24[1], 10);
        const m = match24[2] && match24[2] !== '00' ? `:${match24[2]}` : '';
        const ampm = h24 >= 12 ? 'pm' : 'am';
        const h12 = h24 % 12 || 12;
        return `${h12}${m}${ampm}`;
    }
    return t.toLowerCase().replace(/\s+/g, '');
}

function fmtCampTime(startTime, endTime, rawTime) {
    if (startTime && endTime) {
        return `${formatClock(startTime)} – ${formatClock(endTime)} each day`;
    }
    if (rawTime) {
        const cleaned = String(rawTime).replace(/\s*each day/i, '').trim();
        const parts = cleaned.split(/\s*[-–—]\s*/);
        if (parts.length === 2) {
            return `${formatClock(parts[0])} – ${formatClock(parts[1])} each day`;
        }
        return `${rawTime} each day`;
    }
    return '';
}

export const FindACampListing = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const paramState = (searchParams.get('state') || searchParams.get('variant') || '').toLowerCase();

    const { profile } = useProfile();
    const student = profile?.adminMeta?.students?.[0] || profile?.students?.[0] || null;
    const childName = student?.studentFirstName || student?.firstName || '';
    const studentVenue = student?.venueName || student?.venue || '';

    const campsHeading = childName ? `Camps near ${childName}'s class` : 'Available Holiday Camps';
    const campsSub = studentVenue && childName
        ? `Nearest first · ${studentVenue} is ${childName}'s venue`
        : 'Book a Samba Soccer holiday camp near you';

    const campsRef = useRef(null);
    const [listTab, setListTab] = useState('list'); // 'list' | 'map'
    const [modalType, setModalType] = useState(null); // 'prices' | 'terms' | 'directions' | 'parking' | 'info'
    const [activeCampVenue, setActiveCampVenue] = useState(null);
    const [campList, setCampList] = useState([]);
    const [loadingCamps, setLoadingCamps] = useState(true);
    const [campError, setCampError] = useState(null);
    const [selectedCampId, setSelectedCampId] = useState(null);

    // Search & Filters
    const initialSearch = searchParams.get('postcode') || searchParams.get('search') || '';
    const [searchQuery, setSearchQuery] = useState(initialSearch);

    useEffect(() => {
        const paramSearch = searchParams.get('postcode') || searchParams.get('search') || '';
        if (paramSearch) {
            setSearchQuery(paramSearch);
        }
    }, [searchParams]);
    const [selectedHoliday, setSelectedHoliday] = useState('all'); // 'all' | 'oct' | 'christmas' | 'easter'
    const [selectedAgeFilter, setSelectedAgeFilter] = useState('all'); // 'all' | '4-7' | '8-12'
    const [sortBy, setSortBy] = useState('distance'); // 'distance' | 'price' | 'name'
    const [locating, setLocating] = useState(false);
    const [visibleCount, setVisibleCount] = useState(4);

    // Fetch holiday camps from API: GET /api/open/find-a-camp
    const loadCamps = async () => {
        setLoadingCamps(true);
        setCampError(null);
        try {
            const res = await fetchHolidayCamps();
            const list = Array.isArray(res) ? res : (res?.data || res?.camps || res?.venues || []);
            if (Array.isArray(list) && list.length > 0) {
                const mapped = list.map((item, idx) => {
                    const activeCamp = item.holidayCamps?.[0];
                    const campTitle = activeCamp?.name || item.name || '';

                    const campDateObj = item.holidayCampDates?.[0];
                    let month = '';
                    let dates = '';
                    let days = '';
                    let totalDays = campDateObj?.totalDays || item.totalDays;

                    if (campDateObj?.startDate && campDateObj?.endDate) {
                        try {
                            const dStart = new Date(campDateObj.startDate);
                            const dEnd = new Date(campDateObj.endDate);
                            month = dStart.toLocaleString('en-US', { month: 'short' }).toUpperCase();
                            dates = `${dStart.getDate()}-${dEnd.getDate()}`;
                            const startDay = dStart.toLocaleString('en-US', { weekday: 'short' });
                            const endDay = dEnd.toLocaleString('en-US', { weekday: 'short' });
                            days = `${startDay} – ${endDay}`;

                            if (!totalDays || totalDays > 5) {
                                let cur = new Date(dStart);
                                let runningCount = 0;
                                while (cur <= dEnd) {
                                    const dow = cur.getDay();
                                    if (dow !== 0 && dow !== 6) runningCount++;
                                    cur.setDate(cur.getDate() + 1);
                                }
                                totalDays = runningCount || totalDays || 4;
                            }
                        } catch (_) {}
                    }

                    const plans = item.paymentGroups?.[0]?.holidayPaymentPlans || item.holidayPaymentPlans || [];
                    const singlePlan = plans.find((p) => Number(p.students) === 1) || plans[0];
                    const price = singlePlan?.price != null ? singlePlan.price : (item.price != null ? item.price : null);
                    const hasSiblingDiscount = plans.some((p) => Number(p.students) > 1);

                    const classesList = Array.isArray(item.classes) ? item.classes : (Array.isArray(item.groups) ? item.groups : []);
                    const groups = classesList.map((cls) => {
                        let statusKey = 'spaces';
                        if (cls.isFull || cls.status?.toLowerCase() === 'full' || cls.capacity === 0) {
                            statusKey = 'full';
                        } else if (cls.capacity != null && cls.capacity <= 3 && cls.capacity > 0) {
                            statusKey = 'left';
                        } else {
                            statusKey = 'spaces';
                        }

                        const age = (cls.minAge != null && cls.maxAge != null)
                            ? `${cls.minAge}–${cls.maxAge} years`
                            : (cls.age || '');

                        let label = cls.className || cls.name || cls.label || '';
                        if (label.includes('(')) {
                            label = label.replace(/\s*\(Ages[^)]*\)/i, '').trim();
                        }

                        const time = fmtCampTime(cls.startTime, cls.endTime, cls.time);

                        return {
                            id: cls.classId ?? cls.id,
                            classId: cls.classId ?? cls.id,
                            age,
                            label,
                            time,
                            status: statusKey,
                            capacity: cls.capacity,
                            totalCapacity: cls.totalCapacity,
                            isFull: cls.isFull || statusKey === 'full',
                            rawClass: cls
                        };
                    });

                    const finalGroups = groups;

                    let distance = '-';
                    if (item.distanceMiles != null) {
                        distance = `${item.distanceMiles} mi`;
                    } else if (item.distance) {
                        distance = item.distance;
                    }

                    const rawAddress = item.address || item.formattedAddress || '';
                    const postcode = item.postal_code || item.postcode || '';
                    let fullAddress = rawAddress;
                    if (postcode && !fullAddress.toLowerCase().includes(postcode.toLowerCase())) {
                        fullAddress = fullAddress ? `${fullAddress}, ${postcode}` : postcode;
                    }

                    const googleMapsUrl = item.directions?.googleMapsUrl || (fullAddress ? `https://maps.google.com/?q=${encodeURIComponent(fullAddress)}` : '');
                    const overallTime = finalGroups[0]?.time || (campDateObj?.startTime && campDateObj?.endTime ? fmtCampTime(campDateObj.startTime, campDateObj.endTime) : '');

                    return {
                        id: item.venueId || item.id || `camp-venue-${idx + 1}`,
                        venueId: item.venueId || item.id,
                        holidayCampId: item.holidayCamps?.[0]?.id || item.holidayCampId || item.id,
                        name: item.venueName || item.name || '',
                        venueName: item.venueName || item.name || '',
                        area: item.area || '',
                        distance,
                        distanceMiles: item.distanceMiles != null ? Number(item.distanceMiles) : null,
                        address: fullAddress,
                        postcode,
                        postal_code: postcode,
                        facility: item.facility || '',
                        hasParking: item.hasParking ?? false,
                        parkingNote: item.parkingNote || '',
                        howToEnterFacility: item.howToEnterFacility || '',
                        latitude: item.latitude || null,
                        longitude: item.longitude || null,
                        lat: item.latitude || null,
                        lng: item.longitude || null,
                        distanceDisplay: distance,
                        mapDistanceDisplay: distance,
                        directions: item.directions,
                        googleMapsUrl,
                        mapQuery: googleMapsUrl,
                        category: campTitle,
                        month,
                        dates,
                        days,
                        totalDays: totalDays || null,
                        durationText: totalDays ? `${totalDays} days of camp` : '',
                        time: overallTime,
                        price,
                        hasSiblingDiscount,
                        classes: item.classes,
                        groups: finalGroups,
                        holidayCamps: item.holidayCamps,
                        holidayCampDates: item.holidayCampDates,
                        paymentGroups: item.paymentGroups,
                        holidayPaymentPlans: plans,
                        raw: item
                    };
                });
                setCampList(mapped);
                if (mapped.length > 0) setSelectedCampId(mapped[0].id);
            } else {
                setCampList([]);
            }
        } catch (e) {
            console.error('Failed to load holiday camps from API:', e);
            setCampError(e?.message || 'Unable to load holiday camps. Please try again.');
            setCampList([]);
        } finally {
            setLoadingCamps(false);
        }
    };

    useEffect(() => {
        loadCamps();
    }, [paramState]);

    const resolveCampVenue = (camp) => {
        if (!camp) return null;
        return {
            ...camp,
            id: camp.venueId || camp.id,
            venueId: camp.venueId || camp.id,
            category: camp.category || camp.holidayCamps?.[0]?.name || camp.name || '',
            name: camp.name || camp.venueName || 'NA',
            venueName: camp.name || camp.venueName || 'NA',
            address: camp.address || 'NA',
            postcode: camp.postcode || camp.postal_code || 'NA',
            postal_code: camp.postal_code || camp.postcode || 'NA',
            latitude: camp.latitude || 51.4214,
            longitude: camp.longitude || -0.2067,
            distanceMiles: camp.distanceMiles,
            facility: camp.facility,
            hasParking: camp.hasParking ?? true,
            parkingNote: camp.parkingNote || 'Free on-site parking available.',
            howToEnterFacility: camp.howToEnterFacility,
            directions: camp.directions,
            terms: camp.holidayCampDates,
            holidayCamps: camp.holidayCamps,
            holidayCampDates: camp.holidayCampDates,
            paymentGroups: camp.paymentGroups,
            holidayPaymentPlans: camp.holidayPaymentPlans,
            isHoliday: true,
            isCongested: false,
        };
    };

    const handleOpenModal = (type) => async (camp) => {
        const v = resolveCampVenue(camp);
        setActiveCampVenue(v);
        setModalType(type);

        const campId =
            camp?.classId ||
            camp?.selectedGroup?.classId ||
            camp?.selectedGroup?.id ||
            camp?.groups?.[0]?.classId ||
            camp?.groups?.[0]?.id ||
            camp?.id;
        if (campId) {
            try {
                const details = await fetchHolidayCampById(campId);
                if (details) {
                    const vData = details.venue || {};
                    const vClasses = Array.isArray(details.venueClasses)
                        ? details.venueClasses
                        : (Array.isArray(details.classes) ? details.classes : []);
                    const fullAddr = vData.address
                        ? (vData.postal_code && !vData.address.toLowerCase().includes(vData.postal_code.toLowerCase())
                            ? `${vData.address}, ${vData.postal_code}`
                            : vData.address)
                        : undefined;

                    setActiveCampVenue((prev) => ({
                        ...prev,
                        ...vData,
                        ...details,
                        name: vData.name || details.name || prev?.name,
                        venueName: vData.name || details.venueName || prev?.venueName,
                        area: vData.area || details.area || prev?.area,
                        address: fullAddr || prev?.address,
                        postcode: vData.postal_code || details.postcode || prev?.postcode,
                        postal_code: vData.postal_code || details.postal_code || prev?.postal_code,
                        facility: vData.facility || details.facility || prev?.facility,
                        parkingNote: vData.parkingNote || details.parkingNote || prev?.parkingNote,
                        howToEnterFacility: vData.howToEnterFacility || details.howToEnterFacility || prev?.howToEnterFacility,
                        holidayCamps: vData.holidayCamps || details.holidayCamps || prev?.holidayCamps,
                        holidayCampDates: vData.holidayCampDates || details.holidayCampDates || prev?.holidayCampDates,
                        terms: vData.holidayCampDates || details.holidayCampDates || prev?.terms,
                        paymentGroups: vData.paymentGroups || details.paymentGroups || prev?.paymentGroups,
                        classes: vClasses.length > 0 ? vClasses : prev?.classes,
                        venueClasses: vClasses.length > 0 ? vClasses : prev?.venueClasses,
                    }));
                }
            } catch (err) {
                console.warn(`Could not fetch details for camp ${campId}:`, err);
            }
        }
    };

    const handleCloseModal = () => {
        setModalType(null);
        setActiveCampVenue(null);
    };

    const mergeCampDetails = (camp, details, selectedClass) => {
        if (!details) return camp;
        const vData = details.venue || {};
        const vClasses = Array.isArray(details.venueClasses)
            ? details.venueClasses
            : (Array.isArray(details.classes) ? details.classes : []);
        const holidayCampsList = vData.holidayCamps || details.holidayCamps || camp?.holidayCamps;
        const paymentGroupsList = vData.paymentGroups || details.paymentGroups || camp?.paymentGroups;
        const resolvedHolidayCampId =
            details.holidayCampId ||
            holidayCampsList?.[0]?.id ||
            camp?.holidayCampId ||
            camp?.id;
        const resolvedPaymentPlanId =
            details.paymentPlanId ||
            paymentGroupsList?.[0]?.holidayPaymentPlans?.[0]?.id ||
            camp?.paymentPlanId;

        return {
            ...camp,
            ...vData,
            ...details,
            venueId: details.venueId || vData.id || camp?.venueId || camp?.id,
            holidayCampId: resolvedHolidayCampId,
            paymentPlanId: resolvedPaymentPlanId,
            holidayCamps: holidayCampsList,
            paymentGroups: paymentGroupsList,
            classes: vClasses.length > 0 ? vClasses : camp?.classes,
            venueClasses: vClasses.length > 0 ? vClasses : camp?.venueClasses,
            selectedGroup: selectedClass || camp?.selectedGroup,
            classId: selectedClass?.id || selectedClass?.classId || camp?.classId,
            className: selectedClass?.label || camp?.className,
            groupAge: selectedClass?.age || camp?.groupAge,
            time: selectedClass?.time || camp?.time,
            price: details.price != null ? Number(details.price) : (camp?.price != null ? Number(camp.price) : 99),
        };
    };

    const handleStartBooking = async (camp, selectedGroup) => {
        const selectedClass = selectedGroup || camp.groups?.[0] || null;
        const campId =
            selectedClass?.classId ||
            selectedClass?.id ||
            camp?.classId ||
            camp?.id;
        let updatedCamp = {
            ...camp,
            selectedGroup: selectedClass,
            classId: selectedClass?.id || selectedClass?.classId,
            className: selectedClass?.label,
            groupAge: selectedClass?.age,
            time: selectedClass?.time || camp.time,
            price: camp.price != null ? Number(camp.price) : 99,
        };

        if (campId) {
            try {
                const details = await fetchHolidayCampById(campId);
                if (details) {
                    updatedCamp = mergeCampDetails(updatedCamp, details, selectedClass);
                    try {
                        sessionStorage.setItem('holiday_camp_details', JSON.stringify(details));
                    } catch (_) {}
                }
            } catch (err) {
                console.warn(`Could not fetch details for camp ${campId}:`, err);
            }
        }

        try {
            sessionStorage.setItem('holiday_camp_selected', JSON.stringify(updatedCamp));
        } catch (_) {}

        navigate(campId ? `/find-a-camp/book-camp?campId=${encodeURIComponent(campId)}` : '/find-a-camp/book-camp', {
            state: {
                selectedCamp: updatedCamp,
                campId,
            }
        });
    };

    const handleWaitlistNavigation = async (target) => {
        if (!target?.camp) return;
        const camp = target.camp;
        const selectedClass = target.group || camp.groups?.[0] || null;
        const campId =
            selectedClass?.classId ||
            selectedClass?.id ||
            camp?.classId ||
            camp?.id;
        let mergedCamp = {
            ...camp,
            selectedGroup: selectedClass,
        };

        if (campId) {
            try {
                const details = await fetchHolidayCampById(campId);
                if (details) {
                    mergedCamp = mergeCampDetails(mergedCamp, details, selectedClass);
                    try {
                        sessionStorage.setItem('holiday_camp_details', JSON.stringify(details));
                    } catch (_) {}
                }
            } catch (err) {
                console.warn(`Could not fetch details for camp ${campId}:`, err);
            }
        }

        navigate(campId ? `/find-a-camp/add-to-waiting-list?campId=${encodeURIComponent(campId)}` : '/find-a-camp/add-to-waiting-list', {
            state: {
                camp: mergedCamp,
                group: target.group,
                campId,
            }
        });
    };

    const handleNotify = () => {
        showSuccess('You’re on the list', 'We’ll text and email you when booking opens.');
    };

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) {
            showSuccess('Location unavailable', 'Please type your postcode to find nearby camps.');
            return;
        }
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                try {
                    const { latitude, longitude } = pos.coords;
                    const res = await fetch(`https://api.postcodes.io/postcodes?lon=${longitude}&lat=${latitude}`);
                    const data = await res.json();
                    const nearestPostcode = data?.result?.[0]?.postcode;
                    if (nearestPostcode) {
                        setSearchQuery(nearestPostcode);
                    }
                } catch (_) {
                    // ignore reverse geocode failure
                } finally {
                    setLocating(false);
                }
            },
            () => {
                setLocating(false);
            },
            { timeout: 6000 }
        );
    };

    // Filter and sort campList
    const filteredCamps = useMemo(() => {
        let list = [...campList];

        // Search query filter (postcode, venue, area, address)
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            list = list.filter((c) =>
                (c.name && c.name.toLowerCase().includes(q)) ||
                (c.venueName && c.venueName.toLowerCase().includes(q)) ||
                (c.address && c.address.toLowerCase().includes(q)) ||
                (c.category && c.category.toLowerCase().includes(q)) ||
                (c.postcode && c.postcode.toLowerCase().includes(q))
            );
        }

        // Holiday filter
        if (selectedHoliday !== 'all') {
            list = list.filter((c) => {
                const text = `${c.category || ''} ${c.month || ''} ${c.name || ''}`.toLowerCase();
                if (selectedHoliday === 'oct') return text.includes('oct') || text.includes('half term');
                if (selectedHoliday === 'christmas') return text.includes('christmas') || text.includes('dec') || text.includes('winter');
                if (selectedHoliday === 'easter') return text.includes('easter') || text.includes('apr') || text.includes('spring');
                return true;
            });
        }

        // Age group filter
        if (selectedAgeFilter !== 'all') {
            list = list.filter((c) => {
                if (!Array.isArray(c.groups) || c.groups.length === 0) return true;
                return c.groups.some((g) => {
                    const a = (g.age || '').toLowerCase();
                    if (selectedAgeFilter === '4-7') return a.includes('4') || a.includes('5') || a.includes('6') || a.includes('7');
                    if (selectedAgeFilter === '8-12') return a.includes('8') || a.includes('9') || a.includes('10') || a.includes('11') || a.includes('12');
                    return true;
                });
            });
        }

        // Sorting
        if (sortBy === 'distance') {
            list.sort((a, b) => (Number(a.distanceMiles) || 0) - (Number(b.distanceMiles) || 0));
        } else if (sortBy === 'price') {
            list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
        } else if (sortBy === 'name') {
            list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        }

        return list;
    }, [campList, searchQuery, selectedHoliday, selectedAgeFilter, sortBy]);

    const holidayLabel = selectedHoliday === 'easter'
        ? 'Easter'
        : selectedHoliday === 'christmas'
            ? 'Christmas'
            : selectedHoliday === 'oct'
                ? 'Oct half term'
                : 'Holiday';

    const dynamicHeading = `${filteredCamps.length} ${holidayLabel} camp${filteredCamps.length === 1 ? '' : 's'} near you`;
    const dynamicSub = searchQuery.trim()
        ? `Near ${searchQuery.trim().toUpperCase()} · Nearest first`
        : 'Nearest first';

    const visibleCamps = filteredCamps.slice(0, visibleCount);
    const remainingCount = Math.max(0, filteredCamps.length - visibleCamps.length);

    // Determine state variant
    const is19d = !campError && (paramState === '19d' || (campList.length === 0 && !loadingCamps));

    return (
        <div className="bg-[#F6F8FC] min-h-screen">
            {/* FULL-WIDTH HERO BANNER + FLOATING SEARCH BAR */}
            <CampHeroBanner
                postcode={searchQuery}
                onPostcodeChange={(val) => setSearchQuery(val)}
                onUseMyLocation={handleUseMyLocation}
                locating={locating}
                selectedHoliday={selectedHoliday}
                onSelectHoliday={(id) => {
                    setSelectedHoliday(id);
                    setVisibleCount(4);
                }}
                onSearch={() => campsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            />

            <Container className="py-6 sm:py-8 space-y-5 sm:space-y-6">

            {/* API ERROR STATE */}
            {campError ? (
                <div className="bg-white rounded-2xl sm:rounded-3xl border border-red-200 shadow-xs px-6 py-8 text-center space-y-3">
                    <h3 className="text-[18px] font-bold text-[#042C89]">Unable to load holiday camps</h3>
                    <p className="text-[13px] text-red-600 font-medium">{campError}</p>
                    <button
                        type="button"
                        onClick={loadCamps}
                        className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#042C89] hover:bg-[#032066] text-white text-[13px] font-bold transition-colors cursor-pointer"
                    >
                        Try Again
                    </button>
                </div>
            ) : is19d ? (
                <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#D5DBF0] shadow-xs px-5 sm:px-8 py-10 text-center space-y-3">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#00A6E3]">
                        HOLIDAY CAMPS
                    </span>
                    <h2 className="text-[22px] sm:text-[28px] font-bold text-[#042C89] leading-tight">
                        No holiday camps are currently open for booking.
                    </h2>
                    <p className="text-[13px] sm:text-[14px] text-[#797A88] max-w-md mx-auto">
                        Check back soon or tap below to be notified when the next holiday camp dates open.
                    </p>
                    <div className="pt-2">
                        <button
                            type="button"
                            onClick={handleNotify}
                            className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-[#042C89] hover:bg-[#032066] text-white text-[14px] font-bold transition-colors cursor-pointer shadow-xs"
                        >
                            <Bell size={15} className="shrink-0" />
                            <span>Notify me</span>
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    {/* CAMPS LISTING */}
                    <div ref={campsRef} className="space-y-4 sm:space-y-5 scroll-mt-6">
                        <div className="flex items-center sm:items-end justify-between gap-3 sm:gap-4">
                            <div>
                                <h3 className="text-[18px] sm:text-[22px] font-bold text-[#042C89] leading-tight">
                                    {dynamicHeading}
                                </h3>
                                <p className="text-[12px] sm:text-[14px] text-[#797A88] font-normal mt-0.5">
                                    {dynamicSub}
                                </p>
                            </div>

                            {/* List / Map toggle */}
                            <div className="inline-flex items-center p-0.5 sm:p-1 rounded-full bg-white border border-[#D5DBF0] shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setListTab('list')}
                                    className={`inline-flex lg:min-h-[44px] items-center gap-1 sm:gap-1.5 px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-[12px] sm:text-[14px] min-h-[34px]  font-bold transition-colors cursor-pointer ${
                                        listTab === 'list' ? 'bg-[#042C89] text-white shadow-xs' : 'text-[#042C89] hover:bg-[#F6F8FC]'
                                    }`}
                                >
                                    <List size={14} strokeWidth={3} />
                                    <span>List</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setListTab('map')}
                                    className={`inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-[12px] sm:text-[14px] min-h-[34px] sm:min-h-[42px] font-bold transition-colors cursor-pointer ${
                                        listTab === 'map' ? 'bg-[#042C89] text-white shadow-xs' : 'text-[#042C89] hover:bg-[#F6F8FC]'
                                    }`}
                                >
                                    <MapIcon size={14} strokeWidth={2.5} />
                                    <span>Map</span>
                                </button>
                            </div>
                        </div>

                        {loadingCamps ? (
                            <div className="py-16 px-4 bg-white rounded-3xl border border-[#D5DBF0]">
                                <Loader className="min-h-[160px]" size="w-10 h-10" />
                            </div>
                        ) : campError ? (
                            <div className="py-12 px-6 rounded-3xl bg-white border border-[#D5DBF0] text-center space-y-3">
                                <p className="text-[15px] font-bold text-[#E5484D]">{campError}</p>
                                <button
                                    type="button"
                                    onClick={loadCamps}
                                    className="px-6 py-2.5 rounded-full bg-[#042C89] text-white text-[14px] font-bold hover:bg-[#032066] transition-colors cursor-pointer"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : filteredCamps.length === 0 ? (
                            <div className="py-12 px-6 rounded-3xl bg-white border border-[#D5DBF0] text-center space-y-3">
                                <p className="text-[16px] font-bold text-[#042C89]">No camps matched your search criteria</p>
                                <p className="text-[13px] text-[#797A88]">Try adjusting your postcode or holiday filter.</p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setSelectedHoliday('all');
                                        setSelectedAgeFilter('all');
                                    }}
                                    className="px-5 py-2 rounded-full bg-[#042C89] text-white text-xs font-bold cursor-pointer"
                                >
                                    Reset Filters
                                </button>
                            </div>
                        ) : listTab === 'list' ? (
                            <>
                                <div className="space-y-4 sm:space-y-5">
                                    {visibleCamps.map((camp) => (
                                        <CampCard
                                            key={camp.id}
                                            camp={camp}
                                            onBook={(selectedGroup) => handleStartBooking(camp, selectedGroup)}
                                            onWaitlist={(group) => handleWaitlistNavigation({ camp, group })}
                                            onOpenPrices={handleOpenModal('prices')}
                                            onOpenCampInfo={handleOpenModal('info')}
                                            onOpenTermDates={handleOpenModal('info')}
                                            onOpenDirections={handleOpenModal('directions')}
                                            onOpenParking={handleOpenModal('parking')}
                                        />
                                    ))}
                                </div>

                                {remainingCount > 0 && (
                                    <div className="flex justify-center pt-3">
                                        <button
                                            type="button"
                                            onClick={() => setVisibleCount((c) => c + 4)}
                                            className="px-8 py-3 rounded-full bg-white border border-[#C9D3F0] hover:border-[#042C89] text-[#042C89] text-[13px] font-bold shadow-xs transition-colors cursor-pointer"
                                        >
                                            Show {remainingCount} more camp{remainingCount === 1 ? '' : 's'}
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:min-h-[580px]">
                                {/* Left Column: Compact Camp Cards */}
                                <div className="lg:col-span-2 space-y-3.5 lg:overflow-y-auto lg:max-h-[640px] lg:pr-1.5 order-2 lg:order-1 no-scrollbar">
                                    {filteredCamps.map((camp) => (
                                        <CampCardCompact
                                            key={camp.id}
                                            camp={camp}
                                            isSelected={String(selectedCampId) === String(camp.id) || String(selectedCampId) === String(camp.venueId)}
                                            onSelect={() => setSelectedCampId(camp.id)}
                                            onBook={(selectedGroup) => handleStartBooking(camp, selectedGroup)}
                                            onWaitlist={(group) => handleWaitlistNavigation({ camp, group })}
                                            onOpenPrices={handleOpenModal('prices')}
                                            onOpenCampInfo={handleOpenModal('info')}
                                            onOpenDirections={handleOpenModal('directions')}
                                            onOpenParking={handleOpenModal('parking')}
                                        />
                                    ))}
                                </div>

                                {/* Right Column: Interactive VenueMap */}
                                <div className="lg:col-span-3 h-[300px] sm:h-[380px] lg:h-full min-h-[300px] sm:min-h-[380px] lg:min-h-[600px] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#D5DBF0] shadow-xs order-1 lg:order-2 relative lg:sticky lg:top-6">
                                    <VenueMap
                                        venues={filteredCamps}
                                        selectedId={selectedCampId}
                                        onSelect={(v) => setSelectedCampId(v.id || v.venueId)}
                                        className="h-full w-full"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </>
            )}
            </Container>

            {/* Dynamic Modals for Holiday Camps */}
            <CampPricesModal
                isOpen={modalType === 'prices'}
                onClose={handleCloseModal}
                camp={activeCampVenue}
                onBook={(selectedCampObj) => {
                    handleCloseModal();
                    handleStartBooking(selectedCampObj);
                }}
            />
            <CampInfoModal
                isOpen={modalType === 'terms' || modalType === 'info'}
                onClose={handleCloseModal}
                camp={activeCampVenue}
                onBook={(selectedCampObj) => {
                    handleCloseModal();
                    handleStartBooking(selectedCampObj);
                }}
            />
            <DirectionsModal
                isOpen={modalType === 'directions'}
                onClose={handleCloseModal}
                venue={activeCampVenue}
                userPostcode={student?.postcode || profile?.postcode || "NA"}
                isHoliday={true}
            />
            <ParkingModal
                isOpen={modalType === 'parking'}
                onClose={handleCloseModal}
                venue={activeCampVenue}
            />
        </div>
    );
};

export default FindACampListing;
