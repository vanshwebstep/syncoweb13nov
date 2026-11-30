import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import useCampBooking from './hooks/useCampBooking';
import { BookingHeader } from '../../../BookingFlow/components/BookingHeader';
import { Container } from '../../../../components/common/Container';
import BookingProgress from './components/BookingProgress';
import BookingSidebar from './components/BookingSidebar';
import StepChildrenCount from './components/StepChildrenCount';
import StepWhoIsComing from './components/StepWhoIsComing';
import StepUniform from './components/StepUniform';
import StepAboutYou from './components/StepAboutYou';
import { fetchHolidayCampById, registerWithDraft } from '../../../../services/venueService';
import { showSuccess, showError } from '../../../../utils/swalHelper';
import './styles/book-camp.css';

const createEmptyChild = () => ({
    firstName: '',
    lastName: '',
    dd: '',
    mm: '',
    yyyy: '',
    age: null,
    ageGroup: '',
    gender: '',
    hasMedical: false,
    medicalInformation: 'no',
    classScheduleId: 1,
});

export const BookCamp = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const isBookedRoute = location.pathname.includes('/booked');

    const {
        viewMode,
        bookingStep,
        setBookingStep,
        selectedCamp,
        setSelectedCamp,
        campDetails,
        setCampDetails,
        selectedChild,
        setSelectedChild,
        uniformChoice,
        setUniformChoice,
        uniformSize,
        setUniformSize,
        deliveryAddress,
        setDeliveryAddress,
        paymentData,
        setPaymentData,
        agreedTerms,
        setAgreedTerms,
        photoConsent,
        setPhotoConsent,
        discountCode,
        setDiscountCode,
        appliedDiscount,
        isDiscountLoading,
        isSubmitting,
        uniformProduct,
        isUniformLoading,
        uniformPrice,
        totalToday,
        handleConfirmPayment,
        handleApplyDiscount,
    } = useCampBooking();

    const [childrenCount, setChildrenCount] = useState(1);
    const [childrenList, setChildrenList] = useState([createEmptyChild()]);
    const [parentData, setParentData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        loginEmail: '',
        phone: '',
        relation: 'Mum',
        howDidYouHear: '',
        password: '',
    });
    const [isRegistering, setIsRegistering] = useState(false);

    // Load camp by ?campId= if refreshed
    useEffect(() => {
        const paramCampId = searchParams.get('campId') || location.state?.campId;
        if (!selectedCamp && paramCampId && !isBookedRoute) {
            fetchHolidayCampById(paramCampId)
                .then((data) => {
                    if (data) {
                        setSelectedCamp?.(data);
                        setCampDetails?.(data);
                    }
                })
                .catch(() => {
                    navigate('/find-a-camp', { replace: true });
                });
        } else if (!selectedCamp && !paramCampId && !isBookedRoute) {
            const timer = setTimeout(() => {
                navigate('/find-a-camp', { replace: true });
            }, 600);
            return () => clearTimeout(timer);
        }
    }, [selectedCamp, searchParams, location.state?.campId, isBookedRoute, navigate, setSelectedCamp, setCampDetails]);

    // Sync first child into selectedChild for uniform/payment hooks
    useEffect(() => {
        const first = childrenList[0];
        if (first?.firstName) {
            setSelectedChild({
                ...first,
                name: `${first.firstName} ${first.lastName || ''}`.trim(),
            });
        }
    }, [childrenList, setSelectedChild]);

    const handleSelectChildrenCount = (count) => {
        setChildrenCount(count);
        setChildrenList((prev) => {
            if (count === prev.length) return prev;
            if (count < prev.length) return prev.slice(0, count);
            const extras = Array.from({ length: count - prev.length }, () => createEmptyChild());
            return [...prev, ...extras];
        });
    };

    const handleStepBack = () => {
        if (bookingStep > 1) {
            setBookingStep(bookingStep - 1);
        } else {
            navigate('/find-a-camp');
        }
    };

    const handleFinishOnParentDashboard = async () => {
        if (isRegistering) return;
        setIsRegistering(true);
        const portalTab = window.open('', '_blank');

        try {
            const venueId = Number(selectedCamp?.venueId || selectedCamp?.id || 1);
            const holidayCampId = Number(selectedCamp?.holidayCampId || selectedCamp?.holidayCamps?.[0]?.id || selectedCamp?.id || 1);
            const paymentPlanId = Number(
                selectedCamp?.paymentPlanId ||
                selectedCamp?.paymentGroups?.[0]?.holidayPaymentPlans?.[0]?.id ||
                selectedCamp?.holidayPaymentPlans?.[0]?.id ||
                1
            );

            const firstName = parentData.firstName?.trim() || '';
            const lastName = parentData.lastName?.trim() || '';
            const email = (parentData.loginEmail || parentData.email || '').trim().toLowerCase();
            const phoneNumber = String(parentData.phone || '').trim();
            const password = parentData.password || '';
            const relationToChild = parentData.relation || 'Mum';
            const howDidYouHear = parentData.howDidYouHear || 'Google';

            const students = childrenList.map((child) => ({
                studentFirstName: child.firstName?.trim() || '',
                studentLastName: child.lastName?.trim() || '',
                dateOfBirth: child.dateOfBirth || child.dob || '',
                age: Number(child.age) || 6,
                gender: child.gender || 'Male',
                medicalInformation: child.hasMedical
                    ? (child.medicalInformation?.trim() || 'Yes')
                    : (child.medicalInformation || 'None'),
                classScheduleId: Number(
                    child.classScheduleId ||
                    selectedCamp?.classId ||
                    selectedCamp?.selectedGroup?.id ||
                    selectedCamp?.classes?.[0]?.id ||
                    1
                ),
            }));

            const isNewUniform = uniformChoice === 'new';
            const uniformCost = isNewUniform ? Number(uniformProduct?.price ?? 15) : 0;

            const payload = {
                redirectedFrom: 'public_website',
                redirectFor: 'holiday_camp',
                account: {
                    firstName,
                    lastName,
                    email,
                    phoneNumber,
                    password,
                },
                draft: {
                    venueId,
                    holidayCampId,
                    paymentPlanId,
                    totalStudents: students.length,
                    includeUniform: isNewUniform,
                    uniformOption: isNewUniform ? 'add_uniform' : 'existing_uniform',
                    uniformSize: isNewUniform ? uniformSize : null,
                    uniformAmount: uniformCost,
                    uniformProductId: isNewUniform ? (uniformProduct?.id || null) : null,
                    uniformDeliveryAddress: isNewUniform ? {
                        buildingNumber: deliveryAddress?.buildingNumber || '',
                        line1: deliveryAddress?.line1 || deliveryAddress?.street || '',
                        city: deliveryAddress?.city || '',
                        postcode: deliveryAddress?.postcode || '',
                        country: deliveryAddress?.country || 'GB',
                    } : null,
                    students,
                    parents: [
                        {
                            parentFirstName: firstName,
                            parentLastName: lastName,
                            parentEmail: email,
                            parentPhoneNumber: phoneNumber,
                            relationToChild,
                            howDidYouHear,
                        },
                    ],
                    emergency: {
                        emergencyFirstName: firstName,
                        emergencyLastName: lastName,
                        emergencyPhoneNumber: phoneNumber,
                        emergencyRelation: relationToChild,
                    },
                },
            };

            const result = await registerWithDraft(payload);
            const redirectUrl = result?.redirectUrl || result?.data?.redirectUrl;

            if (!redirectUrl) {
                throw new Error('Registration succeeded, but no redirectUrl was returned by the server.');
            }

            showSuccess('Account created!', 'Opening Samba Connect in a new tab to complete your booking...');
            if (portalTab && !portalTab.closed) {
                portalTab.opener = null;
                portalTab.location.href = redirectUrl;
            } else {
                window.open(redirectUrl, '_blank', 'noopener,noreferrer');
            }
        } catch (error) {
            if (portalTab && !portalTab.closed) {
                portalTab.close();
            }
            console.error('register-with-draft error:', error);
            showError('Registration Failed', error?.message || 'Unable to create your account. Please check your details and try again.');
        } finally {
            setIsRegistering(false);
        }
    };

    const firstChildName = childrenList[0]?.firstName?.trim() || 'your child';

    // RENDER: BOOKING STEPPER (A1 -> A2 -> A2b -> A3)
    return (
        <div className="min-h-screen bg-[#F9FBFE]">
            <BookingHeader onExit={() => navigate('/find-a-camp')} />

            <Container className="py-6 sm:py-8 lg:py-10 animate-fadeIn">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_360px] gap-8 xl:gap-12 items-start">
                    {/* LEFT COLUMN: Progress & Current Step */}
                    <div className="space-y-6">
                        <BookingProgress bookingStep={bookingStep} totalSteps={4} onPrevStep={handleStepBack} />

                        {bookingStep === 1 && (
                            <StepChildrenCount
                                childrenCount={childrenCount}
                                onSelectCount={handleSelectChildrenCount}
                                onContinue={() => setBookingStep(2)}
                                onBack={handleStepBack}
                            />
                        )}

                        {bookingStep === 2 && (
                            <StepWhoIsComing
                                childrenList={childrenList}
                                setChildrenList={setChildrenList}
                                selectedCamp={selectedCamp}
                                onContinue={() => setBookingStep(3)}
                                onBack={handleStepBack}
                            />
                        )}

                        {bookingStep === 3 && (
                            <StepUniform
                                uniformChoice={uniformChoice}
                                setUniformChoice={setUniformChoice}
                                uniformSize={uniformSize}
                                setUniformSize={setUniformSize}
                                deliveryAddress={deliveryAddress}
                                setDeliveryAddress={setDeliveryAddress}
                                showDeliveryAddress={true}
                                selectedChild={selectedChild}
                                selectedCamp={selectedCamp}
                                uniformProduct={uniformProduct}
                                isUniformLoading={isUniformLoading}
                                onContinue={() => setBookingStep(4)}
                                onBack={handleStepBack}
                            />
                        )}

                        {bookingStep === 4 && (
                            <StepAboutYou
                                parentData={parentData}
                                setParentData={setParentData}
                                childName={firstChildName}
                                isSubmitting={isRegistering}
                                onContinue={handleFinishOnParentDashboard}
                                onBack={handleStepBack}
                            />
                        )}
                    </div>

                    {/* RIGHT COLUMN: Camp Summary Sidebar */}
                    <div className="hidden lg:block pt-0 sticky top-6">
                        <BookingSidebar
                            bookingStep={bookingStep}
                            selectedChild={selectedChild}
                            childrenList={childrenList}
                            uniformChoice={uniformChoice}
                            uniformSize={uniformSize}
                            uniformPrice={uniformPrice}
                            uniformProduct={uniformProduct}
                            totalToday={totalToday}
                            selectedCamp={selectedCamp}
                            campDetails={campDetails}
                        />
                    </div>
                </div>
            </Container>

        </div>
    );
};

export default BookCamp;
