import React from "react";

type Status = "filling" | "submitted" | "inactive" | "disconnected";

const config: Record<Status, { label: string; dot: string; bg: string; text: string }> = {
    filling: {
        label: "Filling Form",
        dot: "bg-emerald-400 animate-pulse",
        bg: "bg-emerald-400/10 border-emerald-400/30",
        text: "text-emerald-300",
    },
    submitted: {
        label: "Submitted",
        dot: "bg-blue-400",
        bg: "bg-blue-400/10 border-blue-400/30",
        text: "text-blue-300",
    },
    inactive: {
        label: "Inactive",
        dot: "bg-amber-400",
        bg: "bg-amber-400/10 border-amber-400/30",
        text: "text-amber-300",
    },
    disconnected: {
        label: "Disconnected",
        dot: "bg-gray-400",
        bg: "bg-gray-400/10 border-gray-400/30",
        text: "text-gray-400",
    },
};

export default function StatusBadge({ status }: { status: Status }) {
    const c = config[status] ?? config.inactive;
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${c.bg} ${c.text}`}
        >
            <span className={`h-2 w-2 rounded-full ${c.dot}`} />
            {c.label}
        </span>
    );
}
