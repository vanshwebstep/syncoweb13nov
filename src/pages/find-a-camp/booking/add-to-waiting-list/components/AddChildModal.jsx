import React, { useState } from 'react';
import { X } from 'lucide-react';
import Select from 'react-select';
import Loader from '../../../../../components/Loader';

const genderOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
];

const formatDOBInput = (raw = '') => {
    let digits = raw.replace(/\D/g, '').slice(0, 8);
    if (digits.length > 2 && digits.length <= 4) digits = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    else if (digits.length > 4) digits = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    return digits;
};

const calcAge = (dob) => {
    if (!dob || dob.length !== 10) return '';
    const [d, m, y] = dob.split('/').map(Number);
    const dobDate = new Date(y, m - 1, d);
    const isValid = dobDate.getDate() === d && dobDate.getMonth() === m - 1 && dobDate.getFullYear() === y;
    if (!isValid) return '';
    const today = new Date();
    let age = today.getFullYear() - y;
    const md = today.getMonth() - (m - 1);
    if (md < 0 || (md === 0 && today.getDate() < d)) age--;
    return age >= 0 && age <= 100 ? age : '';
};

export const AddChildModal = ({ isOpen, onClose, onSave, isSaving = false }) => {
    const [form, setForm] = useState({
        studentFirstName: '',
        studentLastName: '',
        dob: '',
        gender: '',
        medicalInfo: '',
    });
    const [errors, setErrors] = useState({});

    if (!isOpen) return null;

    const validate = () => {
        const errs = {};
        if (!form.studentFirstName.trim()) errs.studentFirstName = 'Required';
        if (!form.studentLastName.trim()) errs.studentLastName = 'Required';
        if (!form.dob) {
            errs.dob = 'Required';
        } else if (form.dob.length !== 10 || calcAge(form.dob) === '') {
            errs.dob = 'Enter valid date (DD/MM/YYYY)';
        }
        if (!form.gender) errs.gender = 'Required';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSave = (e) => {
        e.preventDefault();
        if (!validate()) return;
        onSave({
            studentFirstName: form.studentFirstName.trim(),
            studentLastName: form.studentLastName.trim(),
            dob: form.dob,
            age: calcAge(form.dob),
            gender: form.gender,
            medicalInfo: form.medicalInfo.trim() || 'None',
        });
    };

    const inputClass = (hasErr) =>
        `w-full font-inherit text-[14px] border rounded-[10px] px-3.5 py-2.5 focus:outline-none focus:ring-2 transition-colors ${hasErr
            ? 'border-[#e53e3e] focus:ring-[#e53e3e]/30 bg-[#fff5f5]'
            : 'border-[#e7ebf1] focus:ring-[#3b7df6]'
        }`;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[9999] flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
            <div
                className="bg-white rounded-3xl w-full max-w-[560px] shadow-2xl relative flex flex-col max-h-[90vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex justify-between items-center px-6 py-4.5 border-b border-[#042C89]/10">
                    <div>
                        <span className="text-[11px] uppercase tracking-wider text-[#3b7df6] font-bold">New Child Profile</span>
                        <h2 className="text-[19px] font-bold text-gray-900 leading-tight">Add a new child</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 hover:bg-gray-100 rounded-full transition-colors focus:outline-none cursor-pointer"
                    >
                        <X className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[13px] font-semibold mb-1 text-gray-700">First name</label>
                            <input
                                className={inputClass(!!errors.studentFirstName)}
                                value={form.studentFirstName}
                                onChange={(e) => {
                                    setForm((f) => ({ ...f, studentFirstName: e.target.value }));
                                    if (errors.studentFirstName) setErrors((errs) => ({ ...errs, studentFirstName: '' }));
                                }}
                                placeholder="Enter first name"
                            />
                            {errors.studentFirstName && <p className="text-[11px] text-[#e53e3e] mt-1">{errors.studentFirstName}</p>}
                        </div>

                        <div>
                            <label className="block text-[13px] font-semibold mb-1 text-gray-700">Last name</label>
                            <input
                                className={inputClass(!!errors.studentLastName)}
                                value={form.studentLastName}
                                onChange={(e) => {
                                    setForm((f) => ({ ...f, studentLastName: e.target.value }));
                                    if (errors.studentLastName) setErrors((errs) => ({ ...errs, studentLastName: '' }));
                                }}
                                placeholder="Enter last name"
                            />
                            {errors.studentLastName && <p className="text-[11px] text-[#e53e3e] mt-1">{errors.studentLastName}</p>}
                        </div>

                        <div>
                            <label className="block text-[13px] font-semibold mb-1 text-gray-700">Date of birth</label>
                            <input
                                className={inputClass(!!errors.dob)}
                                value={form.dob}
                                onChange={(e) => {
                                    const formatted = formatDOBInput(e.target.value);
                                    setForm((f) => ({ ...f, dob: formatted }));
                                    if (errors.dob) setErrors((errs) => ({ ...errs, dob: '' }));
                                }}
                                placeholder="DD/MM/YYYY"
                                inputMode="numeric"
                                maxLength={10}
                            />
                            {errors.dob && <p className="text-[11px] text-[#e53e3e] mt-1">{errors.dob}</p>}
                        </div>

                        <div>
                            <label className="block text-[13px] font-semibold mb-1 text-gray-700">Age (auto)</label>
                            <input
                                className="w-full font-inherit text-[14px] border border-[#e7ebf1] bg-[#f4f6f9] text-[#6b7685] rounded-[10px] px-3.5 py-2.5 cursor-not-allowed"
                                value={calcAge(form.dob)}
                                placeholder="Auto calculated"
                                disabled
                                readOnly
                            />
                        </div>

                        <div>
                            <label className="block text-[13px] font-semibold mb-1 text-gray-700">Gender</label>
                            <Select
                                options={genderOptions}
                                value={genderOptions.find((o) => o.value === form.gender) || null}
                                placeholder="Select gender"
                                onChange={(opt) => {
                                    setForm((f) => ({ ...f, gender: opt?.value || '' }));
                                    if (errors.gender) setErrors((errs) => ({ ...errs, gender: '' }));
                                }}
                            />
                            {errors.gender && <p className="text-[11px] text-[#e53e3e] mt-1">{errors.gender}</p>}
                        </div>

                        <div>
                            <label className="block text-[13px] font-semibold mb-1 text-gray-700">Medical information</label>
                            <input
                                className={inputClass(false)}
                                value={form.medicalInfo}
                                onChange={(e) => setForm((f) => ({ ...f, medicalInfo: e.target.value }))}
                                placeholder="e.g. Asthma, None"
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="px-6 py-2.5 rounded-xl bg-[#3b7df6] hover:bg-[#2f6ae0] text-white text-sm font-semibold transition flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-60"
                        >
                            {isSaving && <Loader inline size="w-4 h-4" />}
                            <span>Add Child</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddChildModal;
