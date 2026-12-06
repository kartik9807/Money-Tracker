import { useCountUp } from "../../hooks/useCountup.jsx";
import { focusRing } from "../../utils/styleClass.jsx";
import {currency} from "./dashboardData.js";

export const Segmented = ({
    options,
    value,
    onChange,
    label,
    size = "md",
}) => (
    <div
        role="group"
        aria-label={label}
        className="inline-flex rounded-xl border border-[#cfd9d3] bg-white p-1"
    >
        {options.map((option) => {
            const active = option.key === value;

            return (
                <button
                    key={option.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange(option.key)}
                    className={
                        "cursor-pointer rounded-lg font-semibold transition-all duration-200 " +
                        (size === "sm"
                            ? "px-3 py-1 text-xs "
                            : "px-3.5 py-1.5 text-sm ") +
                        (active
                            ? "bg-[#0f3d33] text-white shadow-sm "
                            : "text-[#5b6b65] hover:bg-[#eaf2ee] hover:text-[#0f3d33] ") +
                        focusRing
                    }
                >
                    {option.label}
                </button>
            );
        })}
    </div>
);

export const SummaryCard = ({
    label,
    amount,
    description,
    icon: Icon,
    variant = "light",
    negative = false,
}) => {
    const dark = variant === "dark";
    const shown = useCountUp(amount);

    return (
        <div
            className={`relative overflow-hidden rounded-2xl border p-5 transition duration-200 hover:-translate-y-0.5 ${
                dark
                    ? "border-[#0f3d33] bg-[#0f3d33] text-white shadow-[0_18px_32px_-20px_rgba(15,61,51,0.9)]"
                    : "border-[#e3eae6] bg-white text-[#14201c] hover:border-[#cfd9d3] hover:shadow-[0_14px_28px_-20px_rgba(15,61,51,0.5)]"
            }`}
        >
            {dark && (
                <>
                    <div className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full bg-[#c9a227]/20" />
                    <div className="pointer-events-none absolute -bottom-16 right-14 h-28 w-28 rounded-full bg-white/5" />
                    <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_31px,rgba(255,255,255,0.05)_31px,rgba(255,255,255,0.05)_32px)]" />
                </>
            )}

            <div className="relative flex items-center justify-between gap-3">
                <p
                    className={`text-sm ${dark ? "text-white/70" : "text-[#5b6b65]"}`}
                >
                    {label}
                </p>

                <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        dark
                            ? "bg-white/10 text-[#e5cb72]"
                            : "bg-[#f3f6f2] text-[#0f3d33]"
                    }`}
                >
                    <Icon size={19} />
                </span>
            </div>

            <p
                className={`relative mt-5 wrap-break-words text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl ${
                    negative ? "text-[#b42318]" : ""
                }`}
            >
                {currency(shown)}
            </p>

            <p
                className={`relative mt-2 text-xs ${dark ? "text-white/65" : "text-[#829088]"}`}
            >
                {description}
            </p>
        </div>
    );
};
