import {
    ArrowLeftRight,
    CircleDollarSign,
    Plus,
    TrendingDown,
    TrendingUp,
    Wallet,
} from "lucide-react";
import { focusRing } from "../../utils/styleClass.jsx";
import { PERIODS } from "./dashboardData.js";
import { Segmented, SummaryCard } from "./DashboardUI.jsx";

const DashboardOverview = ({
    greeting,
    firstName,
    onNavigateTransactions,
    onAddAccount,
    period,
    onPeriodChange,
    totalBalance,
    isLoadingAccounts,
    accountCount,
    statistics,
}) => {
    const periodPhrase =
        PERIODS.find((item) => item.key === period)?.phrase ?? "";
    const netCashFlow = statistics.netCashFlow;

    return (
        <>
            <section
                style={{ animationDelay: "0ms" }}
                className="animate-[db-rise_0.5s_ease-out_both] motion-reduce:animate-none flex flex-col justify-between gap-5 sm:flex-row sm:items-center"
            >
                <div className="flex items-center gap-3">
                    <span
                        className="h-14 w-1.5 shrink-0 rounded-full bg-[#0f3d33]"
                        aria-hidden="true"
                    />
                    <div>
                        <p className="text-sm font-medium text-[#5b6b65]">
                            Your money, in perspective
                        </p>

                        <h1 className="mt-1 font-['Unbounded',sans-serif] text-xl font-semibold tracking-tight sm:text-2xl">
                            {greeting}
                            {firstName ? `, ${firstName}` : ""}.
                        </h1>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={onNavigateTransactions}
                        className={
                            "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#cfd9d3] bg-white px-4 py-2.5 text-sm font-semibold text-[#14201c] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0f3d33] hover:bg-[#eaf2ee] active:scale-95 " +
                            focusRing
                        }
                    >
                        <ArrowLeftRight size={16} />
                        Transactions
                    </button>

                    <button
                        type="button"
                        onClick={onAddAccount}
                        className={
                            "group inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0f3d33] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_18px_-10px_rgba(15,61,51,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0b2e26] active:translate-y-0 active:scale-95 " +
                            focusRing
                        }
                    >
                        <Plus
                            size={17}
                            className="transition-transform duration-200 group-hover:rotate-90"
                        />
                        Add account
                    </button>
                </div>
            </section>

            <section
                style={{ animationDelay: "60ms" }}
                className="animate-[db-rise_0.5s_ease-out_both] motion-reduce:animate-none flex flex-wrap items-center justify-between gap-3"
            >
                <div>
                    <h2 className="font-['Unbounded',sans-serif] text-sm font-semibold">
                        Financial overview
                    </h2>
                    <p className="mt-1 text-xs text-[#829088]">
                        A snapshot of your money.
                    </p>
                </div>

                <Segmented
                    options={PERIODS}
                    value={period}
                    onChange={onPeriodChange}
                    label="Summary period"
                />
            </section>

            <section
                style={{ animationDelay: "120ms" }}
                className="animate-[db-rise_0.5s_ease-out_both] motion-reduce:animate-none grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
                <SummaryCard
                    label="Total balance"
                    amount={totalBalance}
                    description={
                        isLoadingAccounts
                            ? "Loading accounts..."
                            : `Across ${accountCount} ${accountCount === 1 ? "account" : "accounts"}`
                    }
                    icon={Wallet}
                    variant="dark"
                />

                <SummaryCard
                    label="Total income"
                    amount={statistics.totalIncome}
                    description={`${statistics.incomeCount} ${statistics.incomeCount === 1 ? "transaction" : "transactions"} · Money received ${periodPhrase}`}
                    icon={TrendingUp}
                />

                <SummaryCard
                    label="Total expenses"
                    amount={statistics.totalExpense}
                    description={`${statistics.expenseCount} ${statistics.expenseCount === 1 ? "transaction" : "transactions"} · Money spent ${periodPhrase}`}
                    icon={TrendingDown}
                />

                <SummaryCard
                    label="Net cash flow"
                    amount={netCashFlow}
                    negative={netCashFlow < 0}
                    description={
                        netCashFlow < 0
                            ? "Spending is higher than income"
                            : "Income minus expenses"
                    }
                    icon={CircleDollarSign}
                />
            </section>
        </>
    );
};

export default DashboardOverview;
