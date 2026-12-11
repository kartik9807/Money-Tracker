import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowLeftRight, TrendingDown, TrendingUp, Wallet } from "lucide-react";

import { useStatistics } from "../hooks/useStatistics.jsx";
import { useTransaction } from "../hooks/useTransaction.jsx";
import {
    createBudget,
    deleteBudget as deleteBudgetRequest,
    updateBudget,
} from "../services/budgetService.js";
import {
    PERIODS,
    deriveInsights,
    deriveSummary,
    describeBudget,
    fillTrend,
    getPeriodLabel,
    getPeriodRange,
    normalizeTransaction,
    percentChange,
    shiftAnchor,
    sortBudgets,
    todayKey,
} from "../components/statistics/statisticsFormat.js";

import BudgetPanel from "../components/statistics/BudgetPanel.jsx";
import BudgetDialog from "../components/statistics/BudgetDialog.jsx";
import CategoryBreakdown from "../components/statistics/CategoryBreakdown.jsx";
import DayTransactions from "../components/statistics/DayTransactions.jsx";
import InsightsStrip from "../components/statistics/InsightsStrip.jsx";
import PaymentMethodChart from "../components/statistics/PaymentMethodChart.jsx";
import PeriodSwitcher from "../components/statistics/PeriodSwitcher.jsx";
import SpendingCalendar from "../components/statistics/SpendingCalendar.jsx";
import StatCard from "../components/statistics/StatCard.jsx";
import TrendChart from "../components/statistics/TrendChart.jsx";

const rise = (delay) => ({
    className: "animate-[st-rise_0.5s_ease-out_both] motion-reduce:animate-none",
    style: { animationDelay: `${delay}ms` },
});

export default function Statistics() {
    const [period, setPeriod] = useState("monthly");
    // The selected day. It decides which week / month / year is shown and which
    // day the calendar and the "Daily transactions" list point at.
    const [anchor, setAnchor] = useState(todayKey);
    const [calendarMonth, setCalendarMonth] = useState(() => todayKey().slice(0, 7));
    const [budgetDialogOpen, setBudgetDialogOpen] = useState(false);
    const [editingBudget, setEditingBudget] = useState(null);
    const [budgetSaving, setBudgetSaving] = useState(false);
    const [budgetError, setBudgetError] = useState("");
    const [budgetActionError, setBudgetActionError] = useState("");
    const [deletingBudgetId, setDeletingBudgetId] = useState(null);

    // Keep the calendar on the month of the selected day
    useEffect(() => {
        setCalendarMonth(anchor.slice(0, 7));
    }, [anchor]);

    const range = useMemo(() => getPeriodRange(period, anchor), [period, anchor]);
    const compare = useMemo(
        () => getPeriodRange(period, shiftAnchor(period, anchor, -1)),
        [period, anchor]
    );

    const {
        stats,
        statsLoading: loading,
        statsError: error,
        loadStats,
        calendar: calendarRows,
        loadCalendar,
    } = useStatistics();

    const { transactions } = useTransaction();

    // Ask the provider for the selected period. After an add / edit / delete the
    // provider repeats the last request by itself.
    useEffect(() => {
        loadStats({
            period,
            from: range.from,
            to: range.to,
            compareFrom: compare.from,
            compareTo: compare.to,
        });
    }, [loadStats, period, range.from, range.to, compare.from, compare.to, transactions]);

    useEffect(() => {
        loadCalendar(calendarMonth);
    }, [loadCalendar, calendarMonth]);

    const reload = () => loadStats();
    const saveBudget = async (payload) => {
        setBudgetSaving(true);
        setBudgetError("");
        try {
            const response = editingBudget
                ? await updateBudget(editingBudget.id, payload)
                : await createBudget(payload);
            if (!response?.success) {
                throw new Error(response?.message || "Couldn't save the budget");
            }
            await loadStats();
            setBudgetDialogOpen(false);
            setEditingBudget(null);
        } catch (saveError) {
            setBudgetError(
                saveError?.response?.data?.message || saveError?.message || "Couldn't save the budget"
            );
        } finally {
            setBudgetSaving(false);
        }
    };
    const removeBudget = async (budget) => {
        const month = budget.startDate.slice(0, 7);
        if (!window.confirm(`Delete the ${budget.categoryName} budget for ${month}?`)) return;

        setDeletingBudgetId(budget.id);
        setBudgetActionError("");
        try {
            const response = await deleteBudgetRequest(budget.id);
            if (!response?.success) {
                throw new Error(response?.message || "Couldn't delete the budget");
            }
            await loadStats();
        } catch (deleteError) {
            setBudgetActionError(
                deleteError?.response?.data?.message ||
                    deleteError?.message ||
                    "Couldn't delete the budget"
            );
        } finally {
            setDeletingBudgetId(null);
        }
    };

    /* Shape what the backend sent into what the components draw */
    const summary = useMemo(() => deriveSummary(stats?.summary), [stats]);
    const previous = stats?.previous ?? {};
    const trend = useMemo(() => fillTrend(period, range, stats?.trend), [period, range, stats]);
    const insights = useMemo(
        () =>
            deriveInsights({
                summary,
                categories: stats?.categories,
                insights: stats?.insights,
                range,
            }),
        [summary, stats, range]
    );
    const budgets = useMemo(
        () => sortBudgets((stats?.budgets ?? []).map(describeBudget)),
        [stats]
    );
    const calendarDays = useMemo(
        () => Object.fromEntries((calendarRows ?? []).map((row) => [row.date, row])),
        [calendarRows]
    );
    // The selected day, taken from the loaded transactions (no endpoint needed)
    const dayItems = useMemo(
        () =>
            (transactions ?? [])
                .filter((item) => String(item.transactionDate ?? "").slice(0, 10) === anchor)
                .map(normalizeTransaction),
        [transactions, anchor]
    );

    const label = getPeriodLabel(period, range);
    const previousLabel = PERIODS.find((item) => item.key === period)?.previous ?? "";
    const canGoNext = range.to < todayKey();

    // First load (nothing to show yet)
    if (!stats) {
        return (
            <div className="mx-auto w-full max-w-[1600px] space-y-6" aria-busy={loading}>
                {error ? (
                    <div
                        role="alert"
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f3c9c4] bg-[#fef3f2] p-5 text-sm font-medium text-[#b42318]"
                    >
                        <span className="flex items-center gap-2">
                            <AlertTriangle size={18} />
                            Couldn't load statistics: {error}
                        </span>
                        <button
                            type="button"
                            onClick={reload}
                            className="cursor-pointer rounded-lg bg-[#b42318] px-3 py-1.5 text-white transition-colors hover:bg-[#912018]"
                        >
                            Try again
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="h-10 w-72 animate-pulse rounded-xl bg-[#eef2ef]" />
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {[0, 1, 2, 3].map((item) => (
                                <div key={item} className="h-36 animate-pulse rounded-2xl bg-[#eef2ef]" />
                            ))}
                        </div>
                        <div className="h-80 animate-pulse rounded-2xl bg-[#eef2ef]" />
                    </>
                )}
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-10 font-['Figtree',system-ui,sans-serif] text-[#14201c]">
            <style>{`@keyframes st-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`}</style>

            {/* Heading and period controls */}
            <div {...rise(0)} className={rise(0).className + " space-y-5"}>
                <div className="flex items-center gap-3">
                    <span className="h-14 w-1.5 shrink-0 rounded-full bg-[#0f3d33]" aria-hidden="true" />
                    <div>
                        <h1 className="font-['Unbounded',sans-serif] text-2xl font-semibold tracking-tight">
                            Statistics
                        </h1>
                        <p className="mt-1 text-sm text-[#5b6b65]">
                            Understand your spending, income and budget performance.
                        </p>
                    </div>
                </div>

                <PeriodSwitcher
                    period={period}
                    onPeriodChange={setPeriod}
                    label={label}
                    onPrev={() => setAnchor((current) => shiftAnchor(period, current, -1))}
                    onNext={() => setAnchor((current) => shiftAnchor(period, current, 1))}
                    canGoNext={canGoNext}
                    showToday={anchor !== todayKey()}
                    onToday={() => setAnchor(todayKey())}
                />

                {error && (
                    <p
                        role="alert"
                        className="flex items-center gap-2 rounded-xl bg-[#fef3f2] px-4 py-3 text-sm font-medium text-[#b42318]"
                    >
                        <AlertTriangle size={16} />
                        Couldn't refresh: {error}
                        <button
                            type="button"
                            onClick={reload}
                            className="ml-1 cursor-pointer underline underline-offset-2"
                        >
                            Retry
                        </button>
                    </p>
                )}
            </div>

            {/* While a new period loads, the previous numbers stay on screen, slightly dimmed */}
            <div
                aria-busy={loading}
                className={"space-y-6 transition-opacity duration-200 " + (loading ? "opacity-60" : "")}
            >
                {/* Summary cards */}
                <div
                    {...rise(60)}
                    className={rise(60).className + " grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"}
                >
                    <StatCard
                        title="Total income"
                        amount={summary.income}
                        icon={TrendingUp}
                        tone="income"
                        goodWhen="up"
                        change={percentChange(summary.income, Number(previous.income) || 0)}
                        note={`vs ${previousLabel}`}
                    />
                    <StatCard
                        title="Total expenses"
                        amount={summary.expenses}
                        icon={TrendingDown}
                        tone="expense"
                        goodWhen="down"
                        change={percentChange(summary.expenses, Number(previous.expenses) || 0)}
                        note={`vs ${previousLabel}`}
                    />
                    <StatCard
                        title="Transfers"
                        amount={summary.transfers}
                        icon={ArrowLeftRight}
                        tone="transfer"
                        note="Money moved between accounts"
                    />
                    <StatCard
                        title="Net cash flow"
                        amount={summary.net}
                        icon={Wallet}
                        variant="dark"
                        negative={summary.net < 0}
                        note="Income minus expenses"
                    />
                </div>

                <div {...rise(100)} className={rise(100).className}>
                    <InsightsStrip insights={insights} />
                </div>

                {/* Trend and categories */}
                <div
                    {...rise(140)}
                    className={rise(140).className + " grid gap-6 xl:grid-cols-[1.5fr_1fr]"}
                >
                    <TrendChart data={trend} period={period} />
                    <CategoryBreakdown data={stats.categories} />
                </div>

                {/* Payment methods and budgets */}
                <div {...rise(180)} className={rise(180).className + " grid gap-6 xl:grid-cols-2"}>
                    <PaymentMethodChart data={stats.payments ?? []} />
                    <BudgetPanel
                        budgets={budgets}
                        actionError={budgetActionError}
                        deletingBudgetId={deletingBudgetId}
                        onCreateBudget={() => {
                            setBudgetError("");
                            setBudgetActionError("");
                            setEditingBudget(null);
                            setBudgetDialogOpen(true);
                        }}
                        onEditBudget={(budget) => {
                            setBudgetError("");
                            setBudgetActionError("");
                            setEditingBudget(budget);
                            setBudgetDialogOpen(true);
                        }}
                        onDeleteBudget={removeBudget}
                    />
                </div>
            </div>

            {/* Calendar and the selected day */}
            <div
                {...rise(220)}
                className={rise(220).className + " grid gap-6 xl:grid-cols-[1fr_1.2fr]"}
            >
                <SpendingCalendar
                    month={calendarMonth}
                    onMonthChange={setCalendarMonth}
                    days={calendarDays}
                    selectedDate={anchor}
                    onSelect={setAnchor}
                    range={range}
                />
                <DayTransactions date={anchor} items={dayItems} />
            </div>

            {budgetDialogOpen && (
                <BudgetDialog
                    key={editingBudget?.id ?? "new-budget"}
                    open
                    month={editingBudget?.startDate?.slice(0, 7) ?? anchor.slice(0, 7)}
                    referenceDate={anchor}
                    budget={editingBudget}
                    saving={budgetSaving}
                    error={budgetError}
                    onClose={() => setBudgetDialogOpen(false)}
                    onSubmit={saveBudget}
                />
            )}
        </div>
    );
}