import React from 'react';
import { ArrowLeft, ArrowRight, Check, Info } from 'lucide-react';

const YELLOW_SPLASH = 'https://webstepdev.com/demo/syncoWebsiteImages/find-a-class/yellow.png';

const COUNTS = [
    { value: 1, label: 'child', display: '1' },
    { value: 2, label: 'children', display: '2' },
    { value: 3, label: 'children', display: '3' },
    { value: 4, label: 'children', display: '4+' },
];

const StepChildrenCount = ({
    childrenCount = 1,
    onSelectCount,
    onContinue,
    onBack,
}) => {
    const selectedOption = childrenCount >= 4 ? 4 : childrenCount;

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Heading */}
            <div>
                <h1 className="text-[28px] sm:text-[38px] font-bold recline text-[#042C89] leading-[1.08]">
                    Who&apos;s coming <br />
                    <span className="relative text-[40px] sm:text-[46px] gasoek font-normal inline-block text-[#0DD180] mt-1">
                        to camp?
                        <img
                            src={YELLOW_SPLASH}
                            alt=""
                            className="absolute -bottom-1.5 left-0 w-full h-2.5 object-fill pointer-events-none"
                        />
                    </span>
                </h1>
                <p className="text-[#797A88] text-[14px] sm:text-[16px] font-bold mt-3">
                    How many children would you like to book?
                </p>
            </div>

            {/* Count Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {COUNTS.map((item) => {
                    const isSelected = selectedOption === item.value;
                    return (
                        <button
                            key={item.value}
                            type="button"
                            onClick={() => onSelectCount?.(item.value)}
                            className={`relative flex flex-col items-center justify-center py-4 sm:py-6 min-h-[112px] sm:min-h-[150px] px-3 rounded-2xl sm:rounded-3xl border-2 transition-all cursor-pointer ${
                                isSelected
                                    ? 'border-[#042C89] bg-[#EBF7FD] shadow-xs'
                                    : 'border-[#E2E8F0] bg-white hover:border-[#C9D3F0]'
                            }`}
                        >
                            {isSelected && (
                                <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#042C89] text-white flex items-center justify-center">
                                    <Check size={12} strokeWidth={3} />
                                </span>
                            )}
                            <span className={`text-[30px] sm:text-[44px] ${isSelected ? 'text-[#042C89]' : 'text-[#282829]'} font-bold leading-none`}>
                                {item.display}
                            </span>
                            <span className="text-[12px] font-normal text-[#797A88] mt-1.5">
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Extra count stepper if 4+ selected */}
            {childrenCount >= 4 && (
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#EEF1F8] ">
                    <span className="text-[13px] font-bold text-[#042C89]">Number of children</span>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => onSelectCount?.(Math.max(4, childrenCount - 1))}
                            className="w-8 h-8 rounded-full border border-[#C9D3F0] text-[#042C89] font-bold flex items-center justify-center hover:bg-[#F4F7FC] cursor-pointer"
                        >
                            -
                        </button>
                        <span className="text-[15px] font-extrabold text-[#042C89] w-6 text-center">{childrenCount}</span>
                        <button
                            type="button"
                            onClick={() => onSelectCount?.(Math.min(10, childrenCount + 1))}
                            className="w-8 h-8 rounded-full border border-[#C9D3F0] text-[#042C89] font-bold flex items-center justify-center hover:bg-[#F4F7FC] cursor-pointer"
                        >
                            +
                        </button>
                    </div>
                </div>
            )}

            {/* Sibling Discount Info Box */}
            <div className="flex items-center gap-3 px-4 py-4 rounded-2xl bg-[#EEF1F8] ">
                <div className="w-[26px] h-[26px] rounded-full bg-[#34353B] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Info size={12} strokeWidth={2.5} />
                </div>
                <div>
                    <p className="text-[13px] font-bold text-[#34353B]">Siblings get 10% off.</p>
                    <p className="text-[13px] text-[#34353B]">Each child goes into their own age group.</p>
                </div>
            </div>

            {/* Footer Navigation */}
            <div className="flex items-center justify-between pt-4 border-t border-[#E2E8F0]">
                <button
                    type="button"
                    onClick={onBack}
                    className="hidden sm:inline-flex items-center gap-2 text-[15px] font-bold text-[#042C89] hover:underline cursor-pointer"
                >
                    <ArrowLeft size={15} strokeWidth={3} />
                    <span>Back</span>
                </button>
                <button
                    type="button"
                    onClick={onContinue}
                    className="w-full sm:w-auto min-h-[48px] sm:min-h-[54px] inline-flex justify-center sm:min-w-[230px] items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#042C89] hover:bg-[#032066] text-white text-[15px] sm:text-[17px] font-bold transition-colors cursor-pointer"
                >
                    <span>Continue</span>
                    <ArrowRight size={15} strokeWidth={3} />
                </button>
            </div>
        </div>
    );
};

export default StepChildrenCount;
