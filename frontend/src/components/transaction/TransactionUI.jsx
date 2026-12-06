import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { useCountUp } from "../../hooks/useCountup.jsx";
import { focusRing } from "../../utils/styleClass.jsx";
import { formatMoney } from "./transactionData.js";

export const Segmented = ({
    options,
    value,
    onChange,
    label,
    size = "md",
    className = "",
}) => (
    <div
        role="group"
        aria-label={label}
        className={
            "inline-flex rounded-xl border border-[#cfd9d3] bg-white p-1 " +
            className
        }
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
                        "flex-1 cursor-pointer rounded-lg font-semibold transition-all duration-200 " +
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
    title,
    amount,
    description,
    icon: Icon,
    variant = "light",
    negative,
}) => {
    const dark = variant === "dark";
    const shown = useCountUp(amount, 700, 2);

    return (
        <div
            className={`relative overflow-hidden rounded-2xl border p-5 transition duration-200 hover:-translate-y-0.5 ${
                dark
                    ? "border-[#0f3d33] bg-[#0f3d33] text-white shadow-[0_18px_32px_-20px_rgba(15,61,51,0.9)]"
                    : "border-[#e3eae6] bg-white hover:border-[#cfd9d3] hover:shadow-[0_14px_28px_-20px_rgba(15,61,51,0.5)]"
            }`}
        >
            {dark && (
                <>
                    <div className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full bg-[#c9a227]/20" />
                    <div className="pointer-events-none absolute inset-0 bg-[image:repeating-linear-gradient(to_bottom,transparent_0,transparent_31px,rgba(255,255,255,0.05)_31px,rgba(255,255,255,0.05)_32px)]" />
                </>
            )}

            <div className="relative flex items-center justify-between gap-3">
                <p className={`text-sm ${dark ? "text-white/70" : "text-[#5b6b65]"}`}>
                    {title}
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
                    negative ? "text-[#ff9b8f]" : ""
                }`}
            >
                {formatMoney(shown)}
            </p>

            <p className={`relative mt-2 text-xs ${dark ? "text-white/65" : "text-[#829088]"}`}>
                {description}
            </p>
        </div>
    );
};

export const TypeToggle = ({ value, onChange }) => (
    <div
        role="radiogroup"
        aria-label="Transaction type"
        className="grid grid-cols-2 gap-3"
    >
        {["expense", "income"].map((type) => {
            const selected = value === type;
            const TypeIcon = type === "income" ? ArrowDownLeft : ArrowUpRight;

            return (
                <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onChange(type)}
                    className={
                        "flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.98] " +
                        (selected
                            ? type === "income"
                                ? "border-[#0f3d33] bg-[#eaf2ee] text-[#0f3d33] ring-4 ring-[#c9a227]/20 "
                                : "border-[#b4533c] bg-[#fbefeb] text-[#b4533c] ring-4 ring-[#b4533c]/10 "
                            : "border-[#cfd9d3] text-[#5b6b65] hover:border-[#0f3d33]/50 hover:bg-[#f7f9f7] ") +
                        focusRing
                    }
                >
                    <TypeIcon size={17} />
                    {type === "income" ? "Income" : "Expense"}
                </button>
            );
        })}
    </div>
);
