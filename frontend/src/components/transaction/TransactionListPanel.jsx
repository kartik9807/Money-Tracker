import {
    ArrowDownLeft,
    ArrowLeftRight,
    ArrowUpRight,
    Pause,
    Pencil,
    Plus,
    Repeat2,
    RotateCcw,
    Search,
    SlidersHorizontal,
    Tag,
    Trash2,
    Wallet,
    X,
} from "lucide-react";
import { focusRing, ghostBtn, primaryBtn } from "../../utils/styleClass.jsx";
import {
    CATEGORIES,
    PAGE_SIZE,
    TYPE_FILTERS,
    dayLabel,
    fieldClass,
    findCategory,
    formatMoney,
    formatShortDate,
    labelClass,
    titleCase,
} from "./transactionData.js";
import { Segmented } from "./TransactionUI.jsx";

const TransactionListPanel = ({
    accounts,
    allTransactions,
    filteredTransactions,
    visibleTransactions,
    groups,
    remaining,
    search,
    onSearchChange,
    typeFilter,
    onTypeFilterChange,
    showFilters,
    onToggleFilters,
    categoryFilter,
    onCategoryFilterChange,
    accountFilter,
    onAccountFilterChange,
    fromDate,
    onFromDateChange,
    toDate,
    onToDateChange,
    activeChips,
    resetFilters,
    hasActiveFilters,
    isLoading,
    onAdd,
    onEdit,
    onDelete,
    onShowMore,
}) => (
    <>
        <div className="border-b border-[#edf1ee] p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="flex flex-1 items-center gap-2 rounded-xl border border-transparent bg-[#f3f6f2] px-3.5 py-2.5 transition-all duration-200 focus-within:border-[#0f3d33] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#c9a227]/20">
                    <Search size={16} className="shrink-0 text-[#829088]" />
                    <input
                        value={search}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder="Search description, category, account or payment method..."
                        aria-label="Search transactions"
                        className="w-full bg-transparent text-sm outline-none placeholder:text-[#829088]"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => onSearchChange("")}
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

                <div className="flex flex-wrap items-center gap-3">
                    <Segmented
                        options={TYPE_FILTERS}
                        value={typeFilter}
                        onChange={onTypeFilterChange}
                        label="Transaction type"
                        size="sm"
                    />

                    <button
                        type="button"
                        onClick={onToggleFilters}
                        aria-expanded={showFilters}
                        className={
                            "inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all duration-200 active:scale-95 " +
                            (showFilters
                                ? "border-[#0f3d33] bg-[#eaf2ee] text-[#0f3d33] "
                                : "border-[#cfd9d3] text-[#14201c] hover:border-[#0f3d33] hover:bg-[#eaf2ee] ") +
                            focusRing
                        }
                    >
                        <SlidersHorizontal size={16} />
                        Filters
                        {activeChips.length > 0 && (
                            <span className="rounded-full bg-[#0f3d33] px-2 py-0.5 text-[10px] font-bold text-white">
                                {activeChips.length}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {showFilters && (
                <div className="mt-4 grid animate-[tx-pop_0.2s_ease-out_both] grid-cols-1 gap-4 rounded-xl bg-[#f3f6f2] p-4 motion-reduce:animate-none sm:grid-cols-2 xl:grid-cols-4">
                    <div>
                        <label htmlFor="filterCategory" className={labelClass}>
                            Category
                        </label>
                        <select
                            id="filterCategory"
                            value={categoryFilter}
                            onChange={(event) =>
                                onCategoryFilterChange(event.target.value)
                            }
                            className={fieldClass}
                        >
                            <option value="all">All categories</option>
                            {CATEGORIES.map((item) => (
                                <option key={item.name} value={item.name}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="filterAccount" className={labelClass}>
                            Account
                        </label>
                        <select
                            id="filterAccount"
                            value={accountFilter}
                            onChange={(event) =>
                                onAccountFilterChange(event.target.value)
                            }
                            className={fieldClass}
                        >
                            <option value="all">All accounts</option>
                            <option value="none">No account (cash)</option>
                            {accounts.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="filterFrom" className={labelClass}>
                            From date
                        </label>
                        <input
                            id="filterFrom"
                            type="date"
                            max={toDate || undefined}
                            value={fromDate}
                            onChange={(event) =>
                                onFromDateChange(event.target.value)
                            }
                            className={fieldClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="filterTo" className={labelClass}>
                            To date
                        </label>
                        <input
                            id="filterTo"
                            type="date"
                            min={fromDate || undefined}
                            value={toDate}
                            onChange={(event) => onToDateChange(event.target.value)}
                            className={fieldClass}
                        />
                    </div>
                </div>
            )}

            {activeChips.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                    {activeChips.map((chip) => (
                        <span
                            key={chip.key}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf2ee] py-1 pl-3 pr-1.5 text-xs font-semibold text-[#0f3d33]"
                        >
                            {chip.label}
                            <button
                                type="button"
                                onClick={chip.clear}
                                aria-label={`Remove filter ${chip.label}`}
                                className={
                                    "grid h-4 w-4 cursor-pointer place-items-center rounded-full hover:bg-[#0f3d33] hover:text-white " +
                                    focusRing
                                }
                            >
                                <X size={10} />
                            </button>
                        </span>
                    ))}

                    <button
                        type="button"
                        onClick={resetFilters}
                        className={
                            "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[#5b6b65] transition-colors hover:text-[#0f3d33] " +
                            focusRing
                        }
                    >
                        <RotateCcw size={12} />
                        Clear all
                    </button>
                </div>
            )}

            <div className="mt-4 flex items-center justify-between text-sm text-[#5b6b65]">
                <span>
                    Showing{" "}
                    <strong className="text-[#14201c]">
                        {visibleTransactions.length}
                    </strong>{" "}
                    of{" "}
                    <strong className="text-[#14201c]">
                        {filteredTransactions.length}
                    </strong>
                </span>
                <span className="hidden text-xs text-[#829088] sm:inline">
                    Newest first
                </span>
            </div>
        </div>

        {isLoading && (
            <div className="divide-y divide-[#edf1ee]" aria-busy="true">
                {[0, 1, 2, 3, 4].map((item) => (
                    <div
                        key={item}
                        className="flex animate-pulse items-center gap-4 px-5 py-4"
                    >
                        <span className="h-11 w-11 rounded-xl bg-[#eef2ef]" />
                        <div className="flex-1 space-y-2">
                            <span className="block h-3 w-1/3 rounded bg-[#eef2ef]" />
                            <span className="block h-2.5 w-1/2 rounded bg-[#f3f6f2]" />
                        </div>
                        <span className="h-4 w-20 rounded bg-[#eef2ef]" />
                    </div>
                ))}
            </div>
        )}

        {!isLoading && filteredTransactions.length === 0 && (
            <div className="px-5 py-16 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#eaf2ee] text-[#0f3d33]">
                    <Wallet size={26} />
                </span>

                {allTransactions.length === 0 ? (
                    <>
                        <h3 className="mt-4 text-sm font-semibold">
                            No transactions yet
                        </h3>
                        <p className="mt-1 text-xs text-[#829088]">
                            Record your first income or expense to see it here.
                        </p>
                        <button
                            type="button"
                            onClick={onAdd}
                            className={primaryBtn + " mx-auto mt-4"}
                        >
                            <Plus size={16} />
                            Add transaction
                        </button>
                    </>
                ) : (
                    <>
                        <h3 className="mt-4 text-sm font-semibold">
                            No matching transactions
                        </h3>
                        <p className="mt-1 text-xs text-[#829088]">
                            Try a different search or change your filters.
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className={ghostBtn + " mx-auto mt-4"}
                            >
                                <RotateCcw size={15} />
                                Clear filters
                            </button>
                        )}
                    </>
                )}
            </div>
        )}

        {!isLoading &&
            groups.map((group) => (
                <div key={group.date}>
                    <div className="flex items-center justify-between gap-3 border-y border-[#edf1ee] bg-[#f7f9f7] px-5 py-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#5b6b65]">
                            {dayLabel(group.date)}
                        </p>
                        <p
                            className={`text-xs font-semibold tabular-nums ${
                                group.net < 0
                                    ? "text-[#b4533c]"
                                    : "text-[#0f766e]"
                            }`}
                        >
                            {group.net < 0 ? "−" : "+"}
                            {formatMoney(Math.abs(group.net))}
                        </p>
                    </div>

                    <div className="divide-y divide-[#edf1ee]">
                        {group.items.map((item) => {
                            const isIncome = item.type === "income";
                            const isTransfer = item.type === "transfer";
                            const Icon = isIncome
                                ? ArrowDownLeft
                                : isTransfer
                                  ? ArrowLeftRight
                                  : (findCategory(item.categoryLabel)?.icon ?? Tag);

                            return (
                                <div
                                    key={item.id}
                                    className="group flex flex-col gap-3 px-4 py-4 transition-colors duration-200 hover:bg-[#fafcfb] sm:flex-row sm:items-center sm:px-5"
                                >
                                    <div className="flex min-w-0 flex-1 items-center gap-3">
                                        <span
                                            className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
                                                isIncome
                                                    ? "bg-[#eaf2ee] text-[#0f766e]"
                                                    : isTransfer
                                                      ? "bg-[#e9eef9] text-[#4766a8]"
                                                      : "bg-[#fbefeb] text-[#b4533c]"
                                            }`}
                                        >
                                            <Icon size={20} />
                                        </span>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="truncate text-sm font-semibold">
                                                    {item.description}
                                                </p>
                                                {item.isRecurring && (
                                                    <span
                                                        title={
                                                            item.nextRunAt &&
                                                            item.ruleActive !== false
                                                                ? `Next run ${formatShortDate(item.nextRunAt)}`
                                                                : undefined
                                                        }
                                                        className={
                                                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold " +
                                                            (item.ruleActive === false
                                                                ? "bg-[#eef2ef] text-[#5b6b65]"
                                                                : "bg-[#f8f0d8] text-[#8b6a12]")
                                                        }
                                                    >
                                                        {item.ruleActive === false ? (
                                                            <Pause size={11} />
                                                        ) : (
                                                            <Repeat2 size={11} />
                                                        )}
                                                        {item.ruleActive === false
                                                            ? "Paused"
                                                            : item.frequency
                                                              ? titleCase(
                                                                    item.frequency,
                                                                )
                                                              : "Recurring"}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1 truncate text-xs text-[#829088]">
                                                {[
                                                    titleCase(item.categoryLabel),
                                                    item.accountLabel,
                                                    item.paymentMethod,
                                                ]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                                        <p
                                            className={`whitespace-nowrap text-sm font-semibold tabular-nums ${
                                                isIncome
                                                    ? "text-[#0f766e]"
                                                    : "text-[#14201c]"
                                            }`}
                                        >
                                            {isIncome
                                                ? "+"
                                                : isTransfer
                                                  ? ""
                                                  : "−"}
                                            {formatMoney(item.amount)}
                                        </p>

                                        <div className="flex items-center gap-1 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                                            {!isTransfer && (
                                                <button
                                                    type="button"
                                                    onClick={() => onEdit(item)}
                                                    aria-label={`Edit ${item.description}`}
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
                                                onClick={() => onDelete(item)}
                                                aria-label={`Delete ${item.description}`}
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
                            );
                        })}
                    </div>
                </div>
            ))}

        {!isLoading && remaining > 0 && (
            <div className="border-t border-[#edf1ee] p-4">
                <button
                    type="button"
                    onClick={onShowMore}
                    className={
                        "flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#0f3d33]/40 py-3 text-sm font-semibold text-[#0f3d33] transition-all duration-200 hover:border-solid hover:border-[#0f3d33] hover:bg-[#eaf2ee] active:scale-[0.99] " +
                        focusRing
                    }
                >
                    Show {Math.min(PAGE_SIZE, remaining)} more
                    <span className="text-xs font-medium text-[#5b6b65]">
                        ({remaining} left)
                    </span>
                </button>
            </div>
        )}
    </>
);

export default TransactionListPanel;
