import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Check } from 'lucide-react';
import { Container } from '../../../../components/common/Container';
import {
  fetchDynamicVenues,
  fetchClassById,
  fetchVenueByIdOrName,
  registerWithDraft,
  getParentPortalLoginUrl,
  PARENT_PORTAL_URL
} from '../../../../services/venueService';

import { MembershipHeader } from './MembershipHeader';
import { MembershipSidebar } from './MembershipSidebar';
import { Step1ChildrenCount } from './Step1ChildrenCount';
import { Step2PickPlan } from './Step2PickPlan';
import { Step3StartDate } from './Step3StartDate';
import { Step4ChildDetails } from './Step4ChildDetails';
import { Step5ParentDetails } from './Step5ParentDetails';

const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

function useOfferCountdown(deadlineMs) {
  const [target] = useState(() => deadlineMs || Date.now() + 23 * 3600 * 1000 + 41 * 60 * 1000 + 8 * 1000);
  const calc = () => Math.max(0, Math.floor((target - Date.now()) / 1000));
  const [left, setLeft] = useState(calc);

  useEffect(() => {
    const timer = setInterval(() => setLeft(calc()), 1000);
    return () => clearInterval(timer);
  }, [target]);

  return {
    hours: pad(Math.floor(left / 3600)),
    mins: pad(Math.floor((left % 3600) / 60)),
    secs: pad(left % 60),
    expired: left === 0
  };
}

export function BookMembershipPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const venueParam = searchParams.get('venue') || searchParams.get('venueId') || '';
  const classIdParam = searchParams.get('classId');

  const [venue, setVenue] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [paymentPlans, setPaymentPlans] = useState([]);
  const [terms, setTerms] = useState([]);
  const [isLoadingClass, setIsLoadingClass] = useState(false);

  // User Selections
  const [childrenCount, setChildrenCount] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  const createEmptyChild = () => ({
    firstName: '',
    lastName: '',
    dobDay: '',
    dobMonth: '',
    dobYear: '',
    age: null,
    gender: 'Boy',
    hasMedical: 'No',
    medicalDetails: ''
  });

  const [childrenData, setChildrenData] = useState([
    createEmptyChild(),
    createEmptyChild(),
    createEmptyChild(),
    createEmptyChild()
  ]);

  const [parentData, setParentData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    dialCode: '44',
    phone: '',
    relationship: 'Mum',
    hearAbout: 'Friend or family',
    goal: 'confidence',
    password: ''
  });

  // Redirect existing parents directly to Parent Portal login
  const handleRedirectToParentPortalLogin = () => {
    const redirectPath = `/book-membership${typeof window !== 'undefined' ? window.location.search : ''}`;
    window.location.href = getParentPortalLoginUrl(redirectPath);
  };

  const [paymentBreakdown, setPaymentBreakdown] = useState(null);

  // 24-Hour Trial Offer & Countdown state
  const isTrialOffer = Boolean(
    searchParams.get('trialId') ||
    searchParams.get('completedTrial') === 'true' ||
    searchParams.get('offer') === '24h'
  );
  const isTransfer = Boolean(
    searchParams.get('transfer') === 'true' ||
    searchParams.get('type') === 'transfer'
  );
  const trialChildName = searchParams.get('child') || searchParams.get('childName') || '';
  const trialCountdown = useOfferCountdown();

  // If trialChildName in URL, prefill child 0
  useEffect(() => {
    if (trialChildName) {
      setChildrenData((prev) => {
        const copy = [...prev];
        if (!copy[0].firstName) {
          copy[0] = { ...copy[0], firstName: trialChildName };
        }
        return copy;
      });
    }
  }, [trialChildName]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [accountExistsError, setAccountExistsError] = useState(false);

  // Fetch dynamic venues & class details
  useEffect(() => {
    fetchDynamicVenues()
      .then((dynamicVenues) => {
        if (Array.isArray(dynamicVenues) && dynamicVenues.length > 0) {
          const match = venueParam
            ? dynamicVenues.find(
                (v) =>
                  String(v.id) === String(venueParam) ||
                  String(v.venueId) === String(venueParam) ||
                  (v.name && v.name.toLowerCase().includes(venueParam.toLowerCase()))
              )
            : dynamicVenues[0];
          if (match) {
            setVenue(match);
            const plans =
              match.paymentGroups?.[0]?.paymentPlans ||
              match.raw?.paymentGroups?.[0]?.paymentPlans ||
              [];
            if (plans.length > 0) setPaymentPlans(plans);
            const termList =
              match.terms ||
              match.termGroups?.[0]?.terms ||
              [];
            if (termList.length > 0) setTerms(termList);
          }
        }
      })
      .catch((err) => console.warn('Could not load dynamic venues in BookMembership:', err));

    if (venueParam) {
      fetchVenueByIdOrName(venueParam)
        .then((vData) => {
          if (vData) {
            setVenue((prev) => prev || vData);
            const plans = vData.paymentGroups?.[0]?.paymentPlans || [];
            if (plans.length > 0) setPaymentPlans(plans);
            const termList = vData.termGroups?.[0]?.terms || vData.terms || [];
            if (termList.length > 0) setTerms(termList);
          }
        })
        .catch((err) => console.warn('Could not load venue details by ID in BookMembership:', err));
    }

    if (classIdParam) {
      setIsLoadingClass(true);
      fetchClassById(classIdParam)
        .then((cls) => {
          if (cls) {
            console.log('BookMembership loaded class by ID:', cls);
            setSelectedClass(cls);

            if (cls.venue) {
              setVenue((prev) => ({
                ...prev,
                ...cls.venue,
                venueId: cls.venue.id ?? prev?.venueId,
                name: cls.venue.name || prev?.name,
                venueName: cls.venue.name || prev?.venueName,
                address: cls.venue.address || prev?.address,
                venueClasses: Array.isArray(cls.venueClasses) ? cls.venueClasses : prev?.venueClasses
              }));

              const plans = cls.venue.paymentGroups?.[0]?.paymentPlans || [];
              if (plans.length > 0) setPaymentPlans(plans);

              const termList = cls.venue.termGroups?.[0]?.terms || [];
              if (termList.length > 0) setTerms(termList);
            } else if (Array.isArray(cls.venueClasses)) {
              setVenue((prev) => ({
                ...prev,
                venueClasses: cls.venueClasses
              }));
            }
          }
        })
        .catch((err) => console.warn('Could not load class by ID in BookMembership:', err))
        .finally(() => setIsLoadingClass(false));
    }
  }, [venueParam, classIdParam]);

  // Fallback class loader if no classId in URL
  useEffect(() => {
    if (classIdParam || selectedClass) return;
    const fallbackId =
      venue?.schedule?.classes?.[0]?.classId ||
      venue?.schedule?.classes?.[0]?.id ||
      venue?.classes?.[Object.keys(venue?.classes || {})[0]]?.[0]?.classId;

    if (fallbackId) {
      fetchClassById(fallbackId)
        .then((cls) => {
          if (cls) {
            setSelectedClass(cls);
            if (cls.venue?.paymentGroups?.[0]?.paymentPlans) {
              setPaymentPlans(cls.venue.paymentGroups[0].paymentPlans);
            }
            if (cls.venue?.termGroups?.[0]?.terms) {
              setTerms(cls.venue.termGroups[0].terms);
            }
          }
        })
        .catch((err) => console.warn('Could not load fallback class in BookMembership:', err));
    }
  }, [venue, classIdParam, selectedClass]);

  // Step sequence on Public Website (Starter Pack & Checkout happen on Parent Portal after handoff):
  // 1: children-count
  // 2: pick-plan
  // 3: start-date
  // 4..N: child-0, child-1 ...
  // N+1: parent-details -> Register & Redirect to Parent Portal
  const stepSequence = useMemo(() => {
    const list = ['children-count', 'pick-plan', 'start-date'];
    for (let i = 0; i < childrenCount; i++) {
      list.push(`child-${i}`);
    }
    list.push('parent-details');
    return list;
  }, [childrenCount]);

  const [currentStep, setCurrentStep] = useState('children-count');
  const currentStepIdx = stepSequence.indexOf(currentStep);

  const goToNextStep = () => {
    if (currentStepIdx < stepSequence.length - 1) {
      const next = stepSequence[currentStepIdx + 1];
      setCurrentStep(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPrevStep = () => {
    if (currentStepIdx > 0) {
      const prev = stepSequence[currentStepIdx - 1];
      setCurrentStep(prev);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/find-a-class');
    }
  };

  const updateChildData = useCallback((index, data) => {
    setChildrenData((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], ...data };
      return updated;
    });
  }, []);

  const updateParentData = useCallback((data) => {
    setParentData((prev) => ({ ...prev, ...data }));
  }, []);

  // Progress Bar %
  const progressPercent = useMemo(() => {
    switch (currentStep) {
      case 'children-count':
        return 18;
      case 'pick-plan':
        return 36;
      case 'start-date':
        return 54;
      case 'parent-details':
        return 92;
      default:
        if (typeof currentStep === 'string' && currentStep.startsWith('child-')) {
          return 72;
        }
        return 18;
    }
  }, [currentStep]);

  // Estimate Time label matching screenshots
  const estimateTimeInfo = useMemo(() => {
    switch (currentStep) {
      case 'children-count':
        return { text: 'About 3 min', type: 'clock' };
      case 'pick-plan':
        return { text: 'About 3 min', type: 'clock' };
      case 'start-date':
        return { text: 'About 2 min', type: 'clock' };
      case 'parent-details':
        return { text: 'About 1 min', type: 'clock' };
      default:
        if (typeof currentStep === 'string' && currentStep.startsWith('child-')) {
          return { text: 'About 2 min', type: 'clock' };
        }
        return null;
    }
  }, [currentStep]);

  // Register parent + save draft, then cross-domain redirect to Parent Portal /book-membership
  const handleParentDetailsContinue = async (formData) => {
    const mergedParent = { ...parentData, ...formData };
    updateParentData(formData);
    setIsSubmitting(true);
    setSubmitError('');
    setAccountExistsError(false);

    try {
      const venueId = Number(
        venue?.venueId ||
        venue?.id ||
        selectedClass?.venueId ||
        venueParam
      );

      const classScheduleId = Number(
        selectedClass?.classId ||
        selectedClass?.id ||
        selectedClass?.classScheduleId ||
        venue?.classes?.[selectedClass?.day]?.[0]?.classId ||
        venue?.schedule?.classes?.[0]?.classId ||
        classIdParam ||
        0
      );

      const paymentPlanId = Number(
        selectedPlan?.id ||
        selectedPlan?.paymentPlanId ||
        1
      );

      // Start Date: YYYY-MM-DD
      let startDate = new Date().toISOString().split('T')[0];
      if (selectedDate?.isoDate) {
        startDate = selectedDate.isoDate.split('T')[0];
      } else if (selectedDate?.dateObj) {
        const d = new Date(selectedDate.dateObj);
        if (!isNaN(d.getTime())) {
          startDate = d.toISOString().split('T')[0];
        }
      } else if (selectedDate?.formattedDate) {
        startDate = selectedDate.formattedDate;
      }

      const totalStudents = Number(childrenCount) || 1;

      const students = childrenData.slice(0, childrenCount).map((c, idx) => {
        const y = c.dobYear || '2019';
        const m = String(c.dobMonth || '05').padStart(2, '0');
        const d = String(c.dobDay || '10').padStart(2, '0');
        const dateOfBirth = `${y}-${m}-${d}`;

        let gender = 'Male';
        if (c.gender) {
          const gLower = c.gender.toLowerCase();
          if (gLower.includes('girl') || gLower.includes('female')) gender = 'Female';
        }

        const medicalInformation =
          c.hasMedical === 'Yes' && c.medicalDetails ? c.medicalDetails : 'None';

        const childClassId = Number(c.classScheduleId || classScheduleId) || classScheduleId;

        return {
          studentFirstName: c.firstName?.trim() || `Child ${idx + 1}`,
          studentLastName: c.lastName?.trim() || mergedParent.lastName?.trim() || '',
          dateOfBirth,
          age: Number(c.age) || 7,
          gender,
          medicalInformation,
          selectedClassId: childClassId,
          classScheduleId: childClassId
        };
      });

      let rawPhone = (mergedParent.phone || '').trim();
      let dialCode = mergedParent.dialCode || '44';
      let cleanPhone = rawPhone;
      if (cleanPhone.startsWith('+')) {
        const match = cleanPhone.match(/^\+(\d{1,3})\s*(.*)$/);
        if (match) {
          dialCode = match[1];
          cleanPhone = match[2];
        } else {
          cleanPhone = cleanPhone.replace(/^\+/, '').trim();
        }
      }

      const digits = cleanPhone.replace(/\D/g, '');
      let localDigits = digits;
      if (localDigits.startsWith('0')) {
        localDigits = localDigits.slice(1);
      } else if (localDigits.startsWith(dialCode) && localDigits.length > 10) {
        localDigits = localDigits.slice(dialCode.length);
      }
      const formattedPhoneNumber = localDigits ? `+${dialCode}${localDigits}` : '';

      let relation = mergedParent.relationship || 'Father';
      if (relation.toLowerCase().includes('mum') || relation.toLowerCase().includes('mom')) {
        relation = 'Mother';
      } else if (relation.toLowerCase().includes('dad')) {
        relation = 'Father';
      }

      const firstName = mergedParent.firstName?.trim() || '';
      const lastName = mergedParent.lastName?.trim() || '';
      const email = mergedParent.email?.trim().toLowerCase() || '';

      const GOAL_REASON_MAP = {
        confidence: 'To build their confidence',
        skills: 'To improve their technical football skills',
        friends: 'To make new friends',
        active: 'To get active and exercise'
      };
      const mainGoal = GOAL_REASON_MAP[mergedParent.goal] || mergedParent.goal || 'To build their confidence';

      const parents = [
        {
          parentFirstName: firstName,
          parentLastName: lastName,
          parentEmail: email,
          parentPhoneNumber: formattedPhoneNumber,
          relationToChild: relation,
          howDidYouHear: mergedParent.hearAbout || 'Google',
          interestReason: mainGoal,
          mainGoal
        }
      ];

      const emergency = {
        emergencyFirstName: mergedParent.emergencyFirstName?.trim() || firstName,
        emergencyLastName: mergedParent.emergencyLastName?.trim() || lastName,
        emergencyPhoneNumber: formattedPhoneNumber,
        emergencyRelation: mergedParent.emergencyRelation || relation
      };

      const payload = {
        redirectedFrom: 'public_website',
        redirectFor: 'weekly_membership',
        account: {
          firstName,
          lastName,
          email,
          phoneNumber: formattedPhoneNumber,
          password: mergedParent.password
        },
        draft: {
          venueId,
          classScheduleId,
          paymentPlanId,
          startDate,
          totalStudents,
          students,
          mainGoal,
          parents,
          emergency
        }
      };

      const res = await registerWithDraft(payload);
      const redirectUrl =
        res?.data?.redirectUrl ||
        (res?.data?.shortCode && res?.data?.handoffCode
          ? `${PARENT_PORTAL_URL}/book-membership?short_code=${encodeURIComponent(res.data.shortCode)}&code=${encodeURIComponent(res.data.handoffCode)}&redirect_from=public_website&redirect_for=weekly_membership`
          : null);

      if (!redirectUrl) {
        throw new Error('Registration succeeded, but redirect URL was not returned by server.');
      }

      window.location.href = redirectUrl;
    } catch (err) {
      console.error('Error in registerWithDraft:', err);
      const msg = err?.message || 'Unable to create your account. Please try again.';
      const looksLikeExisting =
        err?.status === 409 ||
        /already|exist|registered|in use/i.test(msg);
      setAccountExistsError(looksLikeExisting);
      setSubmitError(
        looksLikeExisting
          ? `${msg} Please log in on Samba Connect Parent Portal to continue.`
          : msg
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans">
      {/* 1. Dedicated Header */}
      <MembershipHeader onExit={() => navigate('/find-a-class')} />

      {/* 2. Main Multi-Step Form Layout (2 Columns) */}
      <main className="md:py-8 py-5">
        <Container className="max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Progress Bar + Step Content */}
            <div className="lg:col-span-8">
              {/* Progress bar + Back + Estimate */}
              <div className="mb-6 sm:mb-8">
                <div className="flex items-center justify-between mb-3.5 text-xs font-bold">
                  {/* Circular Back Button */}
                  <button
                    type="button"
                    onClick={goToPrevStep}
                    className="w-8 h-8 rounded-full border border-slate-300 hover:border-slate-400 bg-white flex items-center justify-center text-[#0B2A8A] transition-colors cursor-pointer shadow-2xs"
                    aria-label="Back"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  {/* Estimated time or Nearly there */}
                  {estimateTimeInfo && (
                    <div
                      className={`flex items-center gap-1.5 font-bold text-xs sm:text-[13px] ${
                        estimateTimeInfo.type === 'check'
                          ? 'text-[#0D7A4A]'
                          : 'text-[#00A3E0]'
                      }`}
                    >
                      {estimateTimeInfo.type === 'check' ? (
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      <span>{estimateTimeInfo.text}</span>
                    </div>
                  )}
                </div>

                {/* Progress Line */}
                <div className="w-full h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#00D084] transition-all duration-300 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Step 1: Children count */}
              {currentStep === 'children-count' && (
                <Step1ChildrenCount
                  childrenCount={childrenCount}
                  setChildrenCount={setChildrenCount}
                  onContinue={goToNextStep}
                  onBack={goToPrevStep}
                  onOpenLogin={handleRedirectToParentPortalLogin}
                  isTrialOffer={isTrialOffer}
                  trialCountdown={trialCountdown}
                  trialChildName={trialChildName}
                />
              )}

              {/* Step 2: Pick plan */}
              {currentStep === 'pick-plan' && (
                <Step2PickPlan
                  paymentPlans={paymentPlans}
                  childrenCount={childrenCount}
                  selectedPlan={selectedPlan}
                  setSelectedPlan={setSelectedPlan}
                  onContinue={goToNextStep}
                  onBack={goToPrevStep}
                />
              )}

              {/* Step 3: Start date */}
              {currentStep === 'start-date' && (
                <Step3StartDate
                  venueId={Number(venue?.venueId || venue?.id || selectedClass?.venueId || venueParam) || null}
                  venue={venue}
                  selectedClass={selectedClass}
                  terms={terms}
                  selectedPlan={selectedPlan}
                  childrenCount={childrenCount}
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                  onContinue={goToNextStep}
                  onBack={goToPrevStep}
                  onBreakdownChange={setPaymentBreakdown}
                />
              )}

              {/* Step 4: Child details */}
              {typeof currentStep === 'string' &&
                currentStep.startsWith('child-') && (
                  <Step4ChildDetails
                    key={currentStep}
                    childIndex={parseInt(currentStep.split('-')[1], 10)}
                    totalChildren={childrenCount}
                    childData={childrenData[parseInt(currentStep.split('-')[1], 10)]}
                    defaultLastName={parentData.lastName}
                    updateChildData={updateChildData}
                    selectedClass={selectedClass}
                    venue={venue}
                    onSelectClass={setSelectedClass}
                    onContinue={goToNextStep}
                    onBack={goToPrevStep}
                  />
                )}

              {/* Step 5: Parent details -> Register + Cross-domain redirect */}
              {currentStep === 'parent-details' && (
                <Step5ParentDetails
                  childrenData={childrenData.slice(0, childrenCount)}
                  parentData={parentData}
                  updateParentData={updateParentData}
                  onSubmit={handleParentDetailsContinue}
                  onBack={goToPrevStep}
                  isSubmitting={isSubmitting}
                  submitError={submitError}
                  accountExistsError={accountExistsError}
                />
              )}
            </div>

            {/* Right Column: Sticky Summary Sidebar */}
            <div className="lg:col-span-4 lg:sticky lg:top-8">
              <MembershipSidebar
                venue={venue}
                selectedClass={selectedClass}
                selectedPlan={selectedPlan}
                selectedDate={selectedDate}
                childrenData={childrenData.slice(0, childrenCount)}
                childrenCount={childrenCount}
                paymentBreakdown={paymentBreakdown}
                isTrialOffer={isTrialOffer}
                isTransfer={isTransfer}
                currentStep={currentStep}
                showPaymentSummary={false}
              />
            </div>
          </div>
        </Container>
      </main>
    </div>
  );
}

export default BookMembershipPage;
