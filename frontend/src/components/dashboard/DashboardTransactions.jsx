import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
    ArrowDownLeft,
    ArrowLeftRight,
    ArrowUpRight,
    Film,
    Receipt,
    Search,
    ShoppingBag,
    Utensils,
    X,
} from "lucide-react";
import { focusRing } from "../../utils/styleClass.jsx";
import { currency, TX_FILTERS } from "./dashboardData.js";
import { Segmented } from "./DashboardUI.jsx";

const getTransactionIcon = (category, type) => {
    if (type === "income") return ArrowDownLeft;
    if (category === "Food") return Utensils;
    if (category === "Shopping") return ShoppingBag;
    if (category === "Entertainment") return Film;
    if (category === "Bills") return Receipt;
    return ArrowUpRight;
};

const formatDate = (value) => {
    const date = new Date(value);
    const startOfDay = (day) =>
        new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
    const diff = Math.round(
        (startOfDay(new Date()) - startOfDay(date)) / 86400000,
    );

    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";

    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

const DashboardTransactions = ({
    transactions,
    period,
    txFilter,
    onTxFilterChange,
    transactionSearch,
    onTransactionSearchChange,
}) => {
    const recentTransactions = useMemo(() => {
        const term = transactionSearch.trim().toLowerCase();
        const now = new Date();
        const filteredByPeriod =
            period === "all"
                ? transactions
                : transactions.filter((transaction) => {
                      const date = new Date(transaction.transactionDate);

                      if (period === "week") {
                          const start = new Date(now);
                          start.setDate(now.getDate() - 6);
                          start.setHours(0, 0, 0, 0);
                          return date >= start && date <= now;
                      }

                      return (
                          date.getFullYear() === now.getFullYear() &&
                          date.getMonth() === now.getMonth()
                      );
                  });

        return [...filteredByPeriod]
            .filter((item) => txFilter === "all" || item.type === txFilter)
            .filter(
                (item) =>
                    !term ||
                    item.description.toLowerCase().includes(term) ||
                    item.category.toLowerCase().includes(term),
            )
            .sort(
                (a, b) =>
                    new Date(b.transactionDate) - new Date(a.transactionDate),
            )
            .slice(0, 5);
    }, [transactions, period, txFilter, transactionSearch]);

    return (
        <div className="min-w-0 overflow-hidden rounded-2xl border border-[#e3eae6] bg-white">
            <div className="flex flex-col justify-between gap-3 border-b border-[#edf1ee] p-5 sm:flex-row sm:items-center">
                <div>
                    <h2 className="font-['Unbounded',sans-serif] text-sm font-semibold">
                        Recent transactions
                    </h2>
                    <p className="mt-1 text-xs text-[#829088]">
                        Keep track of where your money goes.
                    </p>
                </div>

                <Link
                    to="/transactions"
                    className={
                        "group inline-flex items-center gap-1 text-sm font-semibold text-[#0f3d33] transition-colors hover:text-[#a17b17] " +
                        focusRing
                    }
                >
                    View all
                    <ArrowUpRight
                        size={15}
                        className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                </Link>
            </div>

            <div className="flex flex-col gap-3 border-b border-[#edf1ee] px-5 py-3 sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center gap-2 rounded-xl border border-transparent bg-[#f3f6f2] px-3 py-2 transition-all duration-200 focus-within:border-[#0f3d33] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#c9a227]/20">
                    <Search size={15} className="shrink-0 text-[#829088]" />
                    <input
                        type="text"
                        placeholder="Search recent transactions..."
                        value={transactionSearch}
                        onChange={(event) =>
                            onTransactionSearchChange(event.target.value)
                        }
                        className="w-full bg-transparent text-sm outline-none placeholder:text-[#829088]"
                        aria-label="Search transactions"
                    />
                    {transactionSearch && (
                        <button
                            type="button"
                            onClick={() => onTransactionSearchChange("")}
                            aria-label="Clear search"
                            className={
                                "grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-full text-[#829088] hover:bg-[#e3eae6] hover:text-[#14201c] " +
                                focusRing
                            }
                        >
                            <X size={12} />
                        </button>
                    )}
                </div>

                <Segmented
                    options={TX_FILTERS}
                    value={txFilter}
                    onChange={onTxFilterChange}
                    label="Transaction type"
                    size="sm"
                />
            </div>

            <div className="divide-y divide-[#edf1ee]">
                {recentTransactions.length === 0 && (
                    <div className="p-10 text-center">
                        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f3f6f2] text-[#829088]">
                            <ArrowLeftRight size={26} />
                        </span>
                        <p className="mt-4 text-sm font-semibold">
                            {transactionSearch || txFilter !== "all"
                                ? "No matching transactions"
                                : "No transactions yet"}
                        </p>
                        <p className="mt-1 text-xs text-[#829088]">
                            {transactionSearch || txFilter !== "all"
                                ? "Try a different search or filter."
                                : "Your activity will appear here."}
                        </p>
                    </div>
                )}

                {recentTransactions.map((transaction) => {
                    const isIncome = transaction.type === "income";
                    const Icon = getTransactionIcon(
                        transaction.category,
                        transaction.type,
                    );

                    return (
                        <div
                            key={transaction._id}
                            className="group flex items-center gap-3 px-5 py-4 transition-colors duration-200 hover:bg-[#fafcfb]"
                        >
                            <span
                                className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
                                    isIncome
                                        ? "bg-[#eaf2ee] text-[#0f766e]"
                                        : "bg-[#fbefeb] text-[#b4533c]"
                                }`}
                            >
                                <Icon size={19} />
                            </span>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">
                                    {transaction.description}
                                </p>
                                <p className="mt-1 truncate text-xs text-[#829088]">
                                    {transaction.category}
                                    {" · "}
                                    {transaction.account}
                                </p>
                            </div>

                            <div className="shrink-0 text-right">
                                <p
                                    className={`text-sm font-semibold tabular-nums ${
                                        isIncome
                                            ? "text-[#0f766e]"
                                            : "text-[#14201c]"
                                    }`}
                                >
                                    {isIncome ? "+" : "−"}
                                    {currency(transaction.amount)}
                                </p>
                                <p className="mt-1 text-xs text-[#829088]">
                                    {formatDate(transaction.transactionDate)}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="border-t border-[#edf1ee] bg-[#fafcfb] px-5 py-3">
                <p className="text-xs text-[#829088]">
                    Showing up to 5 recent transactions.
                </p>
            </div>
        </div>
    );
};

export default DashboardTransactions;
