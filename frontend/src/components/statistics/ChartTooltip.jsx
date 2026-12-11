import { formatMoney } from "./statisticsFormat.js";

// Shared tooltip for every Recharts chart.
// colorOf(item) is optional, for charts where the colour is not on the series (pie slices).
export default function ChartTooltip({ active, payload, label, colorOf }) {
    if (!active || !payload?.length) return null;

    return (
        <div className="min-w-32 rounded-xl border border-[#e3eae6] bg-white px-3 py-2 text-xs shadow-[0_12px_24px_-12px_rgba(15,61,51,0.4)]">
            {label !== undefined && label !== "" && (
                <p className="mb-1 font-semibold text-[#14201c]">{label}</p>
            )}

            {payload.map((item, index) => (
                <p
                    key={`${item.dataKey ?? item.name}-${index}`}
                    className="flex items-center gap-2 text-[#5b6b65]"
                >
                    <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ background: colorOf ? colorOf(item) : (item.color ?? item.fill) }}
                    />
                    <span className="flex-1">{item.name}</span>
                    <span className="font-semibold text-[#14201c]">{formatMoney(item.value)}</span>
                </p>
            ))}
        </div>
    );
}