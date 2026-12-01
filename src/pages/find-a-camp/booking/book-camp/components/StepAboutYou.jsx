import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff } from 'lucide-react';

const YELLOW_SPLASH = 'https://webstepdev.com/demo/syncoWebsiteImages/find-a-class/yellow.png';

const RELATIONS = ['Mum', 'Dad', 'Guardian', 'Other'];
const HEARD_OPTIONS = [
    'Google',
    'Facebook',
    'Instagram',
    'Friend',
    'Flyer',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const StepAboutYou = ({
    parentData = {},
    setParentData,
    childName = 'your child',
    isSubmitting = false,
    onContinue,
    onBack,
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});

    const updateField = (field, value) => {
        setParentData((prev) => ({
            ...prev,
            [field]: value,
            ...(field === 'email' ? { loginEmail: value } : {}),
        }));
        if (errors[field]) {
            setErrors((prev) => {
                const copy = { ...prev };
                delete copy[field];
                return copy;
            });
        }
    };

    const handleSubmit = (e) => {
        e?.preventDefault();
        const newErrors = {};

        if (!parentData.firstName?.trim()) {
            newErrors.firstName = 'First name is required';
        }
        if (!parentData.lastName?.trim()) {
            newErrors.lastName = 'Last name is required';
        }
        if (!parentData.email?.trim() || !EMAIL_RE.test(parentData.email.trim())) {
            newErrors.email = 'Please enter a valid email address';
        }
        const digits = String(parentData.phone || '').replace(/\D/g, '');
        if (!digits || digits.length < 9) {
            newErrors.phone = 'Please enter a valid UK mobile number';
        }
        if (!parentData.relation) {
            newErrors.relation = 'Please select your relationship to the child';
        }
        if (!parentData.password || parentData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        onContinue?.();
    };

    const possessive = childName.endsWith('s') ? `${childName}'` : `${childName}'s`;
    const isEmailValid = EMAIL_RE.test((parentData.loginEmail || parentData.email || '').trim());

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-6 animate-fadeIn">
            {/* Heading */}
            <div>
                <h1 className="text-[28px] sm:text-[38px] font-bold recline text-[#042C89] leading-[1.05]">
                    Now, a little <br />
                    <span className="relative text-[40px] sm:text-[46px] gasoek font-normal inline-block text-[#0DD180] mt-1">
                        about you.
                        <img
                            src={YELLOW_SPLASH}
                            alt=""
                            className="absolute -bottom-1.5 left-0 w-full h-2.5 object-fill pointer-events-none"
                        />
                    </span>
                </h1>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div>
                    <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">
                        First name
                    </label>
                    <input
                        type="text"
                        value={parentData.firstName || ''}
                        onChange={(e) => updateField('firstName', e.target.value)}
                        placeholder="Sarah"
                        className={`w-full px-4 py-3 min-h-[44px] md:min-h-[54px] rounded-2xl border text-[16px] font-normal text-black bg-white focus:outline-none ${
                            errors.firstName ? 'border-red-400' : 'border-[#C9D3F0]'
                        }`}
                    />
                    {errors.firstName && (
                        <p className="text-[11px] font-normal text-red-600 mt-1">{errors.firstName}</p>
                    )}
                </div>
                <div>
                    <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">
                        Last name
                    </label>
                    <input
                        type="text"
                        value={parentData.lastName || ''}
                        onChange={(e) => updateField('lastName', e.target.value)}
                        placeholder="Smith"
                        className={`w-full px-4 py-3 min-h-[44px] md:min-h-[54px] rounded-2xl border text-[16px] font-normal text-black bg-white focus:outline-none ${
                            errors.lastName ? 'border-red-400' : 'border-[#C9D3F0]'
                        }`}
                    />
                    {errors.lastName && (
                        <p className="text-[11px] font-normal text-red-600 mt-1">{errors.lastName}</p>
                    )}
                </div>
            </div>

            {/* Email & Mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">
                        Email
                    </label>
                    <input
                        type="email"
                        value={parentData.email || ''}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="sarah@email.com"
                        className={`w-full px-4 py-3 min-h-[44px] md:min-h-[54px] rounded-2xl border-[1.5px] text-[16px] font-normal text-black bg-white focus:outline-none ${
                            errors.email ? 'border-red-400' : 'border-[#C9D3F0]'
                        }`}
                    />
                    {errors.email && (
                        <p className="text-[11px] font-normal text-red-600 mt-1">{errors.email}</p>
                    )}
                </div>
                <div>
                    <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">
                        Mobile number
                    </label>
                    <div className={`flex items-center min-h-[44px] md:min-h-[54px] rounded-2xl border bg-white overflow-hidden focus-within:border-[#042C89] ${
                        errors.phone ? 'border-red-400' : 'border-[#C9D3F0]'
                    }`}>
                        <span className="px-3.5 py-3 flex items-center justify-center text-[14px] font-bold text-[#042C89] border-r border-[#E2E8F0]">
                            +44
                        </span>
                        <input
                            type="tel"
                            value={parentData.phone || ''}
                            onChange={(e) => updateField('phone', e.target.value.replace(/[^\d\s]/g, ''))}
                            placeholder="07700 900123"
                            className="w-full px-3.5 py-3 text-[14px] font-normal text-black focus:outline-none"
                        />
                    </div>
                    {errors.phone && (
                        <p className="text-[11px] font-normal text-red-600 mt-1">{errors.phone}</p>
                    )}
                </div>
            </div>

            {/* Relationship */}
            <div>
                <label className="block text-[14px] font-bold text-[#042C89] mb-2">
                    You are {possessive}...
                </label>
                <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                    {RELATIONS.map((rel) => {
                        const selected = parentData.relation === rel;
                        return (
                            <button
                                key={rel}
                                type="button"
                                onClick={() => updateField('relation', rel)}
                                className={`py-2.5 px-1.5 sm:px-3 min-h-[44px] md:min-h-[54px] rounded-2xl border-2 text-[12px] sm:text-[14px] font-bold transition-all cursor-pointer ${
                                    selected
                                        ? 'border-[#042C89] bg-[#EBF7FD] text-[#042C89]'
                                        : 'border-[#C9D3F0] bg-white text-[#282829] hover:border-[#94A3B8]'
                                }`}
                            >
                                {rel}
                            </button>
                        );
                    })}
                </div>
                {errors.relation && (
                    <p className="text-[11px] font-semibold text-red-600 mt-1">{errors.relation}</p>
                )}
            </div>

            {/* How did you hear about us */}
            <div>
                <label className="block text-[14px] font-bold text-[#042C89] mb-2">
                    How did you hear about us?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {HEARD_OPTIONS.map((opt) => {
                        const selected = parentData.howDidYouHear === opt;
                        return (
                            <button
                                key={opt}
                                type="button"
                                onClick={() => updateField('howDidYouHear', opt)}
                                className={`py-2.5 px-3 min-h-[44px] md:min-h-[54px] rounded-2xl border-2 text-[13px] sm:text-[14px] font-bold transition-all cursor-pointer ${
                                    selected
                                        ? 'border-[#042C89] bg-[#EBF7FD] text-[#042C89]'
                                        : 'border-[#C9D3F0] bg-white text-[#282829] hover:border-[#94A3B8]'
                                }`}
                            >
                                {opt}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Samba Connect Login Card */}
            <div className="p-4 sm:p-6 rounded-3xl bg-[#fff] border border-[#042C89]/10 space-y-3.5 sm:space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                    <div className="flex items-center gap-1.5 font-extrabold text-[#042C89] text-[15px]">
                        <img src="/Samba-connect-images/samba-connect-logo-navy.png" className="w-[125px] sm:w-[140px]" alt="" />
                    </div>
                    <div className="sm:pl-3">
                        <p className="text-[15px] sm:text-[17px] font-bold text-[#042C89]">Create your Samba Connect login</p>
                        <p className="text-[12px] sm:text-[13px] text-[#797A88]">Manage camps, bookings and payments.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 sm:border-t sm:border-[#E4E9F4] sm:pt-3 gap-3 sm:gap-4">
                    <div>
                        <label className="hidden sm:block text-[14px] font-bold text-[#042C89] mb-1">
                            Login email
                        </label>
                        <div className="relative">
                            <input
                                type="email"
                                value={parentData.loginEmail ?? parentData.email ?? ''}
                                onChange={(e) => updateField('loginEmail', e.target.value)}
                                placeholder="sarah@email.com"
                                className="w-full px-3.5 min-h-[46px] md:min-h-[54px] py-2.5 pr-9 rounded-2xl border bg-[#F6F8FC] border-[#C9D3F0] text-[13px] font-semibold text-black focus:outline-none"
                            />
                            {isEmailValid && (
                                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#0DD180] text-white flex items-center justify-center">
                                    <Check size={12} strokeWidth={3} />
                                </span>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="hidden sm:block text-[14px] font-bold text-[#042C89] mb-1">
                            Create a password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={parentData.password || ''}
                                onChange={(e) => updateField('password', e.target.value)}
                                placeholder="••••••••"
                                className={`w-full min-h-[46px] md:min-h-[54px] px-3.5 py-2.5 pr-10 rounded-2xl border bg-white text-[13px] font-semibold text-black focus:outline-none ${
                                    errors.password ? 'border-red-400' : 'border-[#042C89]'
                                }`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((s) => !s)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#797A88] hover:text-[#042C89] cursor-pointer"
                            >
                                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                            </button>
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-1.5">
                            <p className={`text-[11px] sm:text-[12px] ${errors.password ? 'text-red-600 font-semibold' : 'text-[#797A88]'}`}>
                                {errors.password || 'At least 8 characters'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <p className="hidden sm:block text-[12px] font-bold text-[#067A4B]">
                Next, you&apos;ll go straight into Samba Connect to finish.
            </p>

            {/* Footer Navigation */}
            <div className="flex items-center justify-between pt-4 sm:pt-5 border-t border-[#E2E8F0]">
                <button
                    type="button"
                    onClick={onBack}
                    className="hidden sm:inline-flex items-center gap-2 text-[15px] font-bold text-[#042C89] hover:underline cursor-pointer"
                >
                    <ArrowLeft size={15} strokeWidth={3} />
                    <span>Back</span>
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto sm:min-w-[320px] min-h-[48px] sm:min-h-[54px] text-center justify-center inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#042C89] hover:bg-[#032066] disabled:opacity-60 disabled:cursor-not-allowed text-white text-[15px] sm:text-[17px] font-bold shadow-xs transition-colors cursor-pointer"
                >
                    <span>{isSubmitting ? 'Creating login...' : 'Create login & continue'}</span>
                    <ArrowRight size={15} strokeWidth={3} />
                </button>
            </div>
        </form>
    );
};

export default StepAboutYou;
