import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3 } from "lucide-react";
import Panel from "./Panel.jsx";
import EmptyState from "./EmptyState.jsx";
import ChartTooltip from "./ChartTooltip.jsx";
import { formatCompactMoney } from "./statisticsFormat.js";

const INCOME = "#0f766e";
const EXPENSE = "#b4533c";

// Income vs expenses over the selected period. data = buildTrend(...)
export default function TrendChart({ data, period }) {
    const hasData = data.some((item) => item.income || item.expenses);

    return (
        <Panel title="Income vs expenses" subtitle="How money moved across the period">
            {hasData ? (
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="statsIncomeFill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={INCOME} stopOpacity={0.28} />
                                    <stop offset="95%" stopColor={INCOME} stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="statsExpenseFill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={EXPENSE} stopOpacity={0.28} />
                                    <stop offset="95%" stopColor={EXPENSE} stopOpacity={0} />
                                </linearGradient>
                            </defs>

                            <CartesianGrid stroke="#e3eae6" strokeDasharray="4 4" vertical={false} />
                            <XAxis
                                dataKey="label"
                                stroke="#829088"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                minTickGap={period === "monthly" ? 14 : 8}
                            />
                            <YAxis
                                stroke="#829088"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                width={52}
                                tickFormatter={formatCompactMoney}
                            />
                            <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#cfd9d3" }} />

                            <Area
                                type="monotone"
                                dataKey="income"
                                name="Income"
                                stroke={INCOME}
                                fill="url(#statsIncomeFill)"
                                strokeWidth={2}
                            />
                            <Area
                                type="monotone"
                                dataKey="expenses"
                                name="Expenses"
                                stroke={EXPENSE}
                                fill="url(#statsExpenseFill)"
                                strokeWidth={2}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <EmptyState
                    icon={BarChart3}
                    title="No activity in this period"
                    text="Income and expenses will be charted here."
                />
            )}
        </Panel>
    );
}