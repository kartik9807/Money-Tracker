import { AlertTriangle, CheckCircle2, Pencil, Target, Trash2, TrendingUp } from "lucide-react";
import Panel from "./Panel.jsx";
import EmptyState from "./EmptyState.jsx";
import { getCategoryColor, getCategoryIcon } from "./categories.js";
import { formatMoney, formatShortDate } from "./statisticsFormat.js";

const BAR_COLORS = {
    exceeded: "#b42318",
    warning: "#c9a227",
    pace: "#e5a55b",
    ok: "#0f766e",
};

function Banner({ tone, icon: Icon, children }) {
    const styles = {
        danger: "bg-[#fef3f2] text-[#b42318]",
        warning: "bg-[#fdf6e3] text-[#8b6a12]",
        success: "bg-[#eaf2ee] text-[#0f766e]",
    };

    return (
        <p
            role={tone === "danger" ? "alert" : undefined}
            className={`mb-5 flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-medium ${styles[tone]}`}
        >
            <Icon size={17} className="mt-0.5 shrink-0" />
            <span>{children}</span>
        </p>
    );
}

function summaryLine(budget) {
    if (budget.status === "exceeded") {
        return `Exceeded by ${formatMoney(budget.spent - budget.amount)}`;
    }

    const left = `${formatMoney(budget.remaining)} left`;
    const days = budget.isCurrent ? ` · ${budget.daysLeft} ${budget.daysLeft === 1 ? "day" : "days"} left` : "";

    if (budget.status === "pace") {
        return `On pace for ${formatMoney(budget.projected)}, ${formatMoney(
            budget.projected - budget.amount
        )} over${days}`;
    }

    return left + days;
}

// Budgets are normalized by statisticsFormat; handlers connect the row actions to the API.
export default function BudgetPanel({
    budgets,
    actionError,
    deletingBudgetId,
    onCreateBudget,
    onDeleteBudget,
    onEditBudget,
}) {
    const exceeded = budgets.filter((item) => item.status === "exceeded");
    const warnings = budgets.filter((item) => item.status === "warning" || item.status === "pace");
    const overBy = exceeded.reduce((sum, item) => sum + (item.spent - item.amount), 0);

    return (
        <Panel
            title="Budget performance"
            subtitle="Actual spending against the limits you set"
            action={
                <div className="flex items-center gap-2 ">
                    {budgets.length > 0 && (
                        <span className="rounded-lg bg-[#f3f6f2] px-3 py-1.5 text-xs font-medium text-[#5b6b65]">
                            {budgets.length} {budgets.length === 1 ? "budget" : "budgets"}
                        </span>
                    )}
                    {onCreateBudget && (
                        <button
                            type="button"
                            onClick={onCreateBudget}
                            className="cursor-pointer rounded-lg bg-[#0f3d33] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0b2e26]"
                        >
                            Add budget
                        </button>
                    )}
                </div>
            }
        >
            {actionError && (
                <p role="alert" className="mb-4 rounded-xl bg-[#fef3f2] px-4 py-3 text-sm text-[#b42318]">
                    {actionError}
                </p>
            )}
            {budgets.length === 0 ? (
                <EmptyState
                    icon={Target}
                    title="No budgets in this period"
                    text="Set a limit for a category to see how your spending compares."
                />
            ) : (
                <>
                    {exceeded.length > 0 ? (
                        <Banner tone="danger" icon={AlertTriangle}>
                            You've gone over budget on{" "}
                            {exceeded.map((item) => item.categoryName).join(", ")} — {formatMoney(overBy)} over
                            in total.
                        </Banner>
                    ) : warnings.length > 0 ? (
                        <Banner tone="warning" icon={AlertTriangle}>
                            {warnings.length} {warnings.length === 1 ? "budget is" : "budgets are"} close to
                            the limit or on pace to exceed it.
                        </Banner>
                    ) : (
                        <Banner tone="success" icon={CheckCircle2}>
                            All budgets are on track.
                        </Banner>
                    )}

                    <ul className="space-y-5 pb-4 max-h-75 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-none">
                        {budgets.map((budget) => {
                            const Icon = getCategoryIcon(budget.categoryName);
                            const color = getCategoryColor(budget.categoryName);
                            const StatusIcon =
                                budget.status === "exceeded" || budget.status === "warning"
                                    ? AlertTriangle
                                    : budget.status === "pace"
                                      ? TrendingUp
                                      : CheckCircle2;

                            return (
                                <li key={budget.id}>
                                    <div className="mb-4 flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span
                                                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                                                style={{ background: `${color}1a`, color }}
                                            >
                                                <Icon size={17} />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold">
                                                    {budget.categoryName}
                                                </p>
                                                <p className="mt-0.5 text-xs text-[#829088]">
                                                    {budget.period === "weekly" ? "Weekly" : "Monthly"} ·{" "}
                                                    {formatMoney(budget.spent)} of {formatMoney(budget.amount)} ·{" "}
                                                    {formatShortDate(budget.startDate)} –{" "}
                                                    {formatShortDate(budget.endDate)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-1">
                                            <span
                                                className="mr-1 text-sm font-semibold tabular-nums"
                                                style={{ color: BAR_COLORS[budget.status] }}
                                            >
                                                {Math.round(budget.percentage)}%
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => onEditBudget?.(budget)}
                                                aria-label={`Edit ${budget.categoryName} budget`}
                                                title="Edit budget"
                                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-[#5b6b65] transition-colors hover:bg-[#f3f6f2] hover:text-[#0f3d33]"
                                            >
                                                <Pencil size={14} />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDeleteBudget?.(budget)}
                                                disabled={deletingBudgetId === budget.id}
                                                aria-label={`Delete ${budget.categoryName} budget`}
                                                title="Delete budget"
                                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-[#b42318] transition-colors hover:bg-[#fef3f2] disabled:cursor-wait disabled:opacity-50"
                                            >
                                                <Trash2 size={14} />
                                                Delete
                                            </button>
                                        </div>
                                    </div>

                                    <div
                                        role="progressbar"
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        aria-valuenow={Math.min(100, Math.round(budget.percentage))}
                                        aria-label={`${budget.categoryName} budget`}
                                        className="h-2 overflow-hidden rounded-full bg-[#eef2ef]"
                                    >
                                        <div
                                            className="h-full rounded-full transition-[width] duration-700 ease-out"
                                            style={{
                                                width: `${Math.min(100, budget.percentage)}%`,
                                                background: BAR_COLORS[budget.status],
                                            }}
                                        />
                                    </div>

                                    <p
                                        className="mt-2 flex items-center gap-1.5 text-xs font-medium"
                                        style={{
                                            color:
                                                budget.status === "ok" ? "#5b6b65" : BAR_COLORS[budget.status],
                                        }}
                                    >
                                        <StatusIcon size={13} />
                                        {summaryLine(budget)}
                                    </p>
                                </li>
                            );
                        })}
                    </ul>
                </>
            )}
        </Panel>
    );
}