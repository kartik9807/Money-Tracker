import { ArrowDownLeft, ArrowLeftRight, CalendarDays } from "lucide-react";
import Panel from "./Panel.jsx";
import EmptyState from "./EmptyState.jsx";
import { getCategoryColor, getCategoryIcon } from "./categories.js";
import { formatLongDate, formatMoney } from "./statisticsFormat.js";

// The transactions of one date. items = what the backend returned for that date,
// passed through normalizeTransaction.
export default function DayTransactions({ date, items }) {
    const sorted = [...items].sort((a, b) => b.amount - a.amount);

    const spent = items.filter((i) => i.type === "expense").reduce((sum, i) => sum + i.amount, 0);
    const earned = items.filter((i) => i.type === "income").reduce((sum, i) => sum + i.amount, 0);

    return (
        <Panel
            title="Daily transactions"
            subtitle={formatLongDate(date)}
            action={
                items.length > 0 && (
                    <div className="flex gap-2 text-xs font-semibold tabular-nums">
                        {earned > 0 && (
                            <span className="rounded-full bg-[#eaf2ee] px-2.5 py-1 text-[#0f766e]">
                                +{formatMoney(earned)}
                            </span>
                        )}
                        {spent > 0 && (
                            <span className="rounded-full bg-[#fbefeb] px-2.5 py-1 text-[#b4533c]">
                                −{formatMoney(spent)}
                            </span>
                        )}
                    </div>
                )
            }
        >
            {sorted.length ? (
                <ul className="-mx-2 divide-y divide-[#edf1ee]">
                    {sorted.map((item) => {
                        const isIncome = item.type === "income";
                        const isTransfer = item.type === "transfer";
                        const color = getCategoryColor(item.category);
                        const Icon = isIncome
                            ? ArrowDownLeft
                            : isTransfer
                              ? ArrowLeftRight
                              : getCategoryIcon(item.category);

                        return (
                            <li
                                key={item.id}
                                className="flex items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-[#fafcfb]"
                            >
                                <span
                                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${
                                        isIncome
                                            ? "bg-[#eaf2ee] text-[#0f766e]"
                                            : isTransfer
                                              ? "bg-[#e9eef9] text-[#4766a8]"
                                              : ""
                                    }`}
                                    style={
                                        isIncome || isTransfer
                                            ? undefined
                                            : { background: `${color}1a`, color }
                                    }
                                >
                                    <Icon size={19} />
                                </span>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold">{item.description}</p>
                                    <p className="mt-1 truncate text-xs text-[#829088]">
                                        {item.category} · {item.paymentMethod}
                                    </p>
                                </div>

                                <p
                                    className={`whitespace-nowrap text-sm font-semibold tabular-nums ${
                                        isIncome
                                            ? "text-[#0f766e]"
                                            : isTransfer
                                              ? "text-[#4766a8]"
                                              : "text-[#14201c]"
                                    }`}
                                >
                                    {isIncome ? "+" : isTransfer ? "" : "−"}
                                    {formatMoney(item.amount)}
                                </p>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <EmptyState
                    icon={CalendarDays}
                    title="No transactions on this date"
                    text="Pick another day on the calendar."
                />
            )}
        </Panel>
    );
}