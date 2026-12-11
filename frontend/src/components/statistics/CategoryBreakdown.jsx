import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import Panel from "./Panel.jsx";
import Segmented from "./Segmented.jsx";
import EmptyState from "./EmptyState.jsx";
import ChartTooltip from "./ChartTooltip.jsx";
import { getCategoryColor } from "./categories.js";
import { formatMoney, withPercent } from "./statisticsFormat.js";

const TYPES = [
    { key: "expense", label: "Expenses" },
    { key: "income", label: "Income" },
    { key: "transfer", label: "Transfers" },
];

// Where the money goes (or comes from) by category.
// data = { expense: [{ name, amount, count }], income: [...], transfer: [...] } from the backend
export default function CategoryBreakdown({ data }) {
    const [type, setType] = useState("expense");

    const rows = useMemo(() => withPercent(data?.[type] ?? []), [data, type]);
    const total = rows.reduce((sum, row) => sum + row.amount, 0);

    return (
        <Panel
            title="Category breakdown"
            subtitle="Share of each category in the selected period"
            action={<Segmented options={TYPES} value={type} onChange={setType} label="Type" size="sm" />}
        >
            {rows.length ? (
                <>
                    <div className="relative h-52">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={rows}
                                    dataKey="amount"
                                    nameKey="name"
                                    innerRadius={62}
                                    outerRadius={90}
                                    paddingAngle={2}
                                    stroke="none"
                                >
                                    {rows.map((row) => (
                                        <Cell key={row.name} fill={getCategoryColor(row.name)} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    content={<ChartTooltip colorOf={(item) => getCategoryColor(item.name)} />}
                                />
                            </PieChart>
                        </ResponsiveContainer>

                        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                            <div>
                                <p className="text-xs text-[#829088]">Total</p>
                                <p className="text-lg font-semibold tabular-nums">{formatMoney(total)}</p>
                            </div>
                        </div>
                    </div>

                    <ul className="mt-5 space-y-3">
                        {rows.map((row) => (
                            <li key={row.name}>
                                <div className="flex items-center justify-between gap-3 text-sm">
                                    <span className="flex min-w-0 items-center gap-2">
                                        <span
                                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                                            style={{ background: getCategoryColor(row.name) }}
                                        />
                                        <span className="truncate">{row.name}</span>
                                        {row.count != null && (
                                            <span className="text-xs text-[#829088]">{row.count}</span>
                                        )}
                                    </span>
                                    <span className="whitespace-nowrap font-semibold tabular-nums">
                                        {formatMoney(row.amount)}
                                        <span className="ml-2 text-xs font-medium text-[#829088]">
                                            {Math.round(row.percent)}%
                                        </span>
                                    </span>
                                </div>
                                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#eef2ef]">
                                    <div
                                        className="h-full rounded-full transition-[width] duration-700 ease-out"
                                        style={{
                                            width: `${row.percent}%`,
                                            background: getCategoryColor(row.name),
                                        }}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                </>
            ) : (
                <EmptyState
                    icon={PieIcon}
                    title={`No ${type} data`}
                    text="Nothing recorded for this type in the selected period."
                />
            )}
        </Panel>
    );
}