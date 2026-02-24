"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { usePatientSocket, PatientFormData } from "@/hooks/usePatientSocket";
import FormField from "@/components/FormField";

const GENDER_OPTIONS = [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "other", label: "Other" },
    { value: "prefer_not_to_say", label: "Prefer not to say" },
];

const LANGUAGE_OPTIONS = [
    { value: "english", label: "English" },
    { value: "thai", label: "Thai" },
    { value: "chinese", label: "Chinese" },
    { value: "japanese", label: "Japanese" },
    { value: "korean", label: "Korean" },
    { value: "spanish", label: "Spanish" },
    { value: "french", label: "French" },
    { value: "arabic", label: "Arabic" },
    { value: "hindi", label: "Hindi" },
    { value: "other", label: "Other" },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[\d\s\-+().]{7,20}$/;

export default function PatientPage() {
    const { isConnected, sendUpdate, sendSubmit } = usePatientSocket();
    const [submitted, setSubmitted] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    const [form, setForm] = useState<PatientFormData>({
        firstName: "",
        middleName: "",
        lastName: "",
        dateOfBirth: "",
        gender: "",
        phoneNumber: "",
        email: "",
        address: "",
        preferredLanguage: "",
        nationality: "",
        emergencyContactName: "",
        emergencyContactRelationship: "",
        religion: "",
    });

    // Debounce ref
    const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

    const validate = useCallback(
        (data: PatientFormData): Record<string, string> => {
            const e: Record<string, string> = {};
            if (!data.firstName?.trim()) e.firstName = "First name is required";
            if (!data.lastName?.trim()) e.lastName = "Last name is required";
            if (!data.dateOfBirth) e.dateOfBirth = "Date of birth is required";
            else if (new Date(data.dateOfBirth) > new Date())
                e.dateOfBirth = "Date cannot be in the future";
            if (!data.gender) e.gender = "Gender is required";
            if (!data.phoneNumber?.trim()) e.phoneNumber = "Phone number is required";
            else if (!PHONE_REGEX.test(data.phoneNumber))
                e.phoneNumber = "Enter a valid phone number";
            if (!data.email?.trim()) e.email = "Email is required";
            else if (!EMAIL_REGEX.test(data.email))
                e.email = "Enter a valid email address";
            if (!data.address?.trim()) e.address = "Address is required";
            if (!data.preferredLanguage)
                e.preferredLanguage = "Language is required";
            if (!data.nationality?.trim()) e.nationality = "Nationality is required";
            return e;
        },
        []
    );

    const handleChange = useCallback(
        (field: keyof PatientFormData, value: string) => {
            setForm((prev) => {
                const next = { ...prev, [field]: value };

                // Debounced WebSocket send
                clearTimeout(debounceRef.current);
                debounceRef.current = setTimeout(() => {
                    sendUpdate({ [field]: value });
                }, 150);

                return next;
            });

            setTouched((prev) => ({ ...prev, [field]: true }));
        },
        [sendUpdate]
    );

    // Live validation on touched fields
    useEffect(() => {
        const errs = validate(form);
        const filtered: Record<string, string> = {};
        for (const key of Object.keys(errs)) {
            if (touched[key]) filtered[key] = errs[key];
        }
        setErrors(filtered);
    }, [form, touched, validate]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Mark all as touched
        const allTouched: Record<string, boolean> = {};
        for (const key of Object.keys(form)) allTouched[key] = true;
        setTouched(allTouched);

        const errs = validate(form);
        if (Object.keys(errs).length > 0) {
            setErrors(errs);
            return;
        }
        sendSubmit(form);
        setSubmitted(true);
    };

    if (submitted) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-4">
                <div className="animate-fade-in-up w-full max-w-lg rounded-3xl border border-white/10 bg-white/5 p-10 text-center shadow-2xl backdrop-blur-xl">
                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-400/10">
                        <svg className="h-10 w-10 text-emerald-400" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                    </div>
                    <h2 className="mb-2 text-2xl font-bold text-white">
                        Form Submitted!
                    </h2>
                    <p className="text-sm text-white/50">
                        Thank you for providing your information. A staff member will review
                        it shortly.
                    </p>
                    <button
                        onClick={() => {
                            setSubmitted(false);
                            setForm({
                                firstName: "", middleName: "", lastName: "", dateOfBirth: "",
                                gender: "", phoneNumber: "", email: "", address: "",
                                preferredLanguage: "", nationality: "", emergencyContactName: "",
                                emergencyContactRelationship: "", religion: "",
                            });
                            setTouched({});
                            setErrors({});
                        }}
                        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
                    >
                        Fill another form
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 px-4 py-10 sm:px-6 lg:px-8">
            {/* Connection indicator */}
            <div className="fixed right-4 top-4 z-50">
                <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm ${isConnected
                        ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                        : "border-red-400/30 bg-red-400/10 text-red-300"
                        }`}
                >
                    <span
                        className={`h-2 w-2 rounded-full ${isConnected ? "bg-emerald-400 animate-pulse" : "bg-red-400"
                            }`}
                    />
                    {isConnected ? "Connected" : "Reconnecting…"}
                </span>
            </div>

            <div className="mx-auto max-w-3xl">
                {/* Header */}
                <div className="mb-8 text-center">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-indigo-300 uppercase">
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                        </svg>
                        Patient Registration
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                        Welcome! Let&apos;s get started
                    </h1>
                    <p className="mt-2 text-sm text-white/40">
                        Please fill in your details below. Fields marked with{" "}
                        <span className="text-rose-400">*</span> are required.
                    </p>
                </div>

                {/* Form card */}
                <form
                    onSubmit={handleSubmit}
                    className="animate-fade-in-up rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-2xl backdrop-blur-xl sm:p-10"
                >
                    {/* Personal Information */}
                    <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 text-xs text-indigo-300">
                            1
                        </span>
                        Personal Information
                    </h2>
                    <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        <FormField id="firstName" label="First Name" required value={form.firstName || ""} onChange={(v) => handleChange("firstName", v)} error={errors.firstName} placeholder="John" />
                        <FormField id="middleName" label="Middle Name" value={form.middleName || ""} onChange={(v) => handleChange("middleName", v)} placeholder="Michael" />
                        <FormField id="lastName" label="Last Name" required value={form.lastName || ""} onChange={(v) => handleChange("lastName", v)} error={errors.lastName} placeholder="Smith" />
                        <FormField id="dateOfBirth" label="Date of Birth" type="date" required value={form.dateOfBirth || ""} onChange={(v) => handleChange("dateOfBirth", v)} error={errors.dateOfBirth} />
                        <FormField id="gender" label="Gender" type="select" required value={form.gender || ""} onChange={(v) => handleChange("gender", v)} error={errors.gender} options={GENDER_OPTIONS} />
                        <FormField id="nationality" label="Nationality" required value={form.nationality || ""} onChange={(v) => handleChange("nationality", v)} error={errors.nationality} placeholder="Thai" />
                    </div>

                    <hr className="mb-8 border-white/5" />

                    {/* Contact Information */}
                    <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 text-xs text-indigo-300">
                            2
                        </span>
                        Contact Information
                    </h2>
                    <div className="mb-8 grid gap-5 sm:grid-cols-2">
                        <FormField id="phoneNumber" label="Phone Number" type="tel" required value={form.phoneNumber || ""} onChange={(v) => handleChange("phoneNumber", v)} error={errors.phoneNumber} placeholder="+66 81 234 5678" />
                        <FormField id="email" label="Email" type="email" required value={form.email || ""} onChange={(v) => handleChange("email", v)} error={errors.email} placeholder="john@example.com" />
                        <div className="sm:col-span-2">
                            <FormField id="address" label="Address" required value={form.address || ""} onChange={(v) => handleChange("address", v)} error={errors.address} placeholder="123 Sukhumvit Road, Bangkok" />
                        </div>
                    </div>

                    <hr className="mb-8 border-white/5" />

                    {/* Preferences */}
                    <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 text-xs text-indigo-300">
                            3
                        </span>
                        Preferences & Optional
                    </h2>
                    <div className="mb-8 grid gap-5 sm:grid-cols-2">
                        <FormField id="preferredLanguage" label="Preferred Language" type="select" required value={form.preferredLanguage || ""} onChange={(v) => handleChange("preferredLanguage", v)} error={errors.preferredLanguage} options={LANGUAGE_OPTIONS} />
                        <FormField id="religion" label="Religion" value={form.religion || ""} onChange={(v) => handleChange("religion", v)} placeholder="Buddhism" />
                    </div>

                    <hr className="mb-8 border-white/5" />

                    {/* Emergency Contact */}
                    <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 text-xs text-indigo-300">
                            4
                        </span>
                        Emergency Contact
                        <span className="text-xs font-normal text-white/30">(optional)</span>
                    </h2>
                    <div className="mb-10 grid gap-5 sm:grid-cols-2">
                        <FormField id="emergencyContactName" label="Contact Name" value={form.emergencyContactName || ""} onChange={(v) => handleChange("emergencyContactName", v)} placeholder="Jane Smith" />
                        <FormField id="emergencyContactRelationship" label="Relationship" value={form.emergencyContactRelationship || ""} onChange={(v) => handleChange("emergencyContactRelationship", v)} placeholder="Spouse" />
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 px-8 py-4 text-sm font-bold tracking-wide text-white shadow-lg shadow-indigo-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/30 hover:brightness-110 active:scale-[0.98] sm:text-base"
                    >
                        <span className="relative z-10 flex items-center justify-center gap-2">
                            Submit Registration
                            <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                            </svg>
                        </span>
                    </button>
                </form>
            </div>
        </div>
    );
}
