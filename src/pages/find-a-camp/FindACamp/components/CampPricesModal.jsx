import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Check, Sun, Sparkles, ArrowRight, ShieldCheck, Users, Calendar, X } from 'lucide-react';

const Tick = () => (
    <span className="w-4 h-4 rounded-full bg-[#00D084] flex items-center justify-center shrink-0 mt-0.5">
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
    const details = plan.holidayCampPackage || plan.HolidayCampPackage || plan.membershipPackageDetails;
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

export function CampPricesModal({ isOpen, onClose, camp, onBook }) {
    const [children, setChildren] = useState(1);
    const [selectedPlanId, setSelectedPlanId] = useState(null);

    // Reset children count and selection when opening or switching camp
    useEffect(() => {
        if (isOpen) {
            setChildren(1);
        }
    }, [isOpen, camp?.id, camp?.venueId]);

    // Active Camp Titles & Venues
    const venueName = camp?.venueName || camp?.name || camp?.raw?.venueName || 'Camp Venue';
    const activeCamp = camp?.holidayCamps?.[0] || camp?.raw?.holidayCamps?.[0];
    const campTitle = camp?.category || activeCamp?.name || camp?.name || 'Holiday Camp';

    // Camp Dates text
    const campDatesText = useMemo(() => {
        if (!camp) return '';
        const campDateObj = camp?.holidayCampDates?.[0] || camp?.raw?.holidayCampDates?.[0];
        if (campDateObj?.startDate && campDateObj?.endDate) {
            try {
                const dStart = new Date(campDateObj.startDate);
                const dEnd = new Date(campDateObj.endDate);
                const sMonth = dStart.toLocaleString('en-US', { month: 'short' });
                const startDay = dStart.toLocaleString('en-US', { weekday: 'short' });
                const endDay = dEnd.toLocaleString('en-US', { weekday: 'short' });
                return `${startDay} ${dStart.getDate()} – ${endDay} ${dEnd.getDate()} ${sMonth}`;
            } catch (_) {}
        }
        if (camp.days && camp.dates && camp.dates !== '-') {
            return camp.month && camp.month !== '-'
                ? `${camp.days} ${camp.dates} ${camp.month}`
                : `${camp.days} ${camp.dates}`;
        }
        return camp.totalDays ? `${camp.totalDays} Days of Camp` : 'Holiday Camp';
    }, [camp]);

    const totalDays = camp?.totalDays || camp?.holidayCampDates?.[0]?.totalDays || 4;

    // Extract all Holiday Camp payment plans
    const allPaymentPlans = useMemo(() => {
        return (
            camp?.paymentGroups?.[0]?.holidayPaymentPlans ||
            camp?.holidayPaymentPlans ||
            camp?.raw?.paymentGroups?.[0]?.holidayPaymentPlans ||
            []
        );
    }, [camp]);

    // Dynamic plans matching selected child count
    const plansForStudentCount = useMemo(() => {
        const basePrice = Number(camp?.price) || 35;

        if (!allPaymentPlans || allPaymentPlans.length === 0) {
            let priceForCount = basePrice;
            let title = 'Holiday Camp Daily Pass';
            if (children === 2) {
                priceForCount = Math.round(basePrice * 2 * 0.9);
                title = '2 Children (10% Sibling Discount)';
            } else if (children >= 3) {
                priceForCount = Math.round(basePrice * 3 * 0.85);
                title = '3+ Children (15% Multi-Child Discount)';
            }

            return [
                {
                    id: 'fallback-plan-1',
                    students: children,
                    price: priceForCount,
                    title,
                    features: [
                        'Full day of professional coaching',
                        'Skills accelerator challenges',
                        'Road to Rio progress map',
                        'Tournament and medals',
                    ],
                },
            ];
        }

        const exactPlans = allPaymentPlans.filter((p) => Number(p.students) === Number(children));
        if (exactPlans.length > 0) {
            return exactPlans.map((p) => ({
                id: p.id,
                students: Number(p.students),
                price: Number(p.price),
                title: p.title || (Number(p.students) > 1 ? `${p.students} Children Pass` : 'Standard Camp Pass'),
                features: parsePackageFeatures(p),
                raw: p,
            }));
        }

        return allPaymentPlans.map((p) => ({
            id: p.id,
            students: Number(p.students),
            price: Number(p.price),
            title: p.title || `${p.students} Children Pass`,
            features: parsePackageFeatures(p),
            raw: p,
        }));
    }, [allPaymentPlans, children, camp?.price]);

    useEffect(() => {
        if (plansForStudentCount.length > 0) {
            setSelectedPlanId(plansForStudentCount[0].id);
        }
    }, [plansForStudentCount]);

    if (!isOpen || !camp) return null;

    return createPortal(
        <div
            onClick={onClose}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-fadeIn"
        >
            <div
                className="relative w-full max-w-xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="bg-[#042C89] text-white p-5 sm:p-6 relative shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute top-4 right-4 sm:top-5 sm:right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                        aria-label="Close modal"
                    >
                        <X size={18} />
                    </button>

                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#FFDE14] tracking-wider uppercase mb-1">
                        <Sparkles size={14} />
                        <span>CAMP PRICING & PLANS</span>
                    </div>

                    <h3 className="text-[20px] sm:text-[24px] font-bold text-white leading-tight">
                        {campTitle}
                    </h3>
                    <p className="text-[13px] sm:text-[14px] text-[#C9D3F0] mt-1 font-normal">
                        {venueName} · {campDatesText}
                    </p>
                </div>

                {/* Body */}
                <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-[#1F2733]">
                    {/* Children Count Selector */}
                    <div>
                        <label className="text-[13px] font-bold text-[#042C89] block mb-2">
                            How many children are coming?
                        </label>
                        <div className="grid grid-cols-3 gap-2.5">
                            {[1, 2, 3].map((num) => (
                                <button
                                    key={num}
                                    type="button"
                                    onClick={() => setChildren(num)}
                                    className={`py-2.5 px-3 rounded-xl border text-[13px] sm:text-[14px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                                        children === num
                                            ? 'bg-[#042C89] text-white border-[#042C89] shadow-xs'
                                            : 'bg-white text-[#042C89] border-[#D5DBF0] hover:bg-gray-50'
                                    }`}
                                >
                                    <Users size={14} />
                                    <span>{num === 1 ? '1 Child' : num === 2 ? '2 Children' : '3+ Children'}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Sibling / Multi-Child discount note */}
                    {children > 1 && (
                        <div className="bg-[#E6FAF2] text-[#08784A] px-3.5 py-2.5 rounded-xl text-[12px] font-bold flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#00D084]" />
                            <span>Sibling discount applied automatically for {children} children!</span>
                        </div>
                    )}

                    {/* Plans Cards */}
                    <div className="space-y-3">
                        {plansForStudentCount.map((plan) => {
                            const isSelected = selectedPlanId === plan.id;
                            return (
                                <div
                                    key={plan.id}
                                    onClick={() => setSelectedPlanId(plan.id)}
                                    className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                                        isSelected
                                            ? 'border-2 border-[#042C89] bg-[#F6F9FD] ring-2 ring-[#042C89]/10'
                                            : 'border-[#D5DBF0] bg-white hover:border-[#042C89]/40'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <h4 className="text-[16px] font-bold text-[#042C89]">{plan.title}</h4>
                                            <p className="text-[12px] text-[#797A88] mt-0.5">
                                                For {plan.students} {plan.students === 1 ? 'child' : 'children'} · {totalDays} days
                                            </p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <span className="text-[22px] sm:text-[26px] font-bold text-[#042C89] leading-none">
                                                £{plan.price}
                                            </span>
                                            <span className="text-[11px] text-[#797A88] block font-medium">total today</span>
                                        </div>
                                    </div>

                                    {plan.features.length > 0 && (
                                        <div className="mt-3.5 pt-3 border-t border-[#E8ECF5] space-y-1.5">
                                            {plan.features.map((feat, fIdx) => (
                                                <div key={fIdx} className="flex items-center gap-2 text-[12px] text-[#34353B]">
                                                    <Tick />
                                                    <span>{feat}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Footer */}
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
                            const chosenPlan = plansForStudentCount.find((p) => p.id === selectedPlanId);
                            onBook?.({
                                ...camp,
                                price: chosenPlan ? chosenPlan.price : camp.price,
                                selectedPaymentPlan: chosenPlan,
                            });
                        }}
                        className="px-6 py-2.5 rounded-full bg-[#042C89] hover:bg-[#032066] text-white text-[13px] font-bold inline-flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                    >
                        <span>Book Now</span>
                        <ArrowRight size={14} />
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

export default CampPricesModal;
