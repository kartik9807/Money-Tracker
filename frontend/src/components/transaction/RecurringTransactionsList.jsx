import {
    ArrowDownLeft,
    ArrowLeftRight,
    CalendarClock,
    Loader2,
    Pause,
    Pencil,
    Plus,
    Repeat2,
    Tag,
    Trash2,
} from "lucide-react";
import { focusRing, primaryBtn } from "../../utils/styleClass.jsx";
import {
    findCategory,
    formatMoney,
    formatShortDate,
    titleCase,
    today,
} from "./transactionData.js";

const RecurringTransactionsList = ({
    rules,
    togglingIds,
    onAdd,
    onToggle,
    onEdit,
    onRemove,
}) => {
    if (rules.length === 0) {
        return (
            <div className="px-5 py-16 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f8f0d8] text-[#8b6a12]">
                    <Repeat2 size={26} />
                </span>
                <h3 className="mt-4 text-sm font-semibold">
                    No recurring transactions
                </h3>
                <p className="mt-1 text-xs text-[#829088]">
                    Turn on "Recurring transaction" when adding one to see it
                    here.
                </p>
                <button
                    type="button"
                    onClick={onAdd}
                    className={primaryBtn + " mx-auto mt-4"}
                >
                    <Plus size={16} />
                    Add transaction
                </button>
            </div>
        );
    }

    return (
        <div className="divide-y divide-[#edf1ee]">
            {rules.map((rule) => {
                const isIncome = rule.type === "income";
                const busy = togglingIds.has(rule.id);
                const Icon = isIncome
                    ? ArrowDownLeft
                    : rule.type === "transfer"
                      ? ArrowLeftRight
                      : (findCategory(rule.categoryLabel)?.icon ?? Tag);
                const startsLater = rule.startDate && rule.startDate > today();

                return (
                    <div
                        key={rule.id}
                        className={
                            "flex flex-col gap-3 px-4 py-4 transition-colors duration-200 sm:flex-row sm:items-center sm:px-5 " +
                            (rule.isActive ? "hover:bg-[#fafcfb]" : "bg-[#f7f9f7]")
                        }
                    >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                            <span
                                className={
                                    "grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-opacity duration-200 " +
                                    (isIncome
                                        ? "bg-[#eaf2ee] text-[#0f766e] "
                                        : "bg-[#fbefeb] text-[#b4533c] ") +
                                    (rule.isActive ? "" : "opacity-50")
                                }
                            >
                                <Icon size={20} />
                            </span>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p
                                        className={
                                            "truncate text-sm font-semibold " +
                                            (rule.isActive ? "" : "text-[#5b6b65]")
                                        }
                                    >
                                        {rule.description}
                                    </p>
                                    {rule.isActive ? (
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf2ee] px-2 py-0.5 text-[11px] font-semibold text-[#0f766e]">
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#0f766e]" />
                                            Active
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-[#eef2ef] px-2 py-0.5 text-[11px] font-semibold text-[#5b6b65]">
                                            <Pause size={11} />
                                            Paused
                                        </span>
                                    )}
                                </div>

                                <p className="mt-1 truncate text-xs text-[#829088]">
                                    {[
                                        rule.frequency
                                            ? titleCase(rule.frequency)
                                            : "",
                                        titleCase(rule.categoryLabel),
                                        rule.accountLabel,
                                        rule.paymentMethod,
                                    ]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </p>

                                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5b6b65]">
                                    <span className="inline-flex items-center gap-1">
                                        <CalendarClock size={12} />
                                        {rule.isActive
                                            ? rule.nextRunAt
                                                ? `Next run ${formatShortDate(rule.nextRunAt)}`
                                                : "No upcoming run"
                                            : "Paused, nothing will be added"}
                                    </span>
                                    {rule.startDate && (
                                        <span>
                                            {startsLater ? "Starts" : "Started"}{" "}
                                            {formatShortDate(rule.startDate)}
                                        </span>
                                    )}
                                    {rule.endDate && (
                                        <span>
                                            Ends {formatShortDate(rule.endDate)}
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                            <p
                                className={`whitespace-nowrap text-sm font-semibold tabular-nums ${
                                    isIncome
                                        ? "text-[#0f766e]"
                                        : "text-[#14201c]"
                                }`}
                            >
                                {isIncome ? "+" : "−"}
                                {formatMoney(rule.amount)}
                            </p>

                            <div className="flex items-center gap-2">
                                <span className="w-11 text-right text-xs font-semibold text-[#5b6b65]">
                                    {rule.isActive ? "Active" : "Paused"}
                                </span>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={rule.isActive}
                                    aria-label={`${rule.isActive ? "Pause" : "Resume"} ${rule.description}`}
                                    disabled={busy}
                                    onClick={() => onToggle(rule)}
                                    className={
                                        "relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 " +
                                        (rule.isActive
                                            ? "bg-[#0f3d33] "
                                            : "bg-[#cfd9d3] ") +
                                        focusRing
                                    }
                                >
                                    <span
                                        className={
                                            "absolute left-0.5 top-0.5 grid h-5 w-5 place-items-center rounded-full bg-white shadow transition-transform duration-200 " +
                                            (rule.isActive ? "translate-x-5" : "")
                                        }
                                    >
                                        {busy && (
                                            <Loader2
                                                size={12}
                                                className="animate-spin text-[#0f3d33]"
                                            />
                                        )}
                                    </span>
                                </button>

                                <div className="ml-1 flex items-center gap-1 border-l border-[#e3eae6] pl-2">
                                    {rule.type !== "transfer" && (
                                        <button
                                            type="button"
                                            onClick={() => onEdit(rule)}
                                            aria-label={`Edit ${rule.description}`}
                                            className={
                                                "grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#5b6b65] transition-colors hover:bg-[#eaf2ee] hover:text-[#0f3d33] " +
                                                focusRing
                                            }
                                        >
                                            <Pencil size={15} />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => onRemove(rule)}
                                        aria-label={`Delete ${rule.description}`}
                                        className={
                                            "grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#5b6b65] transition-colors hover:bg-[#fef3f2] hover:text-[#b42318] " +
                                            focusRing
                                        }
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default RecurringTransactionsList;
