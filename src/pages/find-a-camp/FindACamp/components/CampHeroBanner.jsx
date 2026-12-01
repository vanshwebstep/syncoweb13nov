import React from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { Container } from '../../../../components/common/Container';

const HOLIDAY_OPTIONS = [
    { id: 'oct', label: 'Oct half term' },
    { id: 'christmas', label: 'Christmas' },
    { id: 'easter', label: 'Easter' },
];

const CampHeroBanner = ({
    postcode = '',
    onPostcodeChange,
    onUseMyLocation,
    locating = false,
    selectedHoliday = 'oct',
    onSelectHoliday,
    onSearch,
}) => (
    <div className="relative">
        {/* Full-Width Blue Hero */}
        <div className="relative overflow-hidden bg-[#042C89] text-white min-h-[260px] sm:min-h-[340px] pb-16 sm:pb-20">
            {/* Banner layer image */}
            <img
                src="/Samba-connect-images/holiday-banner-layer.png"
                alt=""
                aria-hidden="true"
                draggable={false}
                className="absolute top-0  right-0 h-full w-[55%] sm:w-[44%] object-fill pointer-events-none z-0"
            />

            {/* Player Image on top of the banner layer */}
            <div className="absolute  top-0 z-[9] sm:top-0 right-0 sm:right-0 -right-2 bottom-10 sm:bottom-0 w-[50%] sm:w-[45%] overflow-hidden pointer-events-none z-10">
                <img
                    src="/Samba-connect-images/holiday-camp.png"
                    alt="Kids playing football"
                    className="  w-full sm:w-auto hidden md:block max-w-full object-contain object-bottom-right"
                />
                <img
                    src="/Samba-connect-images/image-football.png"
                    alt="Kids playing football"
                    className="  w-full sm:w-auto md:hidden block  max-w-full object-contain object-bottom-right"
                />
            </div>

            <Container className="relative z-10 pt-8 sm:pt-12 pb-4">
                <div className="max-w-[62%] sm:max-w-2xl">
                    {/* Eyebrow */}
                    <span className="block text-[10px] sm:text-[13px] font-bold uppercase text-[#FFDE14] ">
                        HOLIDAY CAMPS · AGES 4–12
                    </span>

                    {/* Heading */}
                    <h1 className="text-[24px] sm:text-[38px] xl:text-[46px] recline font-bold text-white mt-1.5 leading-tight">
                        Skills
                    </h1>
                    <div className="text-[28px] sm:text-[50px] xl:text-[58px] font-gasoek text-[#FFDE14] leading-none mt-0.5  whitespace-nowrap">
                        <span>Accelerator</span>
                        <span className="relative font-gasoek block w-fit">
                            camps.
                            <img
                                src="/Samba-connect-images/Swoosh.png"
                                alt=""
                                className="absolute left-0 -bottom-1.5 sm:-bottom-2 w-full h-auto pointer-events-none"
                            />
                        </span>
                    </div>

                    <p className="text-[12px] sm:text-[15px] lg:text-[18px] text-white font-bold mt-4 sm:mt-5  leading-relaxed">
                        4 days of football, skills and medals during the school holidays.
                    </p>
                </div>
            </Container>
        </div>

        {/* Overlapping Floating Search Card */}
        <Container className="relative z-20 -mt-12 sm:-mt-14">
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    onSearch?.();
                }}
                className="bg-white rounded-2xl sm:rounded-3xl border border-[#DCE5F3] shadow-[0_8px_30px_rgba(4,44,137,0.08)] p-4 sm:p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4"
            >
                {/* Postcode */}
                <div className="w-full lg:w-[500px]">
                    <label className="block text-[13px] sm:text-[14px] font-bold text-[#042C89] mb-1.5">
                        Postcode
                    </label>
                    <div className="flex items-center rounded-[16px] border border-[#C9D3F0] min-h-[48px] sm:min-h-[54px] bg-white px-3.5 py-2 sm:py-2.5 focus-within:border-[#042C89]">
                        <input
                            type="text"
                            value={postcode}
                            onChange={(e) => onPostcodeChange?.(e.target.value)}
                            placeholder="SW19 1AB"
                            className="w-full text-[13px] sm:text-[14px] lg:text-[16px] font-normal text-[#282829] placeholder:text-[#94A3B8] focus:outline-none bg-transparent"
                        />
                        <button
                            type="button"
                            onClick={onUseMyLocation}
                            disabled={locating}
                            className="inline-flex items-center gap-1 text-[11px] sm:text-[12px] font-bold text-[#00A6E3] hover:text-[#042C89] whitespace-nowrap ml-2 cursor-pointer shrink-0 disabled:opacity-60"
                        >
                            <MapPin size={13} className="shrink-0" />
                            <span>{locating ? 'Locating...' : 'Use my location'}</span>
                        </button>
                    </div>
                </div>

                {/* Which holiday? */}
                <div className="w-full lg:w-auto">
                    <label className="block text-[13px] sm:text-[14px] font-bold text-[#042C89] mb-1.5">
                        Which holiday?
                    </label>
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2">
                        {HOLIDAY_OPTIONS.map((opt) => {
                            const active = selectedHoliday === opt.id;
                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => onSelectHoliday?.(opt.id)}
                                    className={`px-3.5 sm:px-4 py-2 sm:py-2.5 min-h-[40px] sm:min-h-[54px] rounded-full text-[11px] sm:text-[13px] font-bold border-[1.2px] transition-all cursor-pointer whitespace-nowrap ${active
                                        ? 'bg-[#042C89] text-white border-[#042C89]'
                                        : 'bg-white text-[#282829] border-[#C9D3F0] hover:border-[#042C89]'
                                        }`}
                                >
                                    {opt.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Search camps CTA */}
                <div className="w-full lg:w-auto lg:pb-0.5">
                    <button
                        type="submit"
                        className="w-full lg:w-auto lg:min-w-[260px] min-h-[48px] sm:min-h-[54px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#0DD180] hover:bg-[#0bbd73] text-[#042C89] text-[14px] lg:text-[16px] font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                    >
                        <span>Search camps</span>
                        <ArrowRight size={15} strokeWidth={3} />
                    </button>
                </div>
            </form>
        </Container>
    </div>
);

export default CampHeroBanner;
