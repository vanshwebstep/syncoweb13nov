import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, Users, Clock, Star, Droplet, MapPin, SquareParking, ArrowRight } from 'lucide-react';

function formatDateRangeString(startDateStr, endDateStr) {
    if (!startDateStr || !endDateStr) return '';
    try {
        const dStart = new Date(startDateStr);
        const dEnd = new Date(endDateStr);
        if (Number.isNaN(dStart.getTime()) || Number.isNaN(dEnd.getTime())) return '';
        const startDay = dStart.toLocaleString('en-GB', { weekday: 'short' });
        const endDay = dEnd.toLocaleString('en-GB', { weekday: 'short' });
        const startMonth = dStart.toLocaleString('en-GB', { month: 'short' });
        const endMonth = dEnd.toLocaleString('en-GB', { month: 'short' });
        if (startMonth === endMonth) {
            return `${startDay} ${dStart.getDate()} – ${endDay} ${dEnd.getDate()} ${startMonth}`;
        }
        return `${startDay} ${dStart.getDate()} ${startMonth} – ${endDay} ${dEnd.getDate()} ${endMonth}`;
    } catch (_) {
        return '';
    }
}

function formatSessionDate(dateStr) {
    if (!dateStr) return '';
    try {
        const d = new Date(dateStr);
        if (Number.isNaN(d.getTime())) return '';
        return d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    } catch (_) {
        return '';
    }
}

function parseDateIds(raw) {
    if (Array.isArray(raw)) return raw.map(Number);
    if (typeof raw === 'string') {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed.map(Number);
        } catch (_) {}
    }
    return [];
}

function formatHoursPerDay(classes) {
    if (!Array.isArray(classes) || classes.length === 0) return '4 hours a day';
    const first = classes[0];
    if (first.startTime && first.endTime) {
        return `${first.startTime} – ${first.endTime}`;
    }
    if (first.time) {
        return `${first.time}`;
    }
    return '4 hours a day';
}

function extractAgeRangeLabel(classes) {
    if (!Array.isArray(classes) || classes.length === 0) return '4–12 Years';
    const nums = [];
    classes.forEach((c) => {
        const text = `${c.className || ''} ${c.label || ''} ${c.age || ''}`;
        const match = text.match(/(\d+)\s*[–-]\s*(\d+)/);
        if (match) {
            nums.push(Number(match[1]), Number(match[2]));
        }
    });
    if (nums.length >= 2) {
        const min = Math.min(...nums);
        const max = Math.max(...nums);
        return `${min}–${max} Years`;
    }
    return '4–12 Years';
}

const CampInfoModal = ({
    isOpen,
    onClose,
    camp,
    onBook,
}) => {
    const [selectedDateIdx, setSelectedDateIdx] = useState(0);

    useEffect(() => {
        if (!isOpen) return undefined;
        const onKey = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = prev;
        };
    }, [isOpen, onClose]);

    useEffect(() => {
        setSelectedDateIdx(0);
    }, [camp?.id, camp?.venueId]);

    const venueObj = camp?.venue || {};

    const allClasses = useMemo(() => {
        if (!camp) return [];
        if (Array.isArray(camp.venueClasses) && camp.venueClasses.length > 0) return camp.venueClasses;
        if (Array.isArray(camp.classes) && camp.classes.length > 0) return camp.classes;
        if (Array.isArray(camp.groups) && camp.groups.length > 0) return camp.groups;
        return [];
    }, [camp]);

    const campDatesList = useMemo(() => {
        if (!camp) return [];
        const rawDates =
            (Array.isArray(camp.holidayCampDates) && camp.holidayCampDates.length > 0 && camp.holidayCampDates) ||
            (Array.isArray(venueObj.holidayCampDates) && venueObj.holidayCampDates.length > 0 && venueObj.holidayCampDates) ||
            (Array.isArray(camp.terms) ? camp.terms : []);

        const campsList =
            (Array.isArray(camp.holidayCamps) && camp.holidayCamps.length > 0 && camp.holidayCamps) ||
            (Array.isArray(venueObj.holidayCamps) ? venueObj.holidayCamps : []);

        return rawDates.map((d, idx) => {
            const rangeStr = formatDateRangeString(d.startDate, d.endDate);
            const parentCampObj = campsList.find((c) => Number(c.id) === Number(d.holidayCampId)) || campsList[0] || {};
            const title = d.name || parentCampObj.name || camp.category || 'Holiday Camp';

            let count = d.totalDays || (Array.isArray(d.sessionsMap) ? d.sessionsMap.length : 0);
            if (!count && d.startDate && d.endDate) {
                try {
                    const start = new Date(d.startDate);
                    const end = new Date(d.endDate);
                    let running = 0;
                    const cur = new Date(start);
                    while (cur <= end) {
                        const dow = cur.getDay();
                        if (dow !== 0 && dow !== 6) running++;
                        cur.setDate(cur.getDate() + 1);
                    }
                    count = running || 4;
                } catch (_) {
                    count = 4;
                }
            }

            return {
                id: d.id || idx,
                title,
                startDate: d.startDate,
                endDate: d.endDate,
                dateRange: rangeStr || (camp.days && camp.dates ? `${camp.days} ${camp.dates}` : 'Dates TBA'),
                totalDays: count || 4,
                sessionsMap: Array.isArray(d.sessionsMap) ? d.sessionsMap : [],
                raw: d,
            };
        });
    }, [camp, venueObj.holidayCampDates, venueObj.holidayCamps]);

    const activeCampDate = campDatesList[selectedDateIdx] || campDatesList[0] || {
        id: null,
        title: camp?.category || 'Holiday Camp',
        dateRange: camp?.days && camp?.dates ? `${camp.days} ${camp.dates} ${camp.month || ''}`.trim() : '-',
        totalDays: camp?.totalDays || 4,
        sessionsMap: [],
    };

    // Filter classes for the selected date tab if holidayCampDateIds is present
    const classesForDate = useMemo(() => {
        if (!activeCampDate?.id || allClasses.length === 0) return allClasses;
        const filtered = allClasses.filter((cls) => {
            const ids = parseDateIds(cls.holidayCampDateIds);
            return ids.length === 0 || ids.includes(Number(activeCampDate.id));
        });
        return filtered.length > 0 ? filtered : allClasses;
    }, [allClasses, activeCampDate?.id]);

    if (!isOpen || !camp) return null;

    const venueName = venueObj.name || camp.venueName || camp.name || '-';
    const venueArea = venueObj.area || camp.area || '';
    const venueAddress = venueObj.address
        ? (venueObj.postal_code && !venueObj.address.toLowerCase().includes(venueObj.postal_code.toLowerCase())
            ? `${venueObj.address}, ${venueObj.postal_code}`
            : venueObj.address)
        : (camp.address || '');
    const facilityText = venueObj.facility || camp.facility || 'Sports Hall';
    const howToEnter = venueObj.howToEnterFacility || camp.howToEnterFacility || '';
    const parkingNote = venueObj.parkingNote || camp.parkingNote || '';

    const totalDays = activeCampDate.totalDays || 4;
    const durationDaysText = `${totalDays} days of camp`;
    const hoursPerDayText = formatHoursPerDay(classesForDate);
    const ageGroupText = extractAgeRangeLabel(classesForDate);

    const sessionsMap = activeCampDate.sessionsMap || [];

    return createPortal(
        <div
            onClick={onClose}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-fadeIn"
        >
            <div
                className="relative w-full max-w-2xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Navy Header */}
                <div className="bg-[#042C89] text-white p-5 sm:p-6 relative shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute top-4 right-4 sm:top-5 sm:right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                        aria-label="Close modal"
                    >
                        <X size={18} />
                    </button>

                    <span className="text-[10px] sm:text-[11px] font-bold uppercase text-[#FFDE14] tracking-wider block mb-1">
                        CAMP INFORMATION {venueArea ? `· ${venueArea.toUpperCase()}` : ''}
                    </span>
                    <h3 className="text-[20px] sm:text-[24px] font-bold text-white leading-tight pr-8">
                        {activeCampDate.title}
                    </h3>
                    <p className="text-[13px] sm:text-[14px] text-[#C9D3F0] mt-1 font-normal">
                        {venueName} · {activeCampDate.dateRange}
                    </p>

                    {/* Date switch tabs if multiple dates available */}
                    {campDatesList.length > 1 && (
                        <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1 no-scrollbar">
                            {campDatesList.map((d, idx) => (
                                <button
                                    key={d.id}
                                    type="button"
                                    onClick={() => setSelectedDateIdx(idx)}
                                    className={`px-3 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap transition cursor-pointer ${
                                        selectedDateIdx === idx
                                            ? 'bg-[#FFDE14] text-[#042C89]'
                                            : 'bg-white/10 text-white hover:bg-white/20'
                                    }`}
                                >
                                    {d.dateRange}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Modal Body: Scrollable */}
                <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-[#1F2733]">
                    {/* Quick Info Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-[#F6F8FC] p-3 rounded-xl">
                            <Clock className="w-4 h-4 text-[#00A6E3] mb-1.5" />
                            <span className="text-[11px] text-[#797A88] block font-medium">Duration</span>
                            <span className="text-[13px] font-bold text-[#042C89]">{durationDaysText}</span>
                        </div>
                        <div className="bg-[#F6F8FC] p-3 rounded-xl">
                            <Users className="w-4 h-4 text-[#00D084] mb-1.5" />
                            <span className="text-[11px] text-[#797A88] block font-medium">Daily Hours</span>
                            <span className="text-[13px] font-bold text-[#042C89]">{hoursPerDayText}</span>
                        </div>
                        <div className="bg-[#F6F8FC] p-3 rounded-xl">
                            <Star className="w-4 h-4 text-[#FFDE14] mb-1.5 fill-[#FFDE14]" />
                            <span className="text-[11px] text-[#797A88] block font-medium">Age Group</span>
                            <span className="text-[13px] font-bold text-[#042C89]">{ageGroupText}</span>
                        </div>
                        <div className="bg-[#F6F8FC] p-3 rounded-xl">
                            <Droplet className="w-4 h-4 text-[#00A6E3] mb-1.5" />
                            <span className="text-[11px] text-[#797A88] block font-medium">Facility</span>
                            <span className="text-[13px] font-bold text-[#042C89] truncate block" title={facilityText}>
                                {facilityText}
                            </span>
                        </div>
                    </div>

                    {/* Available Classes / Sessions for this date */}
                    {classesForDate.length > 0 && (
                        <div>
                            <h4 className="text-[15px] sm:text-[16px] font-bold text-[#042C89] mb-3">
                                Sessions &amp; Age Groups
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {classesForDate.map((cls, idx) => {
                                    const name = cls.className || cls.label || `Session ${idx + 1}`;
                                    const time = cls.startTime && cls.endTime
                                        ? `${cls.startTime} – ${cls.endTime}`
                                        : (cls.time || '');
                                    const isFull = cls.status === 'full' || cls.isFull || cls.capacity === 0;
                                    const capText = isFull
                                        ? 'Full'
                                        : (cls.capacity != null ? `${cls.capacity} spaces` : 'Spaces available');

                                    return (
                                        <div
                                            key={cls.id || cls.classId || idx}
                                            className="p-3 rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] flex items-center justify-between gap-2"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-[13px] font-bold text-[#042C89] truncate">{name}</p>
                                                {time && <p className="text-[11px] text-[#797A88] mt-0.5">{time}</p>}
                                            </div>
                                            <span
                                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                                    isFull
                                                        ? 'bg-[#FEECEC] text-[#E53E3E]'
                                                        : 'bg-[#E6FAF2] text-[#08784A]'
                                                }`}
                                            >
                                                {capText}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Dynamic Camp Dates Schedule from sessionsMap */}
                    {sessionsMap.length > 0 && (
                        <div>
                            <h4 className="text-[15px] sm:text-[16px] font-bold text-[#042C89] mb-3">
                                Camp Schedule
                            </h4>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                {sessionsMap.map((s, idx) => (
                                    <div
                                        key={`${s.sessionDate}-${idx}`}
                                        className="p-3 rounded-xl border border-[#E2E8F0] bg-white flex items-center gap-2.5"
                                    >
                                        <div className="w-7 h-7 rounded-full bg-[#042C89] text-white flex items-center justify-center text-xs font-bold shrink-0">
                                            {idx + 1}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[12px] font-bold text-[#042C89] truncate">
                                                Day {idx + 1}
                                            </p>
                                            <p className="text-[11px] text-[#797A88] truncate">
                                                {formatSessionDate(s.sessionDate) || s.sessionDate}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Venue Arrival & Parking Info from API */}
                    {(venueAddress || howToEnter || parkingNote) && (
                        <div className="bg-[#F6F8FC] p-4 rounded-2xl border border-[#E2E8F0] space-y-2.5">
                            <h5 className="text-[13px] font-bold text-[#042C89]">Venue &amp; Arrival Details</h5>
                            {venueAddress && (
                                <div className="flex items-start gap-2 text-[12px] text-[#34353B]">
                                    <MapPin size={14} className="text-[#00A6E3] shrink-0 mt-0.5" />
                                    <span>{venueAddress}</span>
                                </div>
                            )}
                            {howToEnter && (
                                <p className="text-[12px] text-[#34353B] leading-relaxed">
                                    <span className="font-bold text-[#042C89]">How to enter: </span>
                                    {howToEnter}
                                </p>
                            )}
                            {parkingNote && (
                                <div className="flex items-start gap-2 text-[12px] text-[#34353B]">
                                    <SquareParking size={14} className="text-[#00A6E3] shrink-0 mt-0.5" />
                                    <span>{parkingNote}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="p-4 sm:p-5 bg-white border-t border-[#E8ECF5] flex items-center justify-between gap-3 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-full border border-[#D5DBF0] text-[#042C89] text-[13px] font-bold hover:bg-gray-50 transition cursor-pointer"
                    >
                        Close
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            onClose();
                            onBook?.(camp);
                        }}
                        className="px-6 py-2.5 rounded-full bg-[#042C89] hover:bg-[#032066] text-white text-[13px] font-bold inline-flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                    >
                        <span>Book This Camp</span>
                        <ArrowRight size={14} />
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default CampInfoModal;
