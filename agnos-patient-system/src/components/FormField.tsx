import React from "react";

interface FormFieldProps {
    id: string;
    label: string;
    required?: boolean;
    error?: string;
    type?: "text" | "email" | "tel" | "date" | "select";
    placeholder?: string;
    value: string;
    onChange: (value: string) => void;
    options?: { value: string; label: string }[];
}

export default function FormField({
    id,
    label,
    required = false,
    error,
    type = "text",
    placeholder,
    value,
    onChange,
    options,
}: FormFieldProps) {
    const baseInputClasses =
        "w-full rounded-xl border bg-white/5 px-4 py-3 text-sm text-white placeholder-white/40 backdrop-blur-sm transition-all duration-300 outline-none " +
        (error
            ? "border-red-400/60 focus:border-red-400 focus:ring-2 focus:ring-red-400/20"
            : "border-white/10 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 hover:border-white/20");

    return (
        <div className="group">
            <label
                htmlFor={id}
                className="mb-1.5 block text-xs font-semibold tracking-wide text-white/70 uppercase transition-colors group-focus-within:text-indigo-300"
            >
                {label}
                {required && <span className="ml-1 text-rose-400">*</span>}
            </label>

            {type === "select" && options ? (
                <select
                    id={id}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className={baseInputClasses + " appearance-none cursor-pointer"}
                >
                    <option value="" className="bg-slate-900 text-white/40">
                        Select {label.toLowerCase()}…
                    </option>
                    {options.map((opt) => (
                        <option
                            key={opt.value}
                            value={opt.value}
                            className="bg-slate-900 text-white"
                        >
                            {opt.label}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    id={id}
                    type={type}
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className={baseInputClasses}
                />
            )}

            <div
                className={
                    "mt-1 overflow-hidden text-xs text-rose-400 transition-all duration-300 " +
                    (error ? "max-h-6 opacity-100" : "max-h-0 opacity-0")
                }
            >
                {error}
            </div>
        </div>
    );
}
