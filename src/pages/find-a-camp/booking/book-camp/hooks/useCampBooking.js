import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { showSuccess, showError } from '../../../../../utils/swalHelper';
import {
    fetchHolidayCampById,
    bookHolidayCamp,
    applyHolidayDiscount,
    createHolidayWaitingList,
    fetchHolidayUniformProduct
} from '../../../../../services/venueService';

export const BASE_CAMP_PRICE = 99.0;
export const UNIFORM_PRICE = 15.0;
export const MEMBER_CREDIT = 20.0;

export const useCampBooking = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const isBookedUrl = location.pathname.includes('/booked');
    const isBookingUrl = location.pathname.includes('/booking') || location.pathname.includes('/book-camp');

    // Modes: 'listing' | 'booking' | 'booked'
    const [viewMode, setViewMode] = useState(
        isBookedUrl ? 'booked' : isBookingUrl ? 'booking' : 'listing'
    );
    const [bookingStep, setBookingStep] = useState(1); // 1: Who's coming, 2: Uniform, 3: Check & pay
    const [listTab, setListTab] = useState('list'); // 'list' | 'map'

    // Selected Camp & Details
    const [selectedCamp, setSelectedCamp] = useState(() => {
        if (location.state?.selectedCamp) return location.state.selectedCamp;
        try {
            const saved = sessionStorage.getItem('holiday_camp_selected');
            return saved ? JSON.parse(saved) : null;
        } catch (_) {
            return null;
        }
    });

    const [campDetails, setCampDetails] = useState(() => {
        if (location.state?.campDetails) return location.state.campDetails;
        try {
            const saved = sessionStorage.getItem('holiday_camp_details');
            return saved ? JSON.parse(saved) : null;
        } catch (_) {
            return null;
        }
    });

    // Booking state
    const [selectedChild, setSelectedChild] = useState('');
    const [uniformChoice, setUniformChoice] = useState('existing'); // 'existing' | 'new'
    const [uniformSize, setUniformSize] = useState('M');
    const [deliveryAddress, setDeliveryAddress] = useState(() => {
        try {
            const pData = JSON.parse(localStorage.getItem("parentData") || "{}");
            return {
                buildingNumber: pData.buildingNumber || pData.houseNumber || "",
                line1: pData.line1 || pData.address || pData.street || "",
                street: pData.street || pData.line1 || pData.address || "",
                city: pData.city || "",
                postcode: pData.postcode || pData.postal_code || pData.postalCode || "",
                country: "GB",
            };
        } catch (_) {
            return {
                buildingNumber: "",
                line1: "",
                street: "",
                city: "",
                postcode: "",
                country: "GB",
            };
        }
    });

    // Dynamic payment state
    const [paymentData, setPaymentData] = useState(() => {
        try {
            const pData = JSON.parse(localStorage.getItem("parentData") || "{}");
            const fullName = `${pData.firstName || ''} ${pData.lastName || ''}`.trim();
            const addr = pData.line1 || pData.address || pData.street || "";
            return {
                nameOnCard: fullName,
                cardNumber: "",
                expiryDate: "",
                securityCode: "",
                billingAddress: addr,
                line1: addr,
                city: pData.city || "",
                postcode: pData.postcode || pData.postal_code || pData.postalCode || "",
            };
        } catch (_) {
            return {
                nameOnCard: "",
                cardNumber: "",
                expiryDate: "",
                securityCode: "",
                billingAddress: "",
                line1: "",
                city: "",
                postcode: "",
            };
        }
    });

    // Auto-recommend uniform size based on selected child's age
    useEffect(() => {
        const childAge = Number(selectedChild?.age) || 6;
        if (childAge <= 5) setUniformSize('S');
        else if (childAge <= 7) setUniformSize('M');
        else if (childAge <= 9) setUniformSize('L');
        else if (childAge <= 12) setUniformSize('XL');
        else setUniformSize('XXL');
    }, [selectedChild]);

    const [agreedTerms, setAgreedTerms] = useState(true);
    const [photoConsent, setPhotoConsent] = useState(false);
    const [discountCode, setDiscountCode] = useState('');
    const [appliedDiscount, setAppliedDiscount] = useState(null);
    const [isDiscountLoading, setIsDiscountLoading] = useState(false);
    const [isWaitlistModalOpen, setIsWaitlistModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Uniform product fetched from GET /api/open/book-holiday-camp/uniform-product
    const [uniformProduct, setUniformProduct] = useState(null);
    const [isUniformLoading, setIsUniformLoading] = useState(false);

    useEffect(() => {
        let isMounted = true;
        setIsUniformLoading(true);
        fetchHolidayUniformProduct()
            .then((data) => {
                if (isMounted && data) {
                    setUniformProduct(data);
                }
            })
            .catch((err) => {
                console.warn('[useCampBooking] Could not fetch holiday uniform product:', err);
            })
            .finally(() => {
                if (isMounted) setIsUniformLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    // Pricing
    const basePrice = selectedCamp?.price != null ? Number(selectedCamp.price) : BASE_CAMP_PRICE;
    const uniformPrice = uniformChoice === 'new' ? Number(uniformProduct?.price ?? UNIFORM_PRICE) : 0.0;
    const memberCredit = MEMBER_CREDIT;

    // Derived discount amount
    const discountAmount = appliedDiscount?.data?.discountAmount ??
        appliedDiscount?.data?.discount ??
        appliedDiscount?.data?.finalPrice ??
        appliedDiscount?.discountAmount ??
        appliedDiscount?.discount ??
        (appliedDiscount?.data?.percentage ? (basePrice * Number(appliedDiscount.data.percentage)) / 100 : 0);

    const discountVal = Number(discountAmount || 0);
    const totalToday = Math.max(0, basePrice + uniformPrice - memberCredit - discountVal);

    const handleStartBooking = async (camp, group) => {
        if (camp) {
            const selectedClass = group || camp.groups?.[0] || null;
            const updatedCamp = {
                ...camp,
                selectedGroup: selectedClass,
                classId: selectedClass?.id || selectedClass?.classId,
                className: selectedClass?.label,
                groupAge: selectedClass?.age,
                time: selectedClass?.time || camp.time,
                price: camp.price != null ? Number(camp.price) : BASE_CAMP_PRICE,
            };
            setSelectedCamp(updatedCamp);
            try {
                sessionStorage.setItem('holiday_camp_selected', JSON.stringify(updatedCamp));
            } catch (_) {}

            const campId = camp.venueId || camp.id;
            if (campId) {
                try {
                    const details = await fetchHolidayCampById(campId);
                    if (details) {
                        setCampDetails(details);
                        try {
                            sessionStorage.setItem('holiday_camp_details', JSON.stringify(details));
                        } catch (_) {}
                    }
                } catch (err) {
                    console.warn(`Could not load details for camp ${campId}:`, err);
                }
            }
        }
        setBookingStep(1);
        setViewMode('booking');
        navigate('/find-a-camp/book-camp');
    };

    /**
     * Hit POST /api/parent/holiday/book-a-camp with dynamic payload
     */
    const handleConfirmPayment = async () => {
        setIsSubmitting(true);
        try {
            let parentData = {};
            try {
                parentData = JSON.parse(localStorage.getItem("parentData") || "{}") || {};
            } catch {
                parentData = {};
            }

            // Extract child details
            const childName = (typeof selectedChild === 'string' ? selectedChild : selectedChild?.name) || 'Child';
            const nameParts = childName.trim().split(' ');
            const firstName = selectedChild?.firstName || nameParts[0] || 'Child';
            const lastName = selectedChild?.lastName || (nameParts.length > 1 ? nameParts.slice(1).join(' ') : (parentData.lastName || ''));

            const isNewUniform = uniformChoice === 'new';

            const namePartsOnCard = (paymentData?.nameOnCard || `${parentData.firstName || ''} ${parentData.lastName || ''}`).trim().split(' ');
            const cardFirst = namePartsOnCard[0] || parentData.firstName || "";
            const cardLast = namePartsOnCard.length > 1 ? namePartsOnCard.slice(1).join(' ') : (parentData.lastName || "");

            const cleanCardNum = (paymentData?.cardNumber || "").replace(/\s/g, "");
            const cleanExpiry = (paymentData?.expiryDate || "").replace(/\s|\//g, "");
            const cleanCvc = (paymentData?.securityCode || paymentData?.cvc || "").trim();

            // Validate card payment details
            if (!paymentData?.nameOnCard?.trim()) {
                showError("Payment Details Required", "Please enter the name on your card.");
                setIsSubmitting(false);
                return;
            }
            if (!cleanCardNum || cleanCardNum.length < 15) {
                showError("Payment Details Required", "Please enter a valid card number.");
                setIsSubmitting(false);
                return;
            }
            if (!cleanExpiry || cleanExpiry.length < 4) {
                showError("Payment Details Required", "Please enter a valid card expiry date (MM / YY).");
                setIsSubmitting(false);
                return;
            }
            if (!cleanCvc || cleanCvc.length < 3) {
                showError("Payment Details Required", "Please enter the 3-digit security code (CVC).");
                setIsSubmitting(false);
                return;
            }

            const billingLine1 = (paymentData?.line1 || deliveryAddress?.street || deliveryAddress?.line1 || parentData.address || parentData.line1 || 'High Street').trim();
            const billingCity = (paymentData?.city || deliveryAddress?.city || parentData.city || 'London').trim();
            const billingPostcode = (paymentData?.postcode || deliveryAddress?.postcode || parentData.postcode || 'SW19 1NX').trim();

            const parentFirst = parentData.firstName || parentData.parentFirstName || cardFirst || "Parent";
            const parentLast = parentData.lastName || parentData.parentLastName || cardLast || "Guardian";
            const parentEmail = parentData.email || parentData.parentEmail || localStorage.getItem("parentEmail") || "sarah@email.com";
            const parentPhone = parentData.phone || parentData.phoneNumber || parentData.parentPhoneNumber || localStorage.getItem("parentPhone") || "07700900123";

            const uniformCost = isNewUniform ? Number(uniformProduct?.price ?? 15) : 0;

            // Construct payload according to backend specification
            const payload = {
                venueId: Number(selectedCamp?.venueId || selectedCamp?.id || 1),
                holidayCampId: Number(selectedCamp?.holidayCampId || selectedCamp?.holidayCamps?.[0]?.id || 1),
                paymentPlanId: Number(selectedCamp?.paymentPlanId || selectedCamp?.paymentGroups?.[0]?.holidayPaymentPlans?.[0]?.id || selectedCamp?.holidayPaymentPlans?.[0]?.id || 1),
                totalStudents: 1,
                includeUniform: isNewUniform,
                uniformAmount: uniformCost,
                uniformProductId: isNewUniform ? (uniformProduct?.id || null) : null,
                uniformOption: isNewUniform ? 'add_uniform' : 'existing_uniform',
                uniformSize: isNewUniform ? uniformSize : null,
                discountCode: discountCode?.trim() || null,
                discountId: appliedDiscount?.data?.id || appliedDiscount?.id || null,
                students: [
                    {
                        studentFirstName: firstName,
                        studentLastName: lastName,
                        dateOfBirth: selectedChild?.dateOfBirth || selectedChild?.dob || "2018-01-01",
                        age: Number(selectedChild?.age) || 6,
                        gender: selectedChild?.gender || "male",
                        medicalInformation: selectedChild?.medicalInformation || selectedChild?.medicalInfo || "NA",
                        classScheduleId: Number(selectedCamp?.classId || selectedCamp?.selectedGroup?.id || selectedCamp?.classes?.[0]?.id || 1),
                        size: isNewUniform ? uniformSize : (selectedChild?.size || "M"),
                    }
                ],
                parents: [
                    {
                        parentFirstName: parentFirst,
                        parentLastName: parentLast,
                        parentEmail: parentEmail,
                        parentPhoneNumber: parentPhone,
                        relationToChild: parentData.relationToChild || "Parent",
                        howDidYouHear: parentData.howDidYouHear || "Online",
                    }
                ],
                emergency: {
                    emergencyFirstName: parentData.emergencyFirstName || parentFirst,
                    emergencyLastName: parentData.emergencyLastName || parentLast,
                    emergencyPhoneNumber: parentData.emergencyPhoneNumber || parentPhone,
                    emergencyRelation: parentData.emergencyRelation || "Parent",
                },
                payment: {
                    firstName: cardFirst,
                    lastName: cardLast,
                    email: parentEmail,
                    cardNumber: cleanCardNum,
                    expiryDate: cleanExpiry,
                    securityCode: cleanCvc,
                    billingAddress: `${billingLine1}, ${billingCity} ${billingPostcode}`.trim(),
                    line1: billingLine1,
                    city: billingCity,
                    postcode: billingPostcode,
                },
                uniformDeliveryAddress: {
                    buildingNumber: deliveryAddress?.buildingNumber || "1",
                    line1: deliveryAddress?.line1 || deliveryAddress?.street || billingLine1,
                    city: deliveryAddress?.city || billingCity,
                    postcode: deliveryAddress?.postcode || billingPostcode,
                    country: deliveryAddress?.country || "GB",
                }
            };

            const result = await bookHolidayCamp(payload);
            showSuccess(
                "Booking Successful!",
                result?.message || "Holiday camp booked successfully"
            );
            setViewMode('booked');
            navigate('/find-a-camp/booked');
        } catch (error) {
            console.error("book-a-camp error:", error);
            showError("Booking Failed", error?.message || "Failed to book holiday camp");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePrevStep = () => {
        if (bookingStep > 1) {
            setBookingStep(bookingStep - 1);
        } else {
            setViewMode('listing');
            navigate('/find-a-camp');
        }
    };

    const handleApplyDiscount = async () => {
        if (!discountCode || !discountCode.trim()) {
            showError('Discount Code Required', 'Please enter a discount code.');
            return;
        }
        setIsDiscountLoading(true);
        try {
            const result = await applyHolidayDiscount({
                code: discountCode.trim(),
                price: Number(basePrice) || 35
            });

            if (result && result.status !== false) {
                setAppliedDiscount(result);
                showSuccess('Discount Applied!', result?.message || 'Discount has been applied to your booking.');
            } else {
                setAppliedDiscount(null);
                showError('Invalid Discount', result?.message || result?.error || 'Invalid discount code.');
            }
        } catch (err) {
            console.error('Holiday discount error:', err);
            setAppliedDiscount(null);
            showError('Discount Error', err?.message || 'Failed to apply discount code.');
        } finally {
            setIsDiscountLoading(false);
        }
    };

    return {
        viewMode,
        setViewMode,
        bookingStep,
        setBookingStep,
        listTab,
        setListTab,
        selectedCamp,
        setSelectedCamp,
        campDetails,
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
        setAppliedDiscount,
        isDiscountLoading,
        discountAmount: discountVal,
        isWaitlistModalOpen,
        setIsWaitlistModalOpen,
        isSubmitting,
        uniformProduct,
        isUniformLoading,
        basePrice,
        uniformPrice,
        memberCredit,
        totalToday,
        handleStartBooking,
        handleConfirmPayment,
        handlePrevStep,
        handleApplyDiscount,
    };
};

export default useCampBooking;
