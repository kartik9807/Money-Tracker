import { Flame, Gauge, Leaf, PiggyBank, Trophy } from "lucide-react";
import { formatMoney } from "./statisticsFormat.js";

function Tile({ icon: Icon, label, value, hint }) {
    return (
        <div className="flex items-start gap-3 rounded-2xl border border-[#e3eae6] bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#cfd9d3]">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f8f0d8] text-[#8b6a12]">
                <Icon size={18} />
            </span>
            <div className="min-w-0">
                <p className="text-xs text-[#829088]">{label}</p>
                <p className="mt-0.5 truncate text-base font-semibold tabular-nums">{value}</p>
                <p className="mt-0.5 truncate text-xs text-[#5b6b65]">{hint}</p>
            </div>
        </div>
    );
}

// Five quick facts about the selected period
export default function InsightsStrip({ insights }) {
    const { savingsRate, avgDailySpend, elapsedDays, noSpendDays, biggestExpense, topCategory } =
        insights;

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Tile
                icon={PiggyBank}
                label="Savings rate"
                value={savingsRate == null ? "—" : `${Math.round(savingsRate)}%`}
                hint={
                    savingsRate == null
                        ? "No income in this period"
                        : savingsRate < 0
                          ? "Spending is above income"
                          : "of your income kept"
                }
            />
            <Tile
                icon={Gauge}
                label="Average daily spend"
                value={formatMoney(avgDailySpend)}
                hint={elapsedDays ? `over ${elapsedDays} ${elapsedDays === 1 ? "day" : "days"}` : "—"}
            />
            <Tile
                icon={Flame}
                label="Biggest expense"
                value={biggestExpense ? formatMoney(biggestExpense.amount) : "—"}
                hint={biggestExpense ? biggestExpense.description : "No expenses yet"}
            />
            <Tile
                icon={Trophy}
                label="Top category"
                value={topCategory ? topCategory.name : "—"}
                hint={topCategory ? `${Math.round(topCategory.percent)}% of spending` : "No expenses yet"}
            />
            <Tile
                icon={Leaf}
                label="No-spend days"
                value={elapsedDays ? String(noSpendDays) : "—"}
                hint={elapsedDays ? `out of ${elapsedDays}` : "—"}
            />
        </div>
    );
}