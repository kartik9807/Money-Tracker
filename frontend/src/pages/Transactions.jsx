import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Plus } from "lucide-react";

import { useAccount } from "../hooks/useAccount.jsx";
import { useTransaction } from "../hooks/useTransaction.jsx";
import { toastConfig } from "../utils/toastConfig.jsx";
import { primaryBtn } from "../utils/styleClass.jsx";

import {
    PAGE_SIZE,
    isLinkedMethod,
    categoryKey,
    findCategory,
    today,
    formatShortDate,
    previewSchedule,
    normalizeTransaction,
    normalizeRule,
    emptyForm,
    addInterval,
} from "../components/transaction/transactionData.js";
import { Segmented, TypeToggle } from "../components/transaction/TransactionUI.jsx";
import TransactionSummary from "../components/transaction/TransactionSummary.jsx";
import TransactionListPanel from "../components/transaction/TransactionListPanel.jsx";
import RecurringTransactionsList from "../components/transaction/RecurringTransactionsList.jsx";
import TransactionDialogs from "../components/transaction/TransactionDialogs.jsx";

const Transactions = () => {
    const { Accounts } = useAccount();
    const {
        transactions,
        recurringTransactions,
        addTransaction,
        editTransaction,
        removeTransaction,
        toggleActive,
        editRecurring,
        removeRecurring,
    } = useTransaction();
    const accounts = useMemo(
        () =>
            (Accounts ?? []).map((item) => ({
                id: item._id ?? item.id,
                name: item.name ?? item.accountName ?? "",
            })),
        [Accounts]
    );

    const isLoading = transactions == null;

    const [form, setForm] = useState(() => emptyForm());
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editingRecurring, setEditingRecurring] = useState(false);
    const [formError, setFormError] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const [removeTarget, setRemoveTarget] = useState(null);
    const [removeError, setRemoveError] = useState("");
    const [isRemoving, setIsRemoving] = useState(false);

    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [accountFilter, setAccountFilter] = useState("all");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [showFilters, setShowFilters] = useState(false);
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
    const [view, setView] = useState("transactions"); // "transactions" | "recurring"
    const [togglingIds, setTogglingIds] = useState(() => new Set());

    // Editing / deleting a recurring rule
    const [editingRule, setEditingRule] = useState(null);
    const [ruleForm, setRuleForm] = useState(null);
    const [ruleError, setRuleError] = useState("");
    const [isSavingRule, setIsSavingRule] = useState(false);
    const [ruleRemoveTarget, setRuleRemoveTarget] = useState(null);
    const [ruleRemoveError, setRuleRemoveError] = useState("");
    const [isRemovingRule, setIsRemovingRule] = useState(false);

    const accountMap = useMemo(() => new Map(accounts.map((item) => [item.id, item])), [accounts]);

    // Flat, display-ready list (names resolved, search text prepared once)
    const allTransactions = useMemo(
        () =>
            (transactions ?? []).map((item) => {
                const base = normalizeTransaction(item);
                const categoryLabel =
                    findCategory(base.categoryName)?.name || base.categoryName || "Uncategorized";
                // Cash (and other unlinked) transactions have no account
                const accountLabel = base.accountId
                    ? accountMap.get(base.accountId)?.name || base.accountName || "Account"
                    : "";

                return {
                    ...base,
                    categoryLabel,
                    accountLabel,
                    searchText: [base.description, categoryLabel, accountLabel, base.paymentMethod]
                        .join(" ")
                        .toLowerCase(),
                };
            }),
        [transactions, accountMap]
    );

    // Category names seen on the populated transactions (id -> name). A rule only carries
    // categoryId as a plain id, so its category name is looked up here.
    const categoryNameById = useMemo(() => {
        const map = new Map();

        (transactions ?? []).forEach((item) => {
            const category = item.categoryId;

            if (category && typeof category === "object" && category._id) {
                map.set(category._id, category.name);
            }
        });

        return map;
    }, [transactions]);

    // Recurring rules: the list from the hook when it has one, otherwise the rules found
    // on the populated recurringTransactionId of the transactions
    const rules = useMemo(() => {
        const fromTransactions = [
            ...new Map(
                (transactions ?? [])
                    .map((item) => item.recurringTransactionId)
                    .filter((rule) => rule && typeof rule === "object")
                    .map((rule) => [rule._id ?? rule.id, rule])
            ).values(),
        ];

        const source = recurringTransactions?.length ? recurringTransactions : fromTransactions;

        return source
            .map(normalizeRule)
            .map((rule) => {
                const categoryName = rule.categoryName ?? categoryNameById.get(rule.categoryId);

                return {
                    ...rule,
                    categoryLabel:
                        findCategory(categoryName)?.name || categoryName || "Uncategorized",
                    accountLabel: rule.accountId
                        ? accountMap.get(rule.accountId)?.name || rule.accountName || "Account"
                        : "",
                };
            })
            .sort(
                (a, b) =>
                    Number(b.isActive) - Number(a.isActive) ||
                    (a.nextRunAt || "9999").localeCompare(b.nextRunAt || "9999")
            );
    }, [recurringTransactions, transactions, accountMap, categoryNameById]);

    const filteredTransactions = useMemo(() => {
        const term = search.trim().toLowerCase();

        return allTransactions
            .filter(
                (item) =>
                    (!term || item.searchText.includes(term)) &&
                    (typeFilter === "all" || item.type === typeFilter) &&
                    (categoryFilter === "all" ||
                        categoryKey(item.categoryLabel) === categoryKey(categoryFilter)) &&
                    (accountFilter === "all" ||
                        (accountFilter === "none" ? !item.accountId : item.accountId === accountFilter)) &&
                    (!fromDate || item.transactionDate >= fromDate) &&
                    (!toDate || item.transactionDate <= toDate)
            )
            .sort(
                (a, b) =>
                    b.transactionDate.localeCompare(a.transactionDate) ||
                    String(b.createdAt).localeCompare(String(a.createdAt))
            );
    }, [allTransactions, search, typeFilter, categoryFilter, accountFilter, fromDate, toDate]);

    const totals = useMemo(
        () =>
            filteredTransactions.reduce(
                (result, item) => {
                    if (item.type === "income") {
                        result.income += item.amount;
                        result.incomeCount += 1;
                    } else if (item.type === "expense") {
                        result.expenses += item.amount;
                        result.expenseCount += 1;
                    }
                    return result;
                },
                { income: 0, expenses: 0, incomeCount: 0, expenseCount: 0 }
            ),
        [filteredTransactions]
    );

    const visibleTransactions = filteredTransactions.slice(0, visibleCount);
    const remaining = filteredTransactions.length - visibleTransactions.length;

    // Group the visible rows by day (the list is already sorted newest first)
    const groups = useMemo(() => {
        const byDay = new Map();

        visibleTransactions.forEach((item) => {
            if (!byDay.has(item.transactionDate)) byDay.set(item.transactionDate, []);
            byDay.get(item.transactionDate).push(item);
        });

        return [...byDay.entries()].map(([date, items]) => ({
            date,
            items,
            net: items.reduce(
                (sum, item) =>
                    item.type === "income"
                        ? sum + item.amount
                        : item.type === "expense"
                          ? sum - item.amount
                          : sum,
                0
            ),
        }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filteredTransactions, visibleCount]);

    // Back to the first page whenever a filter changes
    useEffect(() => {
        setVisibleCount(PAGE_SIZE);
    }, [search, typeFilter, categoryFilter, accountFilter, fromDate, toDate]);

    const activeChips = [
        categoryFilter !== "all" && {
            key: "category",
            label: categoryFilter,
            clear: () => setCategoryFilter("all"),
        },
        accountFilter !== "all" && {
            key: "account",
            label:
                accountFilter === "none"
                    ? "No account (cash)"
                    : accountMap.get(accountFilter)?.name || "Account",
            clear: () => setAccountFilter("all"),
        },
        fromDate && {
            key: "from",
            label: `From ${formatShortDate(fromDate)}`,
            clear: () => setFromDate(""),
        },
        toDate && {
            key: "to",
            label: `Until ${formatShortDate(toDate)}`,
            clear: () => setToDate(""),
        },
    ].filter(Boolean);

    const hasActiveFilters = activeChips.length > 0 || typeFilter !== "all" || search.trim() !== "";

    const resetFilters = () => {
        setSearch("");
        setTypeFilter("all");
        setCategoryFilter("all");
        setAccountFilter("all");
        setFromDate("");
        setToDate("");
    };

    /* Recurring schedule preview. Display only: the backend decides the real dates. */
    const schedule = useMemo(() => {
        if (!form.isRecurring || !form.startDate) return null;

        const startsNow = form.startDate <= today();
        const next = addInterval(form.startDate, form.frequency);
        const hasNext = !form.endDate || next <= form.endDate;

        return { startsNow, next: hasNext ? next : null };
    }, [form.isRecurring, form.startDate, form.frequency, form.endDate]);

    /* Escape closes dialogs; the page behind them stops scrolling */
    const dialogOpen = showForm || !!removeTarget || !!editingRule || !!ruleRemoveTarget;

    useEffect(() => {
        if (!dialogOpen) return;

        const onKeyDown = (event) => {
            if (event.key !== "Escape") return;

            if (ruleRemoveTarget) {
                if (!isRemovingRule) setRuleRemoveTarget(null);
            } else if (removeTarget) {
                if (!isRemoving) setRemoveTarget(null);
            } else if (editingRule) {
                if (!isSavingRule) {
                    setEditingRule(null);
                    setRuleForm(null);
                    setRuleError("");
                }
            } else if (!isSaving) {
                setShowForm(false);
                setEditingId(null);
                setFormError("");
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [
        dialogOpen,
        removeTarget,
        isRemoving,
        isSaving,
        editingRule,
        isSavingRule,
        ruleRemoveTarget,
        isRemovingRule,
    ]);

    const updateField = (event) => {
        const { name, value } = event.target;
        setForm((previous) => ({ ...previous, [name]: value }));
    };

    const pickType = (type) => setForm((previous) => ({ ...previous, type }));

    // Switching to a linked method needs an account, so pick one if none is set
    const pickMethod = (event) => {
        const method = event.target.value;

        setForm((previous) => ({
            ...previous,
            paymentMethod: method,
            accountId:
                previous.accountId || (isLinkedMethod(method) ? (accounts[0]?.id ?? "") : ""),
        }));
    };

    const openAddForm = () => {
        setEditingId(null);
        setEditingRecurring(false);
        setForm(emptyForm(accounts[0]?.id ?? ""));
        setFormError("");
        setShowForm(true);
    };

    const openEditForm = (item) => {
        setEditingId(item.id);
        setEditingRecurring(item.isRecurring);
        setForm({
            ...emptyForm(item.accountId ?? ""),
            category: findCategory(item.categoryLabel)?.name ?? "Other",
            type: item.type === "income" ? "income" : "expense",
            amount: String(item.amount),
            description: item.description,
            transactionDate: item.transactionDate || today(),
            paymentMethod: item.paymentMethod || "UPI",
        });
        setFormError("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setFormError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");

        const linked = isLinkedMethod(form.paymentMethod);

        if (!form.description.trim()) return setFormError("Please enter a description.");
        if (!form.amount || Number(form.amount) <= 0)
            return setFormError("Amount must be greater than zero.");
        if (linked && !form.accountId) return setFormError("Please select an account.");
        if (!form.category) return setFormError("Please select a category.");

        const recurring = form.isRecurring && !editingId;

        if (recurring) {
            if (!form.startDate) return setFormError("Please choose a start date.");
            if (form.endDate && form.endDate < form.startDate)
                return setFormError("End date must be on or after the start date.");
        } else if (!form.transactionDate) {
            return setFormError("Please select a transaction date.");
        } else if (form.transactionDate > today()) {
            return setFormError("Transaction date can't be in the future.");
        }

        const base = {
            type: form.type,
            amount: Number(form.amount),
            description: form.description.trim(),
            category: form.category,
            paymentMethod: form.paymentMethod,
            // Cash is not linked to an account, so no accountId is sent
            ...(linked ? { accountId: form.accountId } : {}),
        };

        let payload;

        if (editingId) {
            payload = { ...base, transactionDate: form.transactionDate };
        } else if (recurring) {
            payload = {
                ...base,
                isRecurring: true,
                transactionDate: form.startDate,
                frequency: form.frequency,
                startDate: form.startDate,
                endDate: form.endDate || null,
            };
        } else {
            payload = { ...base, isRecurring: false, transactionDate: form.transactionDate };
        }

        try {
            setIsSaving(true);

            if (editingId) await editTransaction(editingId, payload);
            else await addTransaction(payload);

            toast.success(
                editingId
                    ? "Transaction updated"
                    : recurring
                      ? "Recurring transaction saved"
                      : "Transaction added",
                toastConfig
            );
            closeForm();
        } catch (error) {
            setFormError(
                error?.response?.data?.message || error?.message || "Could not save the transaction."
            );
        } finally {
            setIsSaving(false);
        }
    };

    const confirmRemove = async () => {
        if (!removeTarget) return;

        try {
            setIsRemoving(true);
            setRemoveError("");

            await removeTransaction(removeTarget.id);

            toast.success("Transaction deleted", toastConfig);
            setRemoveTarget(null);
        } catch (error) {
            setRemoveError(
                error?.response?.data?.message || error?.message || "Could not delete the transaction."
            );
        } finally {
            setIsRemoving(false);
        }
    };

    // Pause / resume a recurring rule. toggleActive should PATCH isActive on the
    // RecurringTransaction and update state. It receives the rule id and the new value.
    const handleToggleRule = async (rule) => {
        const nextActive = !rule.isActive;

        setTogglingIds((previous) => new Set(previous).add(rule.id));

        try {
            await toggleActive(rule.id, nextActive);

            toast.success(
                nextActive ? "Recurring transaction resumed" : "Recurring transaction paused",
                toastConfig
            );
        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                    error?.message ||
                    "Could not update the recurring transaction.",
                toastConfig
            );
        } finally {
            setTogglingIds((previous) => {
                const next = new Set(previous);
                next.delete(rule.id);
                return next;
            });
        }
    };

    /* Recurring rules: edit and delete */

    const openEditRule = (rule) => {
        setEditingRule(rule);
        setRuleForm({
            type: rule.type === "income" ? "income" : "expense",
            amount: String(rule.amount),
            description: rule.description,
            category: findCategory(rule.categoryLabel)?.name ?? "Other",
            paymentMethod: rule.paymentMethod || "UPI",
            accountId: rule.accountId ?? "",
            frequency: rule.frequency || "monthly",
            startDate: rule.startDate || today(),
            endDate: rule.endDate || "",
        });
        setRuleError("");
    };

    const closeEditRule = () => {
        setEditingRule(null);
        setRuleForm(null);
        setRuleError("");
    };

    const updateRuleField = (event) => {
        const { name, value } = event.target;
        setRuleForm((previous) => ({ ...previous, [name]: value }));
    };

    const pickRuleMethod = (event) => {
        const method = event.target.value;

        setRuleForm((previous) => ({
            ...previous,
            paymentMethod: method,
            accountId:
                previous.accountId || (isLinkedMethod(method) ? (accounts[0]?.id ?? "") : ""),
        }));
    };

    const handleRuleSubmit = async (event) => {
        event.preventDefault();
        if (!editingRule || !ruleForm) return;

        setRuleError("");

        const linked = isLinkedMethod(ruleForm.paymentMethod);
        const startLocked = !!editingRule.startDate && editingRule.startDate <= today();

        if (!ruleForm.description.trim()) return setRuleError("Please enter a description.");
        if (!ruleForm.amount || Number(ruleForm.amount) <= 0)
            return setRuleError("Amount must be greater than zero.");
        if (linked && !ruleForm.accountId) return setRuleError("Please select an account.");
        if (!startLocked && !ruleForm.startDate) return setRuleError("Please choose a start date.");
        if (ruleForm.endDate && ruleForm.endDate < ruleForm.startDate)
            return setRuleError("End date must be on or after the start date.");

        const payload = {
            type: ruleForm.type,
            amount: Number(ruleForm.amount),
            description: ruleForm.description.trim(),
            category: ruleForm.category,
            paymentMethod: ruleForm.paymentMethod,
            // Cash is not linked to an account, so no accountId is sent
            ...(linked ? { accountId: ruleForm.accountId } : {}),
            frequency: ruleForm.frequency,
            endDate: ruleForm.endDate || null,
            // The start date cannot change once the rule has started
            ...(startLocked ? {} : { startDate: ruleForm.startDate }),
        };

        try {
            setIsSavingRule(true);

            await editRecurring(editingRule.id, payload);

            toast.success("Recurring transaction updated", toastConfig);
            closeEditRule();
        } catch (error) {
            setRuleError(
                error?.response?.data?.message ||
                    error?.message ||
                    "Could not update the recurring transaction."
            );
        } finally {
            setIsSavingRule(false);
        }
    };

    // How many transactions were created from a rule (they are deleted with it)
    const ruleEntryCount = (ruleId) =>
        allTransactions.filter((item) => item.ruleId === ruleId).length;

    const confirmRemoveRule = async () => {
        if (!ruleRemoveTarget) return;

        try {
            setIsRemovingRule(true);
            setRuleRemoveError("");

            await removeRecurring(ruleRemoveTarget.id);

            toast.success("Recurring transaction deleted", toastConfig);
            setRuleRemoveTarget(null);
        } catch (error) {
            setRuleRemoveError(
                error?.response?.data?.message ||
                    error?.message ||
                    "Could not delete the recurring transaction."
            );
        } finally {
            setIsRemovingRule(false);
        }
    };

    const riseClass = "animate-[tx-rise_0.5s_ease-out_both] motion-reduce:animate-none";
    const rise = (delay) => ({ animationDelay: `${delay}ms` });

    const needsAccount = isLinkedMethod(form.paymentMethod);
    const noAccounts = accounts.length === 0;

    const ruleStartLocked =
        !!editingRule && !!editingRule.startDate && editingRule.startDate <= today();
    const ruleNeedsAccount = ruleForm ? isLinkedMethod(ruleForm.paymentMethod) : false;
    const rulePreview =
        ruleForm && !ruleStartLocked
            ? previewSchedule(ruleForm.startDate, ruleForm.frequency, ruleForm.endDate)
            : null;
    const removeRuleEntries = ruleRemoveTarget ? ruleEntryCount(ruleRemoveTarget.id) : 0;

    return (
        <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-10 font-['Figtree',system-ui,sans-serif] text-[#14201c]">
            <style>{`
                @keyframes tx-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
                @keyframes tx-pop{from{opacity:0;transform:translateY(8px) scale(.97)}to{opacity:1;transform:none}}
            `}</style>

            {/* Heading */}
            <div
                style={rise(0)}
                className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${riseClass}`}
            >
                <div className="flex items-center gap-3">
                    <span className="h-14 w-1.5 shrink-0 rounded-full bg-[#0f3d33]" aria-hidden="true" />
                    <div>
                        <h1 className="font-['Unbounded',sans-serif] text-2xl font-semibold tracking-tight">
                            Transactions
                        </h1>
                        <p className="mt-1 text-sm text-[#5b6b65]">
                            Manage your income, expenses, and recurring payments.
                        </p>
                    </div>
                </div>

                <button type="button" onClick={openAddForm} className={primaryBtn + " justify-center"}>
                    <Plus size={17} />
                    Add transaction
                </button>
            </div>

            {/* Summary */}
            <div style={rise(60)} className={riseClass}>
                <TransactionSummary totals={totals} />
            </div>

            {/* List */}
            <section
                style={rise(120)}
                className={`overflow-hidden rounded-2xl border border-[#e3eae6] bg-white ${riseClass}`}
            >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1ee] px-4 py-3 sm:px-5">
                    <Segmented
                        options={[
                            { key: "transactions", label: "Transactions" },
                            {
                                key: "recurring",
                                label: `Recurring${rules.length ? ` (${rules.length})` : ""}`,
                            },
                        ]}
                        value={view}
                        onChange={setView}
                        label="List view"
                        size="sm"
                    />

                    {view === "recurring" && (
                        <p className="text-xs text-[#829088]">
                            Pause a rule to stop new entries from being created.
                        </p>
                    )}
                </div>

                {view === "transactions" && (
                    <TransactionListPanel
                        accounts={accounts}
                        allTransactions={allTransactions}
                        filteredTransactions={filteredTransactions}
                        visibleTransactions={visibleTransactions}
                        groups={groups}
                        remaining={remaining}
                        search={search}
                        onSearchChange={setSearch}
                        typeFilter={typeFilter}
                        onTypeFilterChange={setTypeFilter}
                        showFilters={showFilters}
                        onToggleFilters={() => setShowFilters((previous) => !previous)}
                        categoryFilter={categoryFilter}
                        onCategoryFilterChange={setCategoryFilter}
                        accountFilter={accountFilter}
                        onAccountFilterChange={setAccountFilter}
                        fromDate={fromDate}
                        onFromDateChange={setFromDate}
                        toDate={toDate}
                        onToDateChange={setToDate}
                        activeChips={activeChips}
                        resetFilters={resetFilters}
                        hasActiveFilters={hasActiveFilters}
                        isLoading={isLoading}
                        onAdd={openAddForm}
                        onEdit={openEditForm}
                        onDelete={(item) => {
                            setRemoveError("");
                            setRemoveTarget(item);
                        }}
                        onShowMore={() =>
                            setVisibleCount((count) => count + PAGE_SIZE)
                        }
                    />
                )}

                {/* Recurring rules */}
                {view === "recurring" && (
                    <RecurringTransactionsList
                        rules={rules}
                        togglingIds={togglingIds}
                        onAdd={openAddForm}
                        onToggle={handleToggleRule}
                        onEdit={openEditRule}
                        onRemove={(rule) => {
                            setRuleRemoveError("");
                            setRuleRemoveTarget(rule);
                        }}
                    />
                )}
            </section>

            <TransactionDialogs
                showForm={showForm}
                isSaving={isSaving}
                closeForm={closeForm}
                editingId={editingId}
                handleSubmit={handleSubmit}
                form={form}
                pickType={pickType}
                updateField={updateField}
                pickMethod={pickMethod}
                needsAccount={needsAccount}
                noAccounts={noAccounts}
                accounts={accounts}
                setForm={setForm}
                schedule={schedule}
                editingRecurring={editingRecurring}
                formError={formError}
                editingRule={editingRule}
                ruleForm={ruleForm}
                isSavingRule={isSavingRule}
                closeEditRule={closeEditRule}
                handleRuleSubmit={handleRuleSubmit}
                setRuleForm={setRuleForm}
                ruleStartLocked={ruleStartLocked}
                updateRuleField={updateRuleField}
                pickRuleMethod={pickRuleMethod}
                ruleNeedsAccount={ruleNeedsAccount}
                rulePreview={rulePreview}
                ruleError={ruleError}
                removeTarget={removeTarget}
                isRemoving={isRemoving}
                setRemoveTarget={setRemoveTarget}
                removeError={removeError}
                confirmRemove={confirmRemove}
                ruleRemoveTarget={ruleRemoveTarget}
                isRemovingRule={isRemovingRule}
                setRuleRemoveTarget={setRuleRemoveTarget}
                removeRuleEntries={removeRuleEntries}
                ruleRemoveError={ruleRemoveError}
                confirmRemoveRule={confirmRemoveRule}
            />
        </div>
    );
};

export default Transactions;