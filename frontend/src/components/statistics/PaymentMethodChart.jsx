import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CreditCard } from "lucide-react";
import Panel from "./Panel.jsx";
import EmptyState from "./EmptyState.jsx";
import ChartTooltip from "./ChartTooltip.jsx";
import { formatCompactMoney } from "./statisticsFormat.js";

const SERIES = [
    { key: "income", name: "Income", color: "#0f766e" },
    { key: "expense", name: "Expenses", color: "#b4533c" },
    { key: "transfer", name: "Transfers", color: "#4766a8" },
];

// Money by payment method, split into income / expenses / transfers.
// data = [{ name, income, expense, transfer }] from the backend
export default function PaymentMethodChart({ data }) {
    // a method with no income (for example) may come without that key
    const rows = data.map((row) => ({ income: 0, expense: 0, transfer: 0, ...row }));

    return (
        <Panel title="Payment methods" subtitle="How you paid and how you got paid">
            {rows.length ? (
                <>
                    <div style={{ height: Math.max(200, rows.length * 56 + 40) }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={rows}
                                layout="vertical"
                                margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
                            >
                                <CartesianGrid stroke="#e3eae6" horizontal={false} strokeDasharray="4 4" />
                                <XAxis
                                    type="number"
                                    stroke="#829088"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={formatCompactMoney}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    width={96}
                                    stroke="#5b6b65"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f3f6f2" }} />

                                {SERIES.map((series) => (
                                    <Bar
                                        key={series.key}
                                        dataKey={series.key}
                                        name={series.name}
                                        stackId="payments"
                                        fill={series.color}
                                        barSize={20}
                                    />
                                ))}
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#5b6b65]">
                        {SERIES.map((series) => (
                            <span key={series.key} className="flex items-center gap-2">
                                <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{ background: series.color }}
                                />
                                {series.name}
                            </span>
                        ))}
                    </div>
                </>
            ) : (
                <EmptyState
                    icon={CreditCard}
                    title="No payment data"
                    text="Payments in the selected period will be grouped here."
                />
            )}
        </Panel>
    );
}