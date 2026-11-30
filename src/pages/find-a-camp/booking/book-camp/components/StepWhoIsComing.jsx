import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

const YELLOW_SPLASH = 'https://webstepdev.com/demo/syncoWebsiteImages/find-a-class/yellow.png';

function calcAgeFromDob(dd, mm, yyyy) {
    if (!dd || !mm || !yyyy || String(yyyy).length !== 4) return null;
    const d = Number(dd);
    const m = Number(mm);
    const y = Number(yyyy);
    if (y < 1900) return null;
    const dt = new Date(y, m - 1, d);
    if (
        Number.isNaN(dt.getTime()) ||
        dt.getFullYear() !== y ||
        dt.getMonth() !== m - 1 ||
        dt.getDate() !== d ||
        dt > new Date()
    ) {
        return null;
    }
    const now = new Date();
    let age = now.getFullYear() - dt.getFullYear();
    const md = now.getMonth() - dt.getMonth();
    if (md < 0 || (md === 0 && now.getDate() < dt.getDate())) age--;
    return age;
}

function getAgeGroupInfo(age, camp) {
    if (age == null || age < 3 || age > 16) return null;
    const groups = Array.isArray(camp?.groups) ? camp.groups : [];
    if (age <= 7) {
        const g = groups.find((x) => (x.age || '').includes('4')) || groups[0];
        return {
            range: '4–7s',
            label: g?.label || 'Mini Samba',
            time: g?.time || camp?.time || '10:00am – 2:00pm',
            classId: g?.classId || g?.id || 1,
        };
    }
    const g = groups.find((x) => (x.age || '').includes('8') || (x.age || '').includes('12')) || groups[1] || groups[0];
    return {
        range: '8–12s',
        label: g?.label || 'Samba Stars',
        time: g?.time || camp?.time || '10:00am – 2:00pm',
        classId: g?.classId || g?.id || 2,
    };
}

const StepWhoIsComing = ({
    childrenList = [],
    setChildrenList,
    selectedCamp,
    onContinue,
    onBack,
}) => {
    const [activeIdx, setActiveIdx] = useState(0);
    const [errors, setErrors] = useState({});

    const currentChild = childrenList[activeIdx] || {
        firstName: '',
        lastName: '',
        dd: '',
        mm: '',
        yyyy: '',
        gender: '',
        hasMedical: false,
        medicalInformation: '',
    };

    const updateChild = (patch) => {
        setChildrenList((prev) => {
            const next = [...prev];
            const updated = { ...currentChild, ...patch };
            const age = calcAgeFromDob(updated.dd, updated.mm, updated.yyyy);
            const grp = getAgeGroupInfo(age, selectedCamp);
            updated.age = age;
            updated.ageGroup = grp ? `${grp.range} · ${grp.label}` : '';
            updated.classScheduleId = grp?.classId || updated.classScheduleId || 1;
            if (updated.dd && updated.mm && String(updated.yyyy).length === 4 && age !== null) {
                updated.dateOfBirth = `${updated.yyyy}-${String(updated.mm).padStart(2, '0')}-${String(updated.dd).padStart(2, '0')}`;
            }
            next[activeIdx] = updated;
            return next;
        });
        setErrors((prev) => {
            const copy = { ...prev };
            Object.keys(patch).forEach((k) => {
                delete copy[`${activeIdx}_${k}`];
            });
            return copy;
        });
    };

    const validateAndContinue = () => {
        const newErrors = {};
        let firstInvalidIdx = -1;

        childrenList.forEach((child, idx) => {
            if (!child.firstName?.trim()) {
                newErrors[`${idx}_firstName`] = 'First name is required';
                if (firstInvalidIdx === -1) firstInvalidIdx = idx;
            }
            if (!child.lastName?.trim()) {
                newErrors[`${idx}_lastName`] = 'Last name is required';
                if (firstInvalidIdx === -1) firstInvalidIdx = idx;
            }
            const age = calcAgeFromDob(child.dd, child.mm, child.yyyy);
            if (age === null || age < 3 || age > 16) {
                newErrors[`${idx}_dob`] = 'Please enter a valid date of birth (ages 3–16)';
                if (firstInvalidIdx === -1) firstInvalidIdx = idx;
            }
            if (!child.gender) {
                newErrors[`${idx}_gender`] = 'Please select Boy or Girl';
                if (firstInvalidIdx === -1) firstInvalidIdx = idx;
            }
            if (child.hasMedical && !child.medicalInformation?.trim()) {
                newErrors[`${idx}_medicalInformation`] = 'Please describe any medical or additional needs';
                if (firstInvalidIdx === -1) firstInvalidIdx = idx;
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            if (firstInvalidIdx !== -1 && firstInvalidIdx !== activeIdx) {
                setActiveIdx(firstInvalidIdx);
            }
            return;
        }

        onContinue?.();
    };

    const computedAge = calcAgeFromDob(currentChild.dd, currentChild.mm, currentChild.yyyy);
    const groupInfo = getAgeGroupInfo(computedAge, selectedCamp);
    const childDisplay = currentChild.firstName?.trim() || 'Your child';
    const possessive = childDisplay.endsWith('s') ? `${childDisplay}'` : `${childDisplay}'s`;

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Heading */}
            <div>
                <h1 className="text-[28px] sm:text-[38px] font-bold recline text-[#042C89] leading-[1.08]">
                    Tell us about <br />
                    <span className="relative text-[40px] sm:text-[46px] gasoek font-normal inline-block text-[#0DD180] mt-1">
                        {childrenList.length > 1 ? `child ${activeIdx + 1}.` : 'your child.'}
                        <img
                            src={YELLOW_SPLASH}
                            alt=""
                            className="absolute -bottom-1.5 left-0 w-full h-2.5 object-fill pointer-events-none"
                        />
                    </span>
                </h1>
            </div>

            {/* Child Tabs if multiple children */}
            {childrenList.length > 1 && (
                <div className="flex flex-wrap gap-2">
                    {childrenList.map((c, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveIdx(idx)}
                            className={`px-4 py-2 rounded-full text-[13px] font-bold border transition-all cursor-pointer ${
                                activeIdx === idx
                                    ? 'bg-[#042C89] text-white border-[#042C89]'
                                    : 'bg-white text-[#042C89] border-[#C9D3F0] hover:bg-[#F4F7FC]'
                            }`}
                        >
                            {c.firstName?.trim() || `Child ${idx + 1}`}
                        </button>
                    ))}
                </div>
            )}

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div>
                    <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">
                        First name
                    </label>
                    <input
                        type="text"
                        value={currentChild.firstName || ''}
                        onChange={(e) => updateChild({ firstName: e.target.value })}
                        placeholder="Leo"
                        className={`w-full px-4 py-3 min-h-[44px] md:min-h-[54px] rounded-2xl border text-[16px] font-normal text-[#282829] bg-white focus:outline-none ${
                            errors[`${activeIdx}_firstName`] ? 'border-red-400' : 'border-[#C9D3F0]'
                        }`}
                    />
                    {errors[`${activeIdx}_firstName`] && (
                        <p className="text-[11px] font-semibold text-red-600 mt-1">{errors[`${activeIdx}_firstName`]}</p>
                    )}
                </div>
                <div>
                    <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">
                        Last name
                    </label>
                    <input
                        type="text"
                        value={currentChild.lastName || ''}
                        onChange={(e) => updateChild({ lastName: e.target.value })}
                        placeholder="Smith"
                        className={`w-full px-4 py-3 min-h-[44px] md:min-h-[54px] rounded-2xl border text-[16px] font-normal text-[#282829] bg-white focus:outline-none ${
                            errors[`${activeIdx}_lastName`] ? 'border-red-400' : 'border-[#C9D3F0]'
                        }`}
                    />
                    {errors[`${activeIdx}_lastName`] && (
                        <p className="text-[11px] font-semibold text-red-600 mt-1">{errors[`${activeIdx}_lastName`]}</p>
                    )}
                </div>
            </div>

            {/* Date of Birth + Dynamic Group Pill */}
            <div>
                <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">
                    Date of birth
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center shrink-0">
                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={2}
                            placeholder="DD"
                            value={currentChild.dd || ''}
                            onChange={(e) => updateChild({ dd: e.target.value.replace(/\D/g, '').slice(0, 2) })}
                            className={`w-full sm:w-[100px] min-h-[44px] md:min-h-[54px] text-center py-3 rounded-2xl border text-[16px] font-normal text-[#282829] bg-white focus:outline-none ${
                                errors[`${activeIdx}_dob`] ? 'border-red-400' : 'border-[#C9D3F0]'
                            }`}
                        />
                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={2}
                            placeholder="MM"
                            value={currentChild.mm || ''}
                            onChange={(e) => updateChild({ mm: e.target.value.replace(/\D/g, '').slice(0, 2) })}
                            className={`w-full sm:w-[100px] min-h-[44px] md:min-h-[54px] text-center py-3 rounded-2xl border text-[16px] font-normal text-[#282829] bg-white focus:outline-none ${
                                errors[`${activeIdx}_dob`] ? 'border-red-400' : 'border-[#C9D3F0]'
                            }`}
                        />
                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            placeholder="YYYY"
                            value={currentChild.yyyy || ''}
                            onChange={(e) => updateChild({ yyyy: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                            className={`w-full sm:w-26 min-h-[44px] md:min-h-[54px] text-center py-3 rounded-2xl border text-[16px] font-normal text-[#282829] bg-white focus:outline-none ${
                                errors[`${activeIdx}_dob`] ? 'border-red-400' : 'border-[#C9D3F0]'
                            }`}
                        />
                    </div>

                    {groupInfo && (
                        <div className="flex-1 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0]">
                            <span className="w-5 h-5 rounded-full bg-[#0DD180] text-white flex items-center justify-center shrink-0">
                                <Check size={12} strokeWidth={3} />
                            </span>
                            <div className="text-[13px] leading-snug">
                                <p className="font-bold text-[#065F46]">
                                    {childDisplay} is {computedAge}, so {currentChild.gender === 'female' ? "she's" : currentChild.gender === 'male' ? "he's" : "they're"} in the {groupInfo.range} group
                                </p>
                                <p className="text-[#047857] font-medium">
                                    {groupInfo.label} · {groupInfo.time}
                                </p>
                            </div>
                        </div>
                    )}
                    {!groupInfo && currentChild.dd && currentChild.mm && String(currentChild.yyyy || '').length === 4 && (
                        <div className="flex-1 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#FFF4E0] border border-[#FDE68A]">
                            <div className="text-[13px] leading-snug text-[#78350F] font-semibold">
                                Please enter a valid date of birth (ages 3–16).
                            </div>
                        </div>
                    )}
                </div>
                {errors[`${activeIdx}_dob`] && (
                    <p className="text-[11px] font-normal text-red-600 mt-1">{errors[`${activeIdx}_dob`]}</p>
                )}
            </div>

            {/* Gender & Medical Needs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Gender */}
                <div>
                    <label className="block text-[14px] font-bold text-[#042C89] mb-1 sm:mb-0.5">
                        {childDisplay} is a...
                    </label>
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-2">
                        {[
                            { val: 'male', label: 'Boy' },
                            { val: 'female', label: 'Girl' },
                        ].map((g) => {
                            const selected = currentChild.gender === g.val;
                            return (
                                <button
                                    key={g.val}
                                    type="button"
                                    onClick={() => updateChild({ gender: g.val })}
                                    className={`relative py-2.5 rounded-2xl min-h-[46px] md:min-h-[54px] border-2 text-[14px] font-bold cursor-pointer transition-colors ${
                                        selected
                                            ? 'border-[#042C89] bg-[#EBF7FD] text-[#042C89]'
                                            : 'border-[#C9D3F0] bg-white text-[#282829] sm:text-[#042C89]'
                                    }`}
                                >
                                    {selected && (
                                        <span className="sm:hidden absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#042C89] text-white flex items-center justify-center">
                                            <Check size={10} strokeWidth={3} />
                                        </span>
                                    )}
                                    {g.label}
                                </button>
                            );
                        })}
                    </div>
                    {errors[`${activeIdx}_gender`] && (
                        <p className="text-[11px] font-semibold text-red-600 mt-1">{errors[`${activeIdx}_gender`]}</p>
                    )}
                </div>

                {/* Medical Needs */}
                <div>
                    <label className="block text-[14px] font-bold text-[#042C89] mb-1 sm:mb-0.5">
                        Any medical or additional needs?
                    </label>
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-2">
                        {[
                            { val: false, label: 'No' },
                            { val: true, label: 'Yes' },
                        ].map((m) => {
                            const selected = Boolean(currentChild.hasMedical) === m.val;
                            return (
                                <button
                                    key={String(m.val)}
                                    type="button"
                                    onClick={() => updateChild({
                                        hasMedical: m.val,
                                        medicalInformation: m.val ? (currentChild.medicalInformation || '') : 'no'
                                    })}
                                    className={`relative py-2.5 rounded-2xl border-2 min-h-[46px] md:min-h-[54px] text-[14px] font-bold cursor-pointer transition-colors ${
                                        selected
                                            ? 'border-[#042C89] bg-[#EBF7FD] text-[#042C89]'
                                            : 'border-[#C9D3F0] bg-white text-[#282829] sm:text-[#042C89]'
                                    }`}
                                >
                                    {selected && (
                                        <span className="sm:hidden absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#042C89] text-white flex items-center justify-center">
                                            <Check size={10} strokeWidth={3} />
                                        </span>
                                    )}
                                    {m.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Medical Details Input */}
            {currentChild.hasMedical && (
                <div>
                    <div className={`rounded-2xl border bg-white px-4 py-3 ${
                        errors[`${activeIdx}_medicalInformation`] ? 'border-red-400' : 'border-[#C9D3F0]'
                    }`}>
                        <textarea
                            rows={2}
                            value={currentChild.medicalInformation === 'no' ? '' : (currentChild.medicalInformation || '')}
                            onChange={(e) => updateChild({ medicalInformation: e.target.value })}
                            placeholder="Please describe any medical or additional needs..."
                            className="w-full text-[14px] text-[#282829] bg-transparent focus:outline-none resize-none"
                        />
                        <p className="text-[11px] text-[#797A88] mt-1">
                            Only shared with {possessive} camp coaches.
                        </p>
                    </div>
                    {errors[`${activeIdx}_medicalInformation`] && (
                        <p className="text-[11px] font-semibold text-red-600 mt-1">{errors[`${activeIdx}_medicalInformation`]}</p>
                    )}
                </div>
            )}

            {/* Footer Navigation */}
            <div className="flex items-center justify-between pt-4 border-t border-[#E2E8F0]">
                <button
                    type="button"
                    onClick={onBack}
                    className="hidden sm:inline-flex items-center gap-2 text-[14px] font-bold text-[#042C89] hover:underline cursor-pointer"
                >
                    <ArrowLeft size={15} strokeWidth={2.5} />
                    <span>Back</span>
                </button>
                <button
                    type="button"
                    onClick={validateAndContinue}
                    className="w-full sm:w-auto min-h-[48px] sm:min-h-[54px] inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-[#042C89] hover:bg-[#032066] text-white text-[15px] sm:text-[14px] font-bold shadow-xs transition-colors cursor-pointer"
                >
                    <span>Continue</span>
                    <ArrowRight size={15} strokeWidth={2.5} />
                </button>
            </div>
        </div>
    );
};

export default StepWhoIsComing;
