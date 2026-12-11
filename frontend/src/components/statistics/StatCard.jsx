import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { useCountUp } from "../../hooks/useCountup.jsx";
import { formatMoney } from "./statisticsFormat.js";

const TONES = {
    green: "bg-[#f3f6f2] text-[#0f3d33]",
    income: "bg-[#eaf2ee] text-[#0f766e]",
    expense: "bg-[#fbefeb] text-[#b4533c]",
    transfer: "bg-[#e9eef9] text-[#4766a8]",
};

// "12%" chip comparing with the previous period. goodWhen: is "up" or "down" the good direction?
function Change({ change, goodWhen, dark }) {
    if (change == null) return null;

    const flat = Math.abs(change) < 0.5;
    const up = change > 0;
    const good = goodWhen === "up" ? up : !up;
    const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;

    const color = dark
        ? "bg-white/10 text-white"
        : flat
          ? "bg-[#eef2ef] text-[#5b6b65]"
          : good
            ? "bg-[#eaf2ee] text-[#0f766e]"
            : "bg-[#fbefeb] text-[#b4533c]";

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${color}`}
        >
            <Icon size={12} />
            {Math.abs(change).toFixed(0)}%
        </span>
    );
}

export default function StatCard({
    title,
    amount,
    icon: Icon,
    tone = "green",
    variant = "light",
    change,
    goodWhen = "up",
    note,
    negative = false,
}) {
    const dark = variant === "dark";
    const shown = useCountUp(amount);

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
                    <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_31px,rgba(255,255,255,0.05)_31px,rgba(255,255,255,0.05)_32px)]" />
                </>
            )}

            <div className="relative flex items-center justify-between gap-3">
                <p className={`text-sm ${dark ? "text-white/70" : "text-[#5b6b65]"}`}>{title}</p>
                <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        dark ? "bg-white/10 text-[#e5cb72]" : TONES[tone]
                    }`}
                >
                    <Icon size={19} />
                </span>
            </div>

            <p
                className={`relative mt-5 wrap-break-words text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl ${
                    negative ? (dark ? "text-[#ff9b8f]" : "text-[#b42318]") : ""
                }`}
            >
                {formatMoney(shown)}
            </p>

            <div className="relative mt-2 flex flex-wrap items-center gap-2">
                <Change change={change} goodWhen={goodWhen} dark={dark} />
                <span className={`text-xs ${dark ? "text-white/65" : "text-[#829088]"}`}>{note}</span>
            </div>
        </div>
    );
}