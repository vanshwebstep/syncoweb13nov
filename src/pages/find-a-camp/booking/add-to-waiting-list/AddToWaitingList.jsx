import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Clock, Eye, EyeOff, Info, Loader2, Plus, Trash2 } from 'lucide-react';
import { BookingHeader } from '../../../BookingFlow/components/BookingHeader';
import { Container } from '../../../../components/common/Container';
import { SambaLoginModal } from '../../../FindAClass/components/Book a Membership/SambaLoginModal';
import WaitingListConfirmed from './components/WaitingListConfirmed';
import { registerWithDraft, fetchHolidayCampById, fetchHolidayCamps } from '../../../../services/venueService';
import { showSuccess, showError } from '../../../../utils/swalHelper';
import './styles/add-to-waiting-list.css';

const YELLOW_SPLASH = 'https://webstepdev.com/demo/syncoWebsiteImages/find-a-class/yellow.png';

const RELATIONS = [
    { label: 'Mum', apiVal: 'Mother' },
    { label: 'Dad', apiVal: 'Father' },
    { label: 'Guardian', apiVal: 'Guardian' },
    { label: 'Other', apiVal: 'Other' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const createEmptyChild = () => ({
    firstName: '',
    lastName: '',
    dd: '',
    mm: '',
    yyyy: '',
    gender: 'male',
    hasMedical: false,
    medicalInformation: 'no',
});

function calcAgeFromDob(dd, mm, yyyy) {
    if (!dd || !mm || !yyyy || String(yyyy).length !== 4) return null;
    const d = Number(dd);
    const m = Number(mm);
    const y = Number(yyyy);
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

export const AddToWaitingList = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [step, setStep] = useState(1); // 1: W1 Who's joining, 2: W2 About you + login
    const [camp, setCamp] = useState(() => location.state?.camp || location.state?.selectedCamp || null);
    const [childrenList, setChildrenList] = useState([createEmptyChild()]);
    const [parentData, setParentData] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('parentData') || '{}');
            return {
                firstName: saved.firstName || '',
                lastName: saved.lastName || '',
                email: saved.email || '',
                loginEmail: saved.email || '',
                phone: saved.phone || saved.phoneNumber || '',
                relation: 'Mum',
                howDidYouHear: 'Website',
                password: '',
            };
        } catch (_) {
            return {
                firstName: '',
                lastName: '',
                email: '',
                loginEmail: '',
                phone: '',
                relation: 'Mum',
                howDidYouHear: 'Website',
                password: '',
            };
        }
    });

    const [showPassword, setShowPassword] = useState(false);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(localStorage.getItem('parentToken') || localStorage.getItem('token')));
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [confirmed, setConfirmed] = useState(false);

    // Load camp from query param or first camp if accessed directly
    useEffect(() => {
        if (camp) return;
        const campIdParam = searchParams.get('campId') || location.state?.campId;
        if (campIdParam) {
            fetchHolidayCampById(campIdParam)
                .then((data) => {
                    if (data) setCamp(data);
                })
                .catch(() => {});
        } else {
            fetchHolidayCamps()
                .then((res) => {
                    const list = Array.isArray(res) ? res : (res?.data || res?.camps || res?.venues || []);
                    if (list.length > 0) setCamp(list[0]);
                })
                .catch(() => {});
        }
    }, [camp, searchParams, location.state?.campId]);

    const venueName = camp?.venueName || camp?.name || '-';
    const venueArea = camp?.area || camp?.area || '-';
    const campTitle = camp?.category || camp?.holidayCamps?.[0]?.name || 'Holiday Camp';
    const campDates = camp?.dates || '-';
    const campDays = camp?.days || '-';
    const campTime = camp?.time || '-';
    const totalDays = camp?.totalDays || '-';
    const selectedGroup = camp?.selectedGroup || camp?.groups?.find((g) => g.isFull) || camp?.groups?.[0] || {};
    const groupDisplay = selectedGroup?.age
        ? `${selectedGroup.age}${selectedGroup.label ? ` · ${selectedGroup.label}` : ''}`
        : (selectedGroup?.label || '-');

    const updateChild = (idx, patch) => {
        setChildrenList((prev) => {
            const next = [...prev];
            next[idx] = { ...next[idx], ...patch };
            return next;
        });
        setErrors((prev) => {
            const copy = { ...prev };
            Object.keys(patch).forEach((k) => {
                delete copy[`child_${idx}_${k}`];
                if (k === 'dd' || k === 'mm' || k === 'yyyy') delete copy[`child_${idx}_dob`];
            });
            return copy;
        });
    };

    const handleAddSibling = () => {
        setChildrenList((prev) => [...prev, createEmptyChild()]);
    };

    const handleRemoveSibling = (idx) => {
        if (childrenList.length <= 1) return;
        setChildrenList((prev) => prev.filter((_, i) => i !== idx));
    };

    const validateStep1 = () => {
        const newErrors = {};
        childrenList.forEach((c, idx) => {
            if (!c.firstName?.trim()) {
                newErrors[`child_${idx}_firstName`] = 'First name is required';
            }
            if (!c.lastName?.trim()) {
                newErrors[`child_${idx}_lastName`] = 'Last name is required';
            }
            const age = calcAgeFromDob(c.dd, c.mm, c.yyyy);
            if (age === null || age < 2 || age > 16) {
                newErrors[`child_${idx}_dob`] = 'Please enter a valid date of birth';
            }
            if (c.hasMedical && !c.medicalInformation?.trim()) {
                newErrors[`child_${idx}_medicalInformation`] = 'Please enter medical details';
            }
        });
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return false;
        }
        setErrors({});
        return true;
    };

    const handleStep1Continue = () => {
        if (validateStep1()) {
            setStep(2);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const updateParent = (field, value) => {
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

    const handleSubmitWaitingList = async (e) => {
        e?.preventDefault();
        if (isSubmitting) return;

        const newErrors = {};
        if (!parentData.firstName?.trim()) newErrors.firstName = 'First name is required';
        if (!parentData.lastName?.trim()) newErrors.lastName = 'Last name is required';
        if (!parentData.email?.trim() || !EMAIL_RE.test(parentData.email.trim())) {
            newErrors.email = 'Please enter a valid email address';
        }
        const phoneDigits = String(parentData.phone || '').replace(/\D/g, '');
        if (!phoneDigits || phoneDigits.length < 9) {
            newErrors.phone = 'Please enter a valid mobile number';
        }
        if (!isLoggedIn && (!parentData.password || parentData.password.length < 8)) {
            newErrors.password = 'Password must be at least 8 characters';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsSubmitting(true);
        setApiError('');
        const portalTab = window.open('', '_blank');

        try {
            const relationObj = RELATIONS.find((r) => r.label === parentData.relation) || RELATIONS[0];
            const firstName = parentData.firstName.trim();
            const lastName = parentData.lastName.trim();
            const email = (parentData.loginEmail || parentData.email).trim().toLowerCase();
            const password = parentData.password || '';

            const studentsPayload = childrenList.map((c) => {
                const age = calcAgeFromDob(c.dd, c.mm, c.yyyy) || 5;
                const dateOfBirth = `${c.yyyy}-${String(c.mm).padStart(2, '0')}-${String(c.dd).padStart(2, '0')}`;
                return {
                    studentFirstName: c.firstName.trim(),
                    studentLastName: c.lastName.trim(),
                    dateOfBirth,
                    age,
                    gender: c.gender || 'Male',
                    medicalInformation: c.hasMedical ? (c.medicalInformation?.trim() || 'Yes') : 'None',
                    classScheduleId: Number(selectedGroup?.classId || selectedGroup?.id) || 1,
                };
            });

            const payload = {
                redirectedFrom: 'public_website',
                redirectFor: 'holiday_camp_waiting_list',
                account: {
                    firstName,
                    lastName,
                    email,
                    phoneNumber: phoneDigits,
                    password,
                },
                draft: {
                    venueId: Number(camp?.venueId || camp?.id) || 1,
                    holidayCampId: Number(camp?.holidayCampId || camp?.holidayCamps?.[0]?.id || camp?.id) || 1,
                    totalStudents: studentsPayload.length,
                    students: studentsPayload,
                    parents: [
                        {
                            parentFirstName: firstName,
                            parentLastName: lastName,
                            parentEmail: email,
                            parentPhoneNumber: phoneDigits,
                            relationToChild: relationObj.apiVal,
                            howDidYouHear: parentData.howDidYouHear || 'Google',
                        },
                    ],
                    emergency: {
                        emergencyFirstName: firstName,
                        emergencyLastName: lastName,
                        emergencyPhoneNumber: phoneDigits,
                        emergencyRelation: relationObj.apiVal,
                    },
                },
            };

            const res = await registerWithDraft(payload);

            const firstChild = childrenList[0];
            const childFullName = `${firstChild?.firstName || ''} ${firstChild?.lastName || ''}`.trim();
            const handoffCode = res?.handoffCode || res?.data?.handoffCode;
            const shortCode = res?.shortCode || res?.data?.shortCode;
            let redirectUrl = res?.data?.redirectUrl || res?.redirectUrl;

            if (!redirectUrl) {
                const qp = new URLSearchParams();
                if (handoffCode) qp.set('code', handoffCode);
                if (shortCode) qp.set('short_code', shortCode);
                if (childFullName) qp.set('childName', childFullName);
                if (campTitle) qp.set('campName', campTitle);
                if (venueName) qp.set('venueName', venueName);
                if (email) qp.set('email', email);
                const qs = qp.toString();
                redirectUrl = `https://parent-dash.netlify.app/holiday-waiting-list/confirmed${qs ? `?${qs}` : ''}`;
            }

            showSuccess('Added to Waiting List!', 'Opening Samba Connect waiting list confirmation...');
            if (portalTab && !portalTab.closed) {
                portalTab.opener = null;
                portalTab.location.href = redirectUrl;
            } else {
                window.open(redirectUrl, '_blank', 'noopener,noreferrer');
            }
        } catch (err) {
            if (portalTab && !portalTab.closed) {
                portalTab.close();
            }
            const msg = err?.message || 'Unable to join the waiting list. Please try again.';
            setApiError(msg);
            showError('Waiting List Error', msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleLoginSuccess = (loginPayload) => {
        setIsLoggedIn(true);
        setIsLoginModalOpen(false);
        const p = loginPayload?.parent || loginPayload?.user || loginPayload || {};
        if (p.firstName || p.email) {
            setParentData((prev) => ({
                ...prev,
                firstName: p.firstName || prev.firstName,
                lastName: p.lastName || prev.lastName,
                email: p.email || prev.email,
                loginEmail: p.email || prev.loginEmail,
                phone: p.phone || p.phoneNumber || prev.phone,
            }));
        }
    };

    if (confirmed) {
        const firstChild = childrenList[0];
        return (
            <div className="min-h-screen bg-[#F9FBFE]">
                <BookingHeader onExit={() => navigate('/find-a-camp')} />
                <div className="max-w-3xl mx-auto px-4 py-10">
                    <WaitingListConfirmed
                        childName={`${firstChild?.firstName || ''} ${firstChild?.lastName || ''}`.trim()}
                        campName={campTitle}
                        venueName={venueName}
                        email={parentData.email}
                        onBackToCamps={() => navigate('/find-a-camp')}
                    />
                </div>
            </div>
        );
    }

    const firstChild = childrenList[0] || {};
    const firstChildName = firstChild.firstName?.trim() || 'your child';
    const firstChildAge = calcAgeFromDob(firstChild.dd, firstChild.mm, firstChild.yyyy);
    const possessive = firstChildName.endsWith('s') ? `${firstChildName}'` : `${firstChildName}'s`;
    const isEmailValid = EMAIL_RE.test((parentData.loginEmail || parentData.email || '').trim());

    return (
        <div className="min-h-screen bg-[#F9FBFE]">
            <BookingHeader onExit={() => navigate('/find-a-camp')} />

            <Container className="py-6 sm:py-8 lg:py-10 animate-fadeIn">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_360px] gap-8 xl:gap-12 items-start">
                    {/* LEFT COLUMN */}
                    <div className="space-y-6">
                        {/* Progress */}
                        <div className="space-y-3.5">
                            <div className="flex items-center justify-between">
                                <button
                                    type="button"
                                    onClick={() => (step > 1 ? setStep(1) : navigate('/find-a-camp'))}
                                    aria-label="Back"
                                    className="w-10 h-10 rounded-full bg-white border border-[#D9DEEF] flex items-center justify-center text-[#042C89] hover:bg-gray-50 shadow-xs cursor-pointer transition-colors"
                                >
                                    <ArrowLeft size={16} strokeWidth={2.5} />
                                </button>
                                <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#042C89]">
                                    {step === 2 ? (
                                        <>
                                            <Check size={14} strokeWidth={3} className="text-[#0DD180]" />
                                            <span>Last step</span>
                                        </>
                                    ) : (
                                        <>
                                            <Clock size={15} strokeWidth={2.5} className="text-[#00A6E3]" />
                                            <span>About 1 min</span>
                                        </>
                                    )}
                                </div>
                            </div>
                            <div className="w-full h-2 bg-[#DCE5F3] rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-[#0DD180] rounded-full transition-all duration-300"
                                    style={{ width: step === 1 ? '45%' : '90%' }}
                                />
                            </div>
                        </div>

                        {/* STEP W1 */}
                        {step === 1 && (
                            <div className="space-y-6 animate-fadeIn">
                                <div>
                                    <h1 className="text-[28px] sm:text-[34px] font-bold recline text-[#042C89] leading-[1.08]">
                                        Join the <br />
                                        <span className="relative text-[40px] sm:text-[46px] gasoek font-normal inline-block text-[#0DD180] mt-1">
                                            waiting list.
                                            <img
                                                src={YELLOW_SPLASH}
                                                alt=""
                                                className="absolute -bottom-1.5 left-0 w-full h-2.5 object-fill pointer-events-none"
                                            />
                                        </span>
                                    </h1>
                                    <p className="text-[#797A88] text-[14px] sm:text-[16px] font-bold mt-3">
                                        This camp is fully booked. Join the queue and we&apos;ll <br/> let you know if a space opens.
                                    </p>
                                </div>

                                {/* Dark Blue Camp Banner */}
                                <div className="rounded-3xl mt-3 bg-[#042C89] text-white p-5 flex items-center justify-between gap-4 shadow-xs">
                                    <div>
                                        <span className="text-[11px] font-bold uppercase text-[#FFDE14] block">
                                            {campTitle}
                                        </span>
                                        <h3 className="text-[16px] sm:text-[17px] font-bold mt-0.5">
                                            {venueArea} · {campDays} {campDates}
                                        </h3>
                                        <p className="text-[13px] font-medium text-[#C9D3F0] mt-0.5">{groupDisplay}</p>
                                    </div>
                                    <span className="px-3 py-1 rounded-full bg-[#FDECEC] min-h-[28px] text-[#C2383D] text-[12px] font-bold shrink-0">
                                        • Full
                                    </span>
                                </div>

                                {/* Who's joining */}
                                <div className="space-y-5">
                                    <h3 className="text-[16px] font-bold text-[#042C89]">
                                        Who&apos;s joining the list?
                                    </h3>

                                    {childrenList.map((child, idx) => {
                                        const age = calcAgeFromDob(child.dd, child.mm, child.yyyy);
                                        const cName = child.firstName?.trim() || 'Your child';
                                        const ageGroupText = age != null ? (age <= 7 ? '4–7s' : '8–12s') : '4–7s';

                                        return (
                                            <div key={idx} className="space-y-4 pb-5  last:border-b-0">
                                                {childrenList.length > 1 && (
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[14px] font-bold text-[#042C89]">Child {idx + 1}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveSibling(idx)}
                                                            className="inline-flex items-center gap-1 text-[12px] font-bold text-red-500 hover:underline cursor-pointer"
                                                        >
                                                            <Trash2 size={13} />
                                                            <span>Remove</span>
                                                        </button>
                                                    </div>
                                                )}

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">
                                                            First name
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={child.firstName}
                                                            onChange={(e) => updateChild(idx, { firstName: e.target.value })}
                                                            placeholder="Leo"
                                                            className={`w-full px-4 py-3 min-h-[44px] md:min-h-[54px] rounded-2xl border text-[16px] font-normal text-[#282829] bg-white focus:outline-none  ${
                                                                errors[`child_${idx}_firstName`] ? 'border-red-400' : 'border-[#C9D3F0]'
                                                            }`}
                                                        />
                                                        {errors[`child_${idx}_firstName`] && (
                                                            <p className="text-[11px] font-semibold text-red-600 mt-1">{errors[`child_${idx}_firstName`]}</p>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">
                                                            Last name
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={child.lastName}
                                                            onChange={(e) => updateChild(idx, { lastName: e.target.value })}
                                                            placeholder="Smith"
                                                            className={`w-full px-4 py-3 min-h-[44px] md:min-h-[54px] rounded-2xl border text-[16px] font-normal text-[#282829] bg-white focus:outline-none  ${
                                                                errors[`child_${idx}_lastName`] ? 'border-red-400' : 'border-[#C9D3F0]'
                                                            }`}
                                                        />
                                                        {errors[`child_${idx}_lastName`] && (
                                                            <p className="text-[11px] font-semibold text-red-600 mt-1">{errors[`child_${idx}_lastName`]}</p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* DOB + Amber Info Box */}
                                                <div>
                                                    <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">
                                                        Date of birth
                                                    </label>
                                                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            <input
                                                                type="text"
                                                                inputMode="numeric"
                                                                maxLength={2}
                                                                placeholder="DD"
                                                                value={child.dd}
                                                                onChange={(e) => updateChild(idx, { dd: e.target.value.replace(/\D/g, '').slice(0, 2) })}
                                                                className={`w-[100px] min-h-[44px] md:min-h-[54px] text-center py-3 rounded-2xl border text-[16px] font-normal text-[#282829] bg-white focus:outline-none  ${
                                                                    errors[`child_${idx}_dob`] ? 'border-red-400' : 'border-[#C9D3F0]'
                                                                }`}
                                                            />
                                                            <input
                                                                type="text"
                                                                inputMode="numeric"
                                                                maxLength={2}
                                                                placeholder="MM"
                                                                value={child.mm}
                                                                onChange={(e) => updateChild(idx, { mm: e.target.value.replace(/\D/g, '').slice(0, 2) })}
                                                                className={`w-[100px] min-h-[44px] md:min-h-[54px] text-center py-3 rounded-2xl border text-[16px] font-normal text-[#282829] bg-white focus:outline-none  ${
                                                                    errors[`child_${idx}_dob`] ? 'border-red-400' : 'border-[#C9D3F0]'
                                                                }`}
                                                            />
                                                            <input
                                                                type="text"
                                                                inputMode="numeric"
                                                                maxLength={4}
                                                                placeholder="YYYY"
                                                                value={child.yyyy}
                                                                onChange={(e) => updateChild(idx, { yyyy: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                                                                className={`w-26 min-h-[44px] md:min-h-[54px] text-center py-3 rounded-2xl border text-[16px] font-normal text-[#282829] bg-white focus:outline-none  ${
                                                                    errors[`child_${idx}_dob`] ? 'border-red-400' : 'border-[#C9D3F0]'
                                                                }`}
                                                            />
                                                        </div>

                                                        {age !== null && (
                                                            <div className="flex-1 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#FFF4E0] ">
                                                                <span className="w-5 h-5 rounded-full bg-[#B45309] text-white flex items-center justify-center shrink-0">
                                                                    <Info size={12} strokeWidth={2.5} />
                                                                </span>
                                                                <div className="text-[13px] leading-snug text-[#78350F]">
                                                                    <p className="font-bold">
                                                                        {cName} is {age}, so {child.gender === 'female' ? "she's" : "he's"} in the {ageGroupText} group
                                                                    </p>
                                                                    <p>{selectedGroup?.label || 'Mini Samba'} is full, so {child.gender === 'female' ? 'she' : 'he'} joins its list</p>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                    {errors[`child_${idx}_dob`] && (
                                                        <p className="text-[11px] font-normal text-red-600 mt-1">{errors[`child_${idx}_dob`]}</p>
                                                    )}
                                                </div>

                                                {/* Gender & Medical quick selectors */}
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">Gender</label>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            {[{ val: 'male', label: 'Boy' }, { val: 'female', label: 'Girl' }].map((g) => (
                                                                <button
                                                                    key={g.val}
                                                                    type="button"
                                                                    onClick={() => updateChild(idx, { gender: g.val })}
                                                                    className={`py-2.5 rounded-2xl min-h-[44px] md:min-h-[54px] border-2 text-[14px] font-bold cursor-pointer ${
                                                                        child.gender === g.val
                                                                            ? 'border-[#042C89] bg-[#EFF6FF] text-[#042C89]'
                                                                            : 'border-[#C9D3F0] bg-white text-[#042C89]'
                                                                    }`}
                                                                >
                                                                    {g.label}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">Medical / additional needs?</label>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            {[{ val: false, label: 'No' }, { val: true, label: 'Yes' }].map((m) => (
                                                                <button
                                                                    key={String(m.val)}
                                                                    type="button"
                                                                    onClick={() => updateChild(idx, { hasMedical: m.val, medicalInformation: m.val ? '' : 'no' })}
                                                                    className={`py-2.5 rounded-2xl border-2 min-h-[44px] md:min-h-[54px] text-[14px] font-bold cursor-pointer ${
                                                                        Boolean(child.hasMedical) === m.val
                                                                            ? 'border-[#042C89] bg-[#EFF6FF] text-[#042C89]'
                                                                            : 'border-[#C9D3F0] bg-white text-[#042C89]'
                                                                    }`}
                                                                >
                                                                    {m.label}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                {child.hasMedical && (
                                                    <div>
                                                        <input
                                                            type="text"
                                                            value={child.medicalInformation === 'no' ? '' : child.medicalInformation}
                                                            onChange={(e) => updateChild(idx, { medicalInformation: e.target.value })}
                                                            placeholder="Please describe any medical or additional needs..."
                                                            className="w-full px-4 py-2.5 min-h-[44px] md:min-h-[54px] rounded-2xl border border-[#C9D3F0] text-[14px] text-[#282829] bg-white focus:outline-none "
                                                        />
                                                        {errors[`child_${idx}_medicalInformation`] && (
                                                            <p className="text-[11px] font-semibold text-red-600 mt-1">{errors[`child_${idx}_medicalInformation`]}</p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}

                                    <button
                                        type="button"
                                        onClick={handleAddSibling}
                                        className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#00A6E3] hover:underline cursor-pointer"
                                    >
                                        <Plus size={15} />
                                        <span>Add a brother or sister</span>
                                    </button>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
                                    <button
                                        type="button"
                                        onClick={() => navigate('/find-a-camp')}
                                        className="inline-flex items-center gap-2 text-[14px] font-bold text-[#042C89] hover:underline cursor-pointer"
                                    >
                                        <ArrowLeft size={15} strokeWidth={2.5} />
                                        <span>Back</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleStep1Continue}
                                        className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#042C89] hover:bg-[#032066] text-white text-[14px] font-bold shadow-xs transition-colors cursor-pointer"
                                    >
                                        <span>Continue</span>
                                        <ArrowRight size={15} strokeWidth={2.5} />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* STEP W2 */}
                        {step === 2 && (
                            <form onSubmit={handleSubmitWaitingList} noValidate className="space-y-6 pt-5 animate-fadeIn">
                                <div>
                                    <h1 className="text-[28px] sm:text-[38px] font-bold recline text-[#042C89] leading-[1.05]">
                                        Where should <br />
                                        <span className="relative text-[40px] sm:text-[46px] gasoek font-normal inline-block text-[#0DD180] mt-1">
                                            we tell you?
                                            <img
                                                src={YELLOW_SPLASH}
                                                alt=""
                                                className="absolute -bottom-1.5 left-0 w-full h-2.5 object-fill pointer-events-none"
                                            />
                                        </span>
                                    </h1>
                                    <p className="text-[#797A88] text-[14px] sm:text-[15px] font-bold mt-3">
                                        We&apos;ll text and email you if a place opens.
                                    </p>
                                </div>

                                {apiError && (
                                    <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-[13px] font-semibold text-red-700">
                                        {apiError}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">First name</label>
                                        <input
                                            type="text"
                                            value={parentData.firstName}
                                            onChange={(e) => updateParent('firstName', e.target.value)}
                                            placeholder="Sarah"
                                            className={`w-full px-4 py-3 min-h-[44px] md:min-h-[54px] rounded-2xl border text-[16px] font-normal text-black bg-white focus:outline-none  ${
                                                errors.firstName ? 'border-red-400' : 'border-[#C9D3F0]'
                                            }`}
                                        />
                                        {errors.firstName && <p className="text-[11px] font-normal text-red-600 mt-1">{errors.firstName}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">Last name</label>
                                        <input
                                            type="text"
                                            value={parentData.lastName}
                                            onChange={(e) => updateParent('lastName', e.target.value)}
                                            placeholder="Smith"
                                            className={`w-full px-4 py-3 min-h-[44px] md:min-h-[54px] rounded-2xl border text-[16px] font-normal text-black bg-white focus:outline-none  ${
                                                errors.lastName ? 'border-red-400' : 'border-[#C9D3F0]'
                                            }`}
                                        />
                                        {errors.lastName && <p className="text-[11px] font-normal text-red-600 mt-1">{errors.lastName}</p>}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">Email</label>
                                        <input
                                            type="email"
                                            value={parentData.email}
                                            onChange={(e) => updateParent('email', e.target.value)}
                                            placeholder="sarah@email.com"
                                            className={`w-full px-4 py-3 min-h-[44px] md:min-h-[54px] rounded-2xl border-[1.5px] text-[16px] font-normal text-black bg-white focus:outline-none  ${
                                                errors.email ? 'border-red-400' : 'border-[#C9D3F0]'
                                            }`}
                                        />
                                        {errors.email && <p className="text-[11px] font-normal text-red-600 mt-1">{errors.email}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-[14px] font-bold text-[#042C89] mb-0.5">Mobile number</label>
                                        <div className={`flex items-center min-h-[44px] md:min-h-[54px] rounded-2xl border bg-white overflow-hidden focus-within:border-[#042C89] ${
                                            errors.phone ? 'border-red-400' : 'border-[#C9D3F0]'
                                        }`}>
                                            <span className="px-3.5 py-3 flex items-center justify-center  text-[14px] font-bold text-[#042C89]  border-r border-[#E2E8F0]">
                                                +44
                                            </span>
                                            <input
                                                type="tel"
                                                value={parentData.phone}
                                                onChange={(e) => updateParent('phone', e.target.value.replace(/[^\d\s]/g, ''))}
                                                placeholder="07700 900123"
                                                className="w-full px-3.5 py-3 text-[14px] font-normal text-black focus:outline-none"
                                            />
                                        </div>
                                        <p className="text-[11px] text-[#797A88] mt-1">Texts only go out between 7am and 7pm.</p>
                                        {errors.phone && <p className="text-[11px] font-normal text-red-600 mt-1">{errors.phone}</p>}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[14px] font-bold text-[#042C89] mb-2">
                                        You are {possessive}...
                                    </label>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                        {RELATIONS.map((rel) => (
                                            <button
                                                key={rel.label}
                                                type="button"
                                                onClick={() => updateParent('relation', rel.label)}
                                                className={`py-2.5 px-3 min-h-[44px] md:min-h-[54px] rounded-2xl border-2 text-[14px] font-bold transition-all cursor-pointer ${
                                                    parentData.relation === rel.label
                                                        ? 'border-[#042C89] bg-[#EFF6FF] text-[#042C89]'
                                                        : 'border-[#C9D3F0] bg-white text-[#042C89] hover:border-[#94A3B8]'
                                                }`}
                                            >
                                                {rel.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Samba Connect Login Card */}
                                    <div className="p-5 sm:p-6 rounded-3xl bg-[#fff] border border-[#042C89]/10 space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-1.5 font-extrabold text-[#042C89] text-[15px]">
                                              <img src="/Samba-connect-images/samba-connect-logo-navy.png" className='w-[140px]' alt="" />
                                              </div>
                                            <div className=" pl-3">
                                                <p className="text-[17px] font-bold text-[#042C89]">Create your Samba Connect login</p>
                                                <p className="text-[13px] text-[#797A88]">See {possessive} place in the queue and book fast when it opens.</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-[#E4E9F4] pt-3 gap-4">
                                            <div>
                                                <label className="block text-[14px] font-bold text-[#042C89] mb-1">Login email</label>
                                                <div className="relative">
                                                    <input
                                                        type="email"
                                                        value={parentData.loginEmail ?? parentData.email ?? ''}
                                                        onChange={(e) => updateParent('loginEmail', e.target.value)}
                                                        placeholder="sarah@email.com"
                                                        className="w-full px-3.5 min-h-[44px] md:min-h-[54px] py-2.5 pr-9 rounded-2xl border bg-[#F6F8FC] border-[#C9D3F0] text-[13px] font-semibold text-black focus:outline-none "
                                                    />
                                                    {isEmailValid && (
                                                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#0DD180] text-white flex items-center justify-center">
                                                            <Check size={12} strokeWidth={3} />
                                                        </span>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setIsLoginModalOpen(true)}
                                                    className="text-[13px] font-bold text-[#00A6E3] hover:underline mt-1.5 cursor-pointer"
                                                >
                                                    Have an account? Log in
                                                </button>
                                            </div>

                                            <div>
                                                <label className="block text-[14px] font-bold text-[#042C89] mb-1">Create a password</label>
                                                <div className="relative">
                                                    <input
                                                        type={showPassword ? 'text' : 'password'}
                                                        value={parentData.password}
                                                        onChange={(e) => updateParent('password', e.target.value)}
                                                        placeholder="••••••••"
                                                        className={`w-full min-h-[44px] md:min-h-[54px] px-3.5 py-2.5 pr-10 rounded-2xl border bg-white text-[13px] font-semibold text-black focus:outline-none  ${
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
                                                <p className={`text-[12px] mt-1 ${errors.password ? 'text-red-600 font-semibold' : 'text-[#797A88]'}`}>
                                                    {errors.password || 'At least 8 characters'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                            

                                <div className="flex items-center justify-between pt-5 border-t border-[#E2E8F0]">
                                    <button
                                        type="button"
                                        onClick={() => setStep(1)}
                                        className="inline-flex items-center gap-2 text-[15px] font-bold text-[#042C89] hover:underline cursor-pointer"
                                    >
                                        <ArrowLeft size={15} strokeWidth={3} />
                                        <span>Back</span>
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="inline-flex min-w-[320px] text-center justify-center items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#0DD180] hover:bg-[#0bbd73] disabled:opacity-60 text-[#042C89] text-[17px] font-bold shadow-xs transition-colors cursor-pointer"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin" />
                                                <span>Joining...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Join the waiting list</span>
                                                <ArrowRight size={15} strokeWidth={3} />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>

                    {/* RIGHT SIDEBAR */}
                    <div className="hidden lg:block space-y-4 sticky top-6">
                        <div className="inline-flex min-h-[42px] w-full items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFF4E0] text-[13px] font-bold text-[#9A5B00] ">
                            <Clock size={14} className="text-[#9A5B00] stroke-[3] shrink-0" />
                            <span className="">Waiting list · {campTitle} · {venueArea}</span>
                        </div>

                        <div className="bg-white rounded-3xl border border-[#C9D3F0] overflow-hidden shadow-xs">
                            <div className="bg-[#042C89] text-white p-5">
                                <span className="text-[11px] font-bold uppercase text-[#FFDE14] block">
                                    WAITING LIST
                                </span>
                                <h4 className="text-[18px] font-bold text-white leading-snug mt-3">
                                    {venueArea} · {campDays} {campDates}
                                </h4>
                                <div className="flex items-center gap-1.5 text-[12px] text-[#C9D3F0] mt-1">
                                    <Clock size={12} strokeWidth={3} />
                                    <span>{campTime} · {totalDays} days · {campTitle}</span>
                                </div>
                            </div>

                            <div className="p-5 space-y-4 text-[13px]">
                                <div className="flex justify-between items-center">
                                    <span className="text-[#797A88] font-medium">Child</span>
                                    <span className={`font-bold ${step === 2 && firstChild.firstName ? 'text-[#042C89]' : 'text-[#797A88]'}`}>
                                        {step === 2 && firstChild.firstName
                                            ? `${firstChild.firstName} ${firstChild.lastName || ''}`.trim() + (firstChildAge != null ? ` · age ${firstChildAge}` : '')
                                            : 'Next step'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-[#797A88] font-medium">Group</span>
                                    <span className="font-bold text-[#042C89]">{groupDisplay}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-[#797A88] font-medium">Status</span>
                                    <span className="font-bold text-[#EF4444]">Full · Join the queue</span>
                                </div>
                                <div className="flex justify-between items-center pt-4 border-t border-[#F0F2F8]">
                                    <span className="font-bold text-[#042C89]">To pay now</span>
                                    <span className="font-bold text-[#042C89]">Nothing</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <a
                                href="https://wa.me/447700900123"
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 text-[14px] font-bold text-[#042C89] hover:underline cursor-pointer pt-2"
                            >
                                <img src="https://webstepdev.com/demo/syncoWebsiteImages/waitinglist/chat.png" className="w-3 h-3" alt="" />
                                <span>Questions? WhatsApp us</span>
                            </a>
                        </div>
                    </div>
                </div>
            </Container>

            {isLoginModalOpen && (
                <SambaLoginModal
                    isOpen={isLoginModalOpen}
                    onClose={() => setIsLoginModalOpen(false)}
                    onLoginSuccess={handleLoginSuccess}
                />
            )}
        </div>
    );
};

export default AddToWaitingList;
