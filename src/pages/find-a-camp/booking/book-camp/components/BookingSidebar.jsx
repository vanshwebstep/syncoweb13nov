import React from 'react';
import { Sun, Clock } from 'lucide-react';

const BookingSidebar = ({
    bookingStep = 1,
    selectedChild = '',
    childrenList = [],
    uniformChoice = 'new',
    uniformSize = 'S',
    uniformPrice = 0.0,
    uniformProduct = null,
    totalToday = 79.0,
    selectedCamp,
    campDetails,
}) => {
    const campName = campDetails?.venueName || campDetails?.name || selectedCamp?.name || '-';
    console.log('campDetails',selectedCamp)
    const areaName = campDetails?.area || campDetails?.area || selectedCamp?.area || '-';
    const campDates = campDetails?.dates || selectedCamp?.dates || '-';
    const campDays = campDetails?.days || selectedCamp?.days || '-';
    const campTime = campDetails?.time || selectedCamp?.time || '-';

    const firstChild = childrenList?.[0];
    const childDisplayName = firstChild?.firstName
        ? `${firstChild.firstName} ${firstChild.lastName || ''}`.trim() + (firstChild.age != null ? ` · age ${firstChild.age}` : '')
        : (typeof selectedChild === 'string' ? selectedChild : (selectedChild?.name || selectedChild?.firstName || ''));

    const groupDisplay = firstChild?.ageGroup
        ? firstChild.ageGroup
        : (selectedCamp?.selectedGroup ? `${selectedCamp.selectedGroup.age} · ${selectedCamp.selectedGroup.label}` : '');

    return (
        <div className="space-y-4">
            {/* Top Camp Pill */}
            <div className="inline-flex min-h-[42px] w-full items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#C9D3F0] text-[13px] font-bold text-[#042C89] shadow-xs">
                <Sun size={15} strokeWidth={4} className="text-[#042C89]" />
                <span className="">{selectedCamp?.category || "Holiday camp"} · {areaName} · {campDates}</span>
            </div>

            {/* YOUR CAMP Card */}
            <div className="bg-white rounded-3xl border border-[#C9D3F0] overflow-hidden shadow-xs">
                {/* Header */}
                <div className="bg-[#042C89] text-white p-5">
                    <span className="text-[11px] font-bold uppercase text-[#FFDE14] block">
                        YOUR CAMP
                    </span>
                    <h4 className="text-[18px] font-bold text-white leading-snug mt-4">
                        {areaName} · {campDays}
                    </h4>
                    <div className="flex items-center gap-1.5 text-[12px] text-[#C9D3F0] font-normal mt-1">
                        <Clock size={12} strokeWidth={3} />
                        <span>{campTime} · {selectedCamp?.totalDays || 4} days · {selectedCamp?.category || "Holiday Camp"}</span>
                    </div>
                </div>

                {/* Body */}
                <div className="p-5 space-y-4 text-[13px]">
                    <div className="flex justify-between items-center">
                        <span className="text-[#797A88] font-medium">Child</span>
                        <span className={`font-bold ${bookingStep > 2 && childDisplayName ? 'text-[#042C89]' : 'text-[#797A88]'}`}>
                            {bookingStep > 2 && childDisplayName ? childDisplayName : 'Next step'}
                        </span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-[#797A88] font-medium">Group</span>
                        <span className={`font-bold ${bookingStep > 2 && groupDisplay ? 'text-[#042C89]' : 'text-[#797A88]'}`}>
                            {bookingStep > 2 && groupDisplay ? groupDisplay : 'Next step'}
                        </span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-[#797A88] font-medium">Uniform</span>
                        <span className={`font-bold ${bookingStep >= 4 ? 'text-[#042C89]' : 'text-[#797A88]'}`}>
                            {bookingStep >= 4
                                ? uniformChoice === 'new'
                                    ? `Uniform · size ${uniformSize || 'S'}`
                                    : 'Has own kit'
                                : 'Later step'}
                        </span>
                    </div>
                </div>
            </div>

            {/* WhatsApp Link */}
            <div className='pt-3'>
                <a
                    href="https://wa.me/447700900123"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-[14px] font-bold text-[#042C89] hover:underline cursor-pointer pt-2"
                >
                    <img src="https://webstepdev.com/demo/syncoWebsiteImages/waitinglist/chat.png" className="w-3 " alt="" />
                    <span>Questions? WhatsApp us</span>
                </a>
            </div>
        </div>
    );
};

export default BookingSidebar;
