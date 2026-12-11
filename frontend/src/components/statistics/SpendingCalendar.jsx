import { ChevronLeft, ChevronRight } from "lucide-react";
import Panel from "./Panel.jsx";
import { focusRing } from "../../utils/styleClass.jsx";
import { formatMoney, getMonthCells, todayKey, weekdayLabels } from "./statisticsFormat.js";

// Rust tint behind a day, stronger the more was spent that day
const HEAT = [0, 0.1, 0.2, 0.32, 0.46];

const navButton =
    "grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-[#cfd9d3] text-[#14201c] transition-all duration-200 hover:border-[#0f3d33] hover:bg-[#eaf2ee] active:scale-95 ";

// Month calendar. It only draws what it is given:
//   month         "YYYY-MM" currently shown (the page owns it and fetches that month)
//   days          { "YYYY-MM-DD": { income, expense, transfer } } from the backend
//   selectedDate  "YYYY-MM-DD"
//   range         { from, to } of the selected period, lightly shaded
export default function SpendingCalendar({ month, onMonthChange, days, selectedDate, onSelect, range }) {
    const year = Number(month.slice(0, 4));
    const monthIndex = Number(month.slice(5, 7)) - 1;

    const cells = getMonthCells(year, monthIndex);
    const maxExpense = Math.max(0, ...Object.values(days).map((entry) => Number(entry.expense) || 0));
    const today = todayKey();

    const monthLabel = new Date(year, monthIndex, 1, 12).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
    });

    const shiftMonth = (amount) => {
        const date = new Date(year, monthIndex + amount, 1, 12);
        onMonthChange(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`);
    };

    return (
        <Panel
            title="Spending calendar"
            subtitle="Pick a day to see what happened"
            action={
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => shiftMonth(-1)}
                        aria-label="Previous month"
                        className={navButton + focusRing}
                    >
                        <ChevronLeft size={17} />
                    </button>
                    <button
                        type="button"
                        onClick={() => shiftMonth(1)}
                        aria-label="Next month"
                        className={navButton + focusRing}
                    >
                        <ChevronRight size={17} />
                    </button>
                </div>
            }
        >
            <p className="mb-3 text-sm font-semibold" aria-live="polite">
                {monthLabel}
            </p>

            <div className="grid grid-cols-7 gap-1 text-center">
                {weekdayLabels.map((day) => (
                    <div key={day} className="py-2 text-xs font-medium text-[#829088]">
                        {day}
                    </div>
                ))}

                {cells.map((key, index) => {
                    if (!key) return <div key={`blank-${index}`} />;

                    const activity = days[key];
                    const expense = Number(activity?.expense) || 0;
                    const selected = key === selectedDate;
                    const inPeriod = key >= range.from && key <= range.to;
                    const level = expense && maxExpense ? Math.min(4, Math.ceil((expense / maxExpense) * 4)) : 0;

                    return (
                        <button
                            key={key}
                            type="button"
                            onClick={() => onSelect(key)}
                            aria-pressed={selected}
                            aria-label={`${key}${expense ? `, ${formatMoney(expense)} spent` : ""}`}
                            style={
                                !selected && level
                                    ? { backgroundColor: `rgba(180, 83, 60, ${HEAT[level]})` }
                                    : undefined
                            }
                            className={
                                "relative flex aspect-square min-h-10 cursor-pointer flex-col items-center justify-center rounded-xl text-sm transition-all duration-150 " +
                                (selected
                                    ? "bg-[#0f3d33] font-semibold text-white shadow-md "
                                    : inPeriod
                                      ? "text-[#14201c] hover:bg-[#eaf2ee] " + (level ? "" : "bg-[#f7f9f7] ")
                                      : "text-[#829088] hover:bg-[#f3f6f2] ") +
                                (key === today && !selected ? "ring-2 ring-[#c9a227] " : "") +
                                focusRing
                            }
                        >
                            {Number(key.slice(8))}

                            {(Number(activity?.income) > 0 || Number(activity?.transfer) > 0) && (
                                <span className="mt-0.5 flex gap-0.5">
                                    {Number(activity.income) > 0 && (
                                        <span
                                            className={`h-1 w-1 rounded-full ${
                                                selected ? "bg-white" : "bg-[#0f766e]"
                                            }`}
                                        />
                                    )}
                                    {Number(activity.transfer) > 0 && (
                                        <span
                                            className={`h-1 w-1 rounded-full ${
                                                selected ? "bg-white" : "bg-[#4766a8]"
                                            }`}
                                        />
                                    )}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#5b6b65]">
                <span className="flex items-center gap-2">
                    <span className="flex gap-0.5">
                        {HEAT.slice(1).map((alpha) => (
                            <i
                                key={alpha}
                                className="h-3 w-3 rounded-sm"
                                style={{ background: `rgba(180, 83, 60, ${alpha})` }}
                            />
                        ))}
                    </span>
                    Spending
                </span>
                <span className="flex items-center gap-2">
                    <i className="h-2 w-2 rounded-full bg-[#0f766e]" />
                    Income
                </span>
                <span className="flex items-center gap-2">
                    <i className="h-2 w-2 rounded-full bg-[#4766a8]" />
                    Transfer
                </span>
                <span className="flex items-center gap-2">
                    <i className="h-3 w-3 rounded-sm ring-2 ring-[#c9a227]" />
                    Today
                </span>
            </div>
        </Panel>
    );
}