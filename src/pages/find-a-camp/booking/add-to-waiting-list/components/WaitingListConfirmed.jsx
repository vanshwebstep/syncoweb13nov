import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PartyPopper, MapPin, User, Mail, Sparkles, ArrowRight } from 'lucide-react';

export const WaitingListConfirmed = ({
    selectedVenue,
    activeStudents = [],
    onReturn
}) => {
    const navigate = useNavigate();

    const activeNames = activeStudents.map((s) => s.studentFirstName).filter(Boolean).join(' and ') || 'Your child';

    return (
        <div className="bg-white rounded-[24px] p-8 md:p-12 border border-[#e2e8f0] shadow-sm max-w-[620px] mx-auto text-center animate-fadeIn">
            <div className="w-[64px] h-[64px] rounded-full bg-emerald-50 text-[#21b573] flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-sm">
                <PartyPopper size={30} />
            </div>

            <h2 className="text-[24px] sm:text-[26px] font-extrabold text-gray-900 leading-tight mb-2">
                Added to Waiting List!
            </h2>
            <p className="text-gray-500 text-[14px] sm:text-[15px] mb-6 max-w-[440px] mx-auto leading-relaxed">
                Awesome! {activeNames} ha{activeStudents.length > 1 ? 've' : 's'} been successfully added to the Holiday Camp waiting list.
            </p>

            <div className="border border-[#e2e8f0] rounded-[20px] overflow-hidden text-left mb-6 shadow-2xs">
                <div className="bg-[#1e3a6e] text-white px-5 py-3.5 font-bold text-[14px] flex items-center gap-2">
                    <MapPin size={15} className="text-[#FFDE14]" />
                    <span>{selectedVenue?.label || 'Holiday Venue'}</span>
                </div>
                <div className="p-5 divide-y divide-gray-100 bg-[#fcfdfd]">
                    {activeStudents.map((s, i) => (
                        <div key={s._tmpId ?? i} className="flex items-start gap-3 py-3 first:pt-1 last:pb-1">
                            <User size={15} className="text-[#3b7df6] mt-0.5 shrink-0" />
                            <div>
                                <div className="text-[14px] font-bold text-gray-800">
                                    {s.studentFirstName} {s.studentLastName}
                                </div>
                                <div className="text-[12px] text-gray-500 font-medium">
                                    {s.selectedClassData?.className || s.time || "Camp Group"}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-blue-50/50 rounded-xl p-4 text-[13px] text-gray-600 mb-8 flex items-start gap-2.5 text-left border border-blue-100">
                <Mail size={16} className="text-[#3b7df6] shrink-0 mt-0.5" />
                <span>
                    We have logged your waiting list preferences. As soon as a space opens, you will receive an instant text and email with priority access.
                </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                    type="button"
                    onClick={onReturn || (() => navigate('/find-a-camp'))}
                    className="w-full sm:w-auto font-bold text-[14px] rounded-full px-8 py-3.5 text-white bg-[#042C89] hover:bg-[#032066] transition shadow-xs cursor-pointer inline-flex items-center justify-center gap-2"
                >
                    <span>Back to Find a Camp</span>
                    <ArrowRight size={14} />
                </button>
            </div>
        </div>
    );
};

export default WaitingListConfirmed;
