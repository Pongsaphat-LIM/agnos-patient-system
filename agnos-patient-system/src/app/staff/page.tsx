"use client";

import React from "react";
import { useStaffSocket, PatientRecord } from "@/hooks/useStaffSocket";
import StatusBadge from "@/components/StatusBadge";

const FIELD_LABELS: Record<string, string> = {
    firstName: "First Name",
    middleName: "Middle Name",
    lastName: "Last Name",
    dateOfBirth: "Date of Birth",
    gender: "Gender",
    phoneNumber: "Phone Number",
    email: "Email",
    address: "Address",
    preferredLanguage: "Preferred Language",
    nationality: "Nationality",
    emergencyContactName: "Emergency Contact",
    emergencyContactRelationship: "Emergency Relationship",
    religion: "Religion",
};

const FIELD_ORDER = [
    "firstName",
    "middleName",
    "lastName",
    "dateOfBirth",
    "gender",
    "phoneNumber",
    "email",
    "address",
    "preferredLanguage",
    "nationality",
    "emergencyContactName",
    "emergencyContactRelationship",
    "religion",
];

function PatientCard({ patient }: { patient: PatientRecord }) {
    const shortId = patient.patientId.slice(0, 8);
    const name =
        [patient.data.firstName, patient.data.middleName, patient.data.lastName]
            .filter(Boolean)
            .join(" ") || "New Patient";

    return (
        <div className="animate-fade-in-up group rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-xl backdrop-blur-xl transition-all hover:border-white/15 hover:bg-white/[0.05]">
            {/* Header */}
            <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-white">{name}</h3>
                    <p className="mt-0.5 text-xs text-white/30 font-mono">
                        ID: {shortId}
                    </p>
                </div>
                <StatusBadge status={patient.status} />
            </div>

            {/* Fields grid */}
            <div className="space-y-2">
                {FIELD_ORDER.map((key) => {
                    const value = (patient.data as Record<string, string | undefined>)[key];
                    const isChanged = patient.changedFields?.includes(key);
                    return (
                        <div
                            key={key}
                            className={`flex items-baseline gap-2 rounded-lg px-3 py-1.5 text-sm transition-all duration-500 ${isChanged
                                    ? "bg-indigo-400/10 ring-1 ring-indigo-400/30"
                                    : "hover:bg-white/[0.02]"
                                }`}
                        >
                            <span className="w-36 shrink-0 text-xs font-medium text-white/40 uppercase tracking-wide">
                                {FIELD_LABELS[key]}
                            </span>
                            <span
                                className={`truncate transition-colors duration-500 ${value
                                        ? isChanged
                                            ? "font-semibold text-indigo-200"
                                            : "text-white/80"
                                        : "text-white/20 italic"
                                    }`}
                            >
                                {value || "—"}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default function StaffPage() {
    const { isConnected, patients } = useStaffSocket();

    const activePatientsCount = patients.filter(
        (p) => p.status === "filling"
    ).length;
    const submittedCount = patients.filter(
        (p) => p.status === "submitted"
    ).length;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-8 sm:px-6 lg:px-8">
            {/* Connection bar */}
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
                    {isConnected ? "Live" : "Reconnecting…"}
                </span>
            </div>

            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="mb-8">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-sky-300 uppercase">
                        <svg
                            className="h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6"
                            />
                        </svg>
                        Staff Dashboard
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                        Patient Monitoring
                    </h1>
                    <p className="mt-2 text-sm text-white/40">
                        Real-time view of patient form submissions
                    </p>

                    {/* Stats */}
                    <div className="mt-6 flex flex-wrap gap-3">
                        <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur-sm">
                            <span className="text-xs text-white/40 uppercase tracking-wide">
                                Total
                            </span>
                            <p className="text-xl font-bold text-white">{patients.length}</p>
                        </div>
                        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-2.5 backdrop-blur-sm">
                            <span className="text-xs text-emerald-300/60 uppercase tracking-wide">
                                Active
                            </span>
                            <p className="text-xl font-bold text-emerald-300">
                                {activePatientsCount}
                            </p>
                        </div>
                        <div className="rounded-xl border border-blue-400/20 bg-blue-400/5 px-4 py-2.5 backdrop-blur-sm">
                            <span className="text-xs text-blue-300/60 uppercase tracking-wide">
                                Submitted
                            </span>
                            <p className="text-xl font-bold text-blue-300">
                                {submittedCount}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Grid */}
                {patients.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 py-24 text-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5">
                            <svg
                                className="h-8 w-8 text-white/20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.5}
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
                                />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-white/40">
                            No patients yet
                        </h3>
                        <p className="mt-1 text-sm text-white/20">
                            Waiting for patients to connect…
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-5 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                        {patients.map((p) => (
                            <PatientCard key={p.patientId} patient={p} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
