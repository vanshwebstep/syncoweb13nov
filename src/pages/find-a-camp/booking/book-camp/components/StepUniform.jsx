import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, MapPin, Shirt, Search, Loader2 } from 'lucide-react';
import { getAddressesByPostcode } from '../../../../../utils/getAddressesByPostcode';

const AGE_BY_SIZE = {
    'S': '4–5 yrs',
    'M': '6–7 yrs',
    'L': '8–9 yrs',
    'XL': '10–12 yrs',
    'XXL': '13–14 yrs',
};

const SIZE_NAMES = {
    S: 'Small',
    M: 'Medium',
    L: 'Large',
    XL: 'X-Large',
    XXL: 'XX-Large',
};

const SIZES = [
    { id: 'S', label: 'S', age: '4–5 yrs' },
    { id: 'M', label: 'M', age: '6–7 yrs' },
    { id: 'L', label: 'L', age: '8–9 yrs' },
    { id: 'XL', label: 'XL', age: '10–12 yrs' },
    { id: 'XXL', label: 'XXL', age: '13–14 yrs' },
];

const getChildAge = (child) => {
    if (!child || typeof child === 'string') return null;
    if (child.age != null && !Number.isNaN(Number(child.age))) return Number(child.age);
    const dob = child.dob || child.dateOfBirth;
    if (dob) {
        const d = new Date(dob);
        if (!Number.isNaN(d.getTime())) {
            const diff = Date.now() - d.getTime();
            return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
        }
    }
    return null;
};

const sizeForAge = (age) => {
    if (age == null) return null;
    if (age <= 5) return 'S';
    if (age <= 7) return 'M';
    if (age <= 9) return 'L';
    if (age <= 12) return 'XL';
    return 'XXL';
};

const StepUniform = ({
    uniformChoice = 'existing',
    setUniformChoice,
    uniformSize = 'M',
    setUniformSize,
    deliveryAddress = {},
    setDeliveryAddress,
    selectedChild = '',
    selectedCamp = null,
    uniformProduct = null,
    isUniformLoading = false,
    showDeliveryAddress = false,
    onSizeGuide,
    onContinue,
    onBack,
}) => {
    const isNew = uniformChoice === 'new';
    const isExisting = uniformChoice === 'existing';
    const childName = (typeof selectedChild === 'string' && selectedChild) || selectedChild?.firstName || 'Leo';
    const childAge = getChildAge(selectedChild);

    const uniformTitle = uniformProduct?.title || 'Add the Samba uniform';
    const uniformDescription = uniformProduct?.description
        ? (uniformProduct.description.includes('Includes:')
            ? 'Shirt, shorts + socks'
            : uniformProduct.description.split('\n')[0])
        : 'Shirt, shorts + socks';

    const uniformPriceNum = uniformProduct?.price != null ? Number(uniformProduct.price) : 15;
    const uniformComparePriceNum = uniformProduct?.compareAtPrice != null ? Number(uniformProduct.compareAtPrice) : 32.99;
    const uniformImage = uniformProduct?.image || uniformProduct?.imageUrl || uniformProduct?.images?.[0] || '/Samba-connect-images/samba-uniform.png';

    const renderedSizes = Array.isArray(uniformProduct?.sizes) && uniformProduct.sizes.length > 0
        ? uniformProduct.sizes.map((s) => {
            const id = typeof s === 'string' ? s : s.size || s.id;
            return {
                id,
                label: id,
                age: AGE_BY_SIZE[id] || (typeof s === 'object' ? s.age : '') || '',
            };
        })
        : SIZES;

    const recommendedSize = sizeForAge(childAge);

    const [postcodeInput, setPostcodeInput] = useState(deliveryAddress?.postcode || '');
    const [addressLine, setAddressLine] = useState(deliveryAddress?.street || deliveryAddress?.line1 || '');
    const [cityLine, setCityLine] = useState(deliveryAddress?.city || '');
    const [buildingNumber, setBuildingNumber] = useState(deliveryAddress?.buildingNumber || '');
    const [addressLoading, setAddressLoading] = useState(false);
    const [addressError, setAddressError] = useState('');
    const [addressList, setAddressList] = useState([]);
    const [showAddressDropdown, setShowAddressDropdown] = useState(false);
    const [isEditingAddress, setIsEditingAddress] = useState(true);

    const handleAddressChange = (field, value) => {
        if (field === 'postcode') setPostcodeInput(value);
        if (field === 'street' || field === 'line1') setAddressLine(value);
        if (field === 'city') setCityLine(value);
        if (field === 'buildingNumber') setBuildingNumber(value);

        if (setDeliveryAddress) {
            setDeliveryAddress((prev) => ({
                ...(prev || {}),
                [field]: value,
            }));
        }
    };

    const handleFindAddress = async () => {
        const clean = (postcodeInput || '').trim();
        if (!clean) {
            setAddressError('Please enter a postcode');
            return;
        }
        setAddressLoading(true);
        setAddressError('');
        setShowAddressDropdown(false);
        try {
            const res = await getAddressesByPostcode(clean);
            if (res?.success && Array.isArray(res.addresses) && res.addresses.length > 0) {
                setAddressList(res.addresses);
                setShowAddressDropdown(true);
                setIsEditingAddress(false);
            } else {
                setAddressError(res?.message || 'No addresses found for this postcode.');
                setShowAddressDropdown(false);
                setIsEditingAddress(true);
            }
        } catch (err) {
            setAddressError(err?.message || 'Could not fetch addresses for this postcode.');
            setShowAddressDropdown(false);
            setIsEditingAddress(true);
        } finally {
            setAddressLoading(false);
        }
    };

    const handleSelectAddress = (addr) => {
        const street = addr.line1 || addr.address || '';
        const city = addr.city || '';
        const code = addr.postcode || postcodeInput;
        const bNo = addr.buildingNumber || '';
        setAddressLine(street);
        setCityLine(city);
        setPostcodeInput(code);
        setBuildingNumber(bNo);
        if (setDeliveryAddress) {
            setDeliveryAddress({
                buildingNumber: bNo,
                street,
                line1: street,
                city,
                postcode: code,
                country: 'GB',
            });
        }
        setShowAddressDropdown(false);
        setIsEditingAddress(false);
    };

    const handleSaveManualAddress = () => {
        if (setDeliveryAddress) {
            setDeliveryAddress({
                buildingNumber,
                street: addressLine,
                line1: addressLine,
                city: cityLine,
                postcode: postcodeInput,
                country: 'GB',
            });
        }
        setIsEditingAddress(false);
    };

    const campPillText = selectedCamp
        ? `${selectedCamp?.category || 'Holiday camp'} · ${selectedCamp?.venueName || selectedCamp?.name || '-'} · ${selectedCamp?.dates || '-'}`
        : 'Easter camp · Wimbledon · 6–9 Apr';

    return (
        <div className="pt-2 sm:pt-3">
            {/* Mobile Camp Pill Chip */}
            <div className="inline-flex sm:hidden items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#D9DEEF] text-[#042C89] text-[11px] font-bold mb-3">
                <MapPin size={12} className="shrink-0 text-[#00A6E3]" />
                <span>{campPillText}</span>
            </div>

            {/* Heading */}
            <div>
                <h1 className="text-[28px] sm:text-[38px] recline font-bold text-[#042C89] leading-tight block">
                    {childName ? `${childName}'s camp` : 'Camp'}
                </h1>
                <div className="text-[34px] sm:text-[46px] gasoek font-normal text-[#00D084] highlight-line leading-none inline-block mt-0.5 sm:mt-1">
                    uniform.
                </div>
                <p className="text-[12px] sm:text-[16px] text-[#797A88] font-bold mt-3 sm:mt-4 mb-5 sm:mb-6">
                    Every camper plays in Samba kit.
                </p>
            </div>

            {/* Options */}
            <div className="space-y-3 sm:space-y-4">
                {/* Option 1: Buy new kit */}
                <div
                    onClick={() => setUniformChoice?.('new')}
                    className={`p-4 sm:p-5 rounded-[20px] sm:rounded-[24px] transition-all cursor-pointer ${
                        isNew
                            ? 'bg-[#E6F4FB] border-2 border-[#042C89]'
                            : 'bg-white border border-[#D9DEEF] hover:border-[#B8C1DE]'
                    }`}
                >
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start min-w-0">
                            <div className="w-[64px] h-[84px] sm:w-[80px] sm:h-[100px] rounded-xl bg-white flex items-center justify-center p-1.5 shrink-0">
                                <img
                                    src={uniformImage}
                                    alt={uniformTitle}
                                    className="h-full w-auto object-contain"
                                />
                            </div>

                            <div className="ml-3 sm:ml-4 min-w-0 pt-0.5">
                                <span className="bg-[#FFDE14] inline-flex items-center w-max min-h-[22px] sm:min-h-[26px] text-[#042C89] text-[10px] sm:text-[11px] font-bold px-2.5 py-0.5 rounded-full mb-1.5 sm:mb-2">
                                    Compulsory
                                </span>
                                <h4 className="text-[14px] sm:text-[19px] font-bold text-[#042C89] leading-tight">
                                    {uniformTitle}
                                </h4>
                                <p className="text-[11px] sm:text-[14px] text-[#797A88] font-normal mt-0.5">
                                    {uniformDescription}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col items-end justify-between self-stretch shrink-0">
                            <div
                                className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center ${
                                    isNew
                                        ? 'bg-[#042C89] text-white'
                                        : 'border-2 border-[#D0D9EC] bg-transparent'
                                }`}
                            >
                                {isNew && <Check size={12} strokeWidth={3} />}
                            </div>

                            <div className="text-right mt-3">
                                <div className="text-[26px] sm:text-[36px] gasoek font-normal text-[#042C89] leading-none">
                                    £{Number.isInteger(uniformPriceNum) ? uniformPriceNum : uniformPriceNum.toFixed(2)}
                                </div>
                                {uniformComparePriceNum > 0 && (
                                    <div className="text-[10px] sm:text-[13px] font-bold text-[#797A88] line-through mt-1">
                                        £{uniformComparePriceNum.toFixed(2)}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Kit size section */}
                    {isNew && (
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-[#C9DDF0] cursor-default"
                        >
                            <div className="flex items-center justify-between mb-2.5 sm:mb-3">
                                <h5 className="text-[13px] sm:text-[15px] font-bold text-[#042C89]">
                                    Kit size
                                </h5>
                                <button
                                    type="button"
                                    onClick={() => onSizeGuide?.()}
                                    className="text-[12px] font-bold text-[#00A6E3] hover:underline cursor-pointer"
                                >
                                    Size guide
                                </button>
                            </div>

                            <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
                                {renderedSizes.map((s) => {
                                    const isSelected = uniformSize === s.id;
                                    return (
                                        <button
                                            key={s.id}
                                            type="button"
                                            onClick={() => setUniformSize && setUniformSize(s.id)}
                                            className={`py-2 sm:py-3 px-1 min-h-[60px] sm:min-h-[72px] rounded-xl sm:rounded-2xl text-center transition-all cursor-pointer ${
                                                isSelected
                                                    ? 'border-2 bg-[#E6F4FB] border-[#042C89]'
                                                    : 'border bg-white border-[#D9DEEF] hover:border-[#042C89]/40'
                                            }`}
                                        >
                                            <div
                                                className={`text-[13px] sm:text-[16px] leading-tight font-bold ${
                                                    isSelected ? 'text-[#042C89]' : 'text-[#282829] sm:text-[#042C89]'
                                                }`}
                                            >
                                                {s.label}
                                            </div>
                                            <div className="text-[9px] sm:text-[12px] font-medium text-[#797A88] mt-0.5 whitespace-nowrap">
                                                {s.age}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-2 mt-3 sm:mt-3.5">
                                <div className="text-[11px] sm:text-[13px] font-bold text-[#067A4B] leading-snug">
                                    {recommendedSize
                                        ? `Recommended for ${childName} (age ${childAge}): ${SIZE_NAMES[recommendedSize]}`
                                        : ''}
                                </div>
                                <div className="flex items-center gap-1.5 text-[11px] sm:text-[13px] font-bold text-[#282829] sm:text-[#042C89] shrink-0">
                                    <Shirt size={13} className="text-[#00A6E3] stroke-[2.5]" />
                                    <span>Handed to {childName} on day 1 of camp</span>
                                </div>
                            </div>

                            {/* Optional delivery address (hidden by default) */}
                            {showDeliveryAddress && (
                                <div className="pt-3 mt-3 border-t border-[#C9DDF0] space-y-3">
                                    <div className="flex items-center gap-2">
                                        <MapPin size={15} className="text-[#042C89]" />
                                        <h5 className="text-[13px] font-bold text-[#042C89]">
                                            Uniform delivery address
                                        </h5>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold text-[#042C89] uppercase tracking-wide">
                                            Search address by postcode
                                        </label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <MapPin className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                <input
                                                    type="text"
                                                    value={postcodeInput}
                                                    onChange={(e) => {
                                                        setPostcodeInput(e.target.value.toUpperCase());
                                                        setAddressError('');
                                                    }}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            handleFindAddress();
                                                        }
                                                    }}
                                                    placeholder="e.g. SW19 1NX"
                                                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#D9DEEF] bg-white text-[12px] font-medium text-[#042C89] uppercase outline-none focus:border-[#042C89] transition"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleFindAddress}
                                                disabled={addressLoading || !postcodeInput.trim()}
                                                className="h-10 px-4 rounded-xl bg-[#042C89] hover:bg-[#032066] disabled:opacity-50 text-white font-bold text-[11px] flex items-center gap-1.5 transition cursor-pointer shrink-0"
                                            >
                                                {addressLoading ? (
                                                    <>
                                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                        <span>Searching...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Search className="w-3.5 h-3.5" />
                                                        <span>Find address</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {showAddressDropdown && addressList.length > 0 && (
                                        <div className="bg-white rounded-xl border border-[#CBD5E1] p-3 shadow-md space-y-2">
                                            <div className="flex items-center justify-between">
                                                <p className="text-xs font-bold text-[#042C89]">
                                                    Select your address ({addressList.length} found):
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowAddressDropdown(false);
                                                        setIsEditingAddress(true);
                                                    }}
                                                    className="text-xs text-[#00A6E3] hover:underline font-bold cursor-pointer"
                                                >
                                                    Enter manually
                                                </button>
                                            </div>
                                            <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200">
                                                {addressList.map((addr, idx) => (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        onClick={() => handleSelectAddress(addr)}
                                                        className="w-full text-left px-3 py-2.5 hover:bg-[#EBF7FD] transition-colors text-xs font-medium text-[#1E1E2E] flex items-center justify-between group cursor-pointer"
                                                    >
                                                        <span className="truncate">{addr.address || `${addr.line1}, ${addr.city}`}</span>
                                                        <span className="text-[#00A6E3] font-bold opacity-0 group-hover:opacity-100 text-xs shrink-0 ml-2">
                                                            Select
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {addressError && (
                                        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-xs font-semibold flex items-center justify-between gap-2">
                                            <span>{addressError}</span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setAddressError('');
                                                    setIsEditingAddress(true);
                                                }}
                                                className="underline text-xs"
                                            >
                                                Enter manually
                                            </button>
                                        </div>
                                    )}

                                    {isEditingAddress && (
                                        <div className="space-y-3 pt-1">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-[11px] font-bold text-[#042C89] mb-1">
                                                        Building / House No.
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={buildingNumber}
                                                        onChange={(e) => handleAddressChange('buildingNumber', e.target.value)}
                                                        placeholder="e.g. Flat 4 or 12"
                                                        className="w-full h-10 px-3 rounded-xl border border-[#D9DEEF] bg-white text-[12px] font-medium text-[#042C89] outline-none focus:border-[#042C89] transition"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[11px] font-bold text-[#042C89] mb-1">
                                                        Street Address
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={addressLine}
                                                        onChange={(e) => handleAddressChange('street', e.target.value)}
                                                        placeholder="e.g. Pelham Road"
                                                        className="w-full h-10 px-3 rounded-xl border border-[#D9DEEF] bg-white text-[12px] font-medium text-[#042C89] outline-none focus:border-[#042C89] transition"
                                                    />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-[11px] font-bold text-[#042C89] mb-1">
                                                        City / Town
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={cityLine}
                                                        onChange={(e) => handleAddressChange('city', e.target.value)}
                                                        placeholder="e.g. London"
                                                        className="w-full h-10 px-3 rounded-xl border border-[#D9DEEF] bg-white text-[12px] font-medium text-[#042C89] outline-none focus:border-[#042C89] transition"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[11px] font-bold text-[#042C89] mb-1">
                                                        Postcode
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={postcodeInput}
                                                        onChange={(e) => handleAddressChange('postcode', e.target.value.toUpperCase())}
                                                        placeholder="e.g. SW19 1NX"
                                                        className="w-full h-10 px-3 rounded-xl border border-[#D9DEEF] bg-white text-[12px] font-medium text-[#042C89] outline-none focus:border-[#042C89] transition uppercase"
                                                    />
                                                </div>
                                            </div>
                                            <div className="flex justify-end pt-1">
                                                <button
                                                    type="button"
                                                    onClick={handleSaveManualAddress}
                                                    className="px-5 py-2 text-xs font-bold bg-[#042C89] text-white rounded-full hover:bg-[#032066] transition cursor-pointer"
                                                >
                                                    Save Address
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Option 2: Already have kit */}
                <div
                    onClick={() => setUniformChoice?.('existing')}
                    className={`p-3.5 sm:p-5 rounded-[20px] sm:rounded-[24px] transition-all cursor-pointer flex items-center justify-between ${
                        isExisting
                            ? 'bg-[#E8F6FD] border-2 border-[#042C89]'
                            : 'bg-white border border-[#D9DEEF] hover:border-[#B8C1DE]'
                    }`}
                >
                    <div className="flex gap-3 sm:gap-4 items-center min-w-0">
                        <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#EEF1F8] flex items-center justify-center shrink-0">
                            <Check size={14} strokeWidth={3} className="text-[#042C89]" />
                        </div>
                        <div className="min-w-0">
                            <h4 className="text-[12px] sm:text-[16px] font-bold text-[#042C89] leading-tight truncate">
                                I already have a Samba uniform
                            </h4>
                            <p className="text-[10px] sm:text-[13px] text-[#797A88] font-medium mt-0.5 truncate">
                                {childName ? `${childName} wears his own kit to camp` : 'Campers wear their own kit to camp'}
                            </p>
                        </div>
                    </div>

                    <div
                        className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center shrink-0 ${
                            isExisting
                                ? 'bg-[#042C89] text-white'
                                : 'border-2 border-[#D0D9EC] bg-transparent'
                        }`}
                    >
                        {isExisting && <Check size={12} strokeWidth={3} />}
                    </div>
                </div>
            </div>

            {/* Footer actions */}
            <div className="border-t border-[#E4E9F4] pt-5 sm:pt-7 mt-6 sm:mt-8 flex items-center justify-between gap-4">
                <button
                    type="button"
                    onClick={onBack}
                    className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-[#042C89] hover:underline cursor-pointer"
                >
                    <ArrowLeft size={14} strokeWidth={2.5} />
                    <span>Back</span>
                </button>

                <button
                    type="button"
                    onClick={onContinue}
                    className="w-full sm:w-[280px] min-h-[48px] sm:min-h-[54px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#042C89] hover:bg-[#032066] text-white text-[15px] sm:text-[17px] font-bold transition-all shadow-xs cursor-pointer"
                >
                    <span>Continue</span>
                    <ArrowRight size={16} strokeWidth={2.5} />
                </button>
            </div>
        </div>
    );
};

export default StepUniform;