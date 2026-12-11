import { useState } from "react";
import { X } from "lucide-react";
import { CATEGORIES, fieldClass, labelClass } from "../transaction/transactionData.js";

const toDateInput = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
        date.getDate()
    ).padStart(2, "0")}`;

const rangeForPeriod = (period, dateValue) => {
    const date = new Date(`${dateValue}T12:00:00`);

    if (period === "weekly") {
        const mondayOffset = (date.getDay() + 6) % 7;
        const start = new Date(date);
        start.setDate(date.getDate() - mondayOffset);
        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        return { startDate: toDateInput(start), endDate: toDateInput(end) };
    }

    return {
        startDate: toDateInput(new Date(date.getFullYear(), date.getMonth(), 1, 12)),
        endDate: toDateInput(new Date(date.getFullYear(), date.getMonth() + 1, 0, 12)),
    };
};

export default function BudgetDialog({
    open,
    month,
    referenceDate,
    budget,
    saving,
    error,
    onClose,
    onSubmit,
}) {
    const [categoryName, setCategoryName] = useState(budget?.categoryName ?? "Food");
    const [amount, setAmount] = useState(String(budget?.amount ?? ""));
    const [period, setPeriod] = useState(budget?.period ?? "monthly");
    const initialRange = rangeForPeriod(
        budget?.period ?? "monthly",
        budget?.startDate ?? `${month}-01`
    );
    const [startDate, setStartDate] = useState(budget?.startDate ?? initialRange.startDate);
    const [endDate, setEndDate] = useState(budget?.endDate ?? initialRange.endDate);

    if (!open) return null;

    const submit = (event) => {
        event.preventDefault();
        if (endDate < startDate) return;
        onSubmit({
            categoryName,
            amount: Number(amount),
            period,
            startDate,
            endDate,
        });
    };

    return (
        <div
            className="fixed inset-0 z-50 grid place-items-center bg-[#14201c]/45 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !saving) onClose();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="budget-dialog-title"
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
                <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                        <h2 id="budget-dialog-title" className="text-lg font-semibold text-[#14201c]">
                            {budget ? "Edit budget" : "Create a budget"}
                        </h2>
                        <p className="mt-1 text-sm text-[#5b6b65]">
                            Set a spending limit and date range for an expense category.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close dialog"
                        className="cursor-pointer rounded-lg p-1.5 text-[#5b6b65] transition-colors hover:bg-[#f3f6f2] disabled:cursor-not-allowed"
                    >
                        <X size={19} />
                    </button>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label htmlFor="budget-category" className={labelClass}>
                            Expense category
                        </label>
                        <select
                            id="budget-category"
                            value={categoryName}
                            onChange={(event) => setCategoryName(event.target.value)}
                            className={fieldClass}
                        >
                            {CATEGORIES.map((category) => (
                                <option key={category.name} value={category.name}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="budget-amount" className={labelClass}>
                            {period === "weekly" ? "Weekly" : "Monthly"} limit (₹)
                        </label>
                        <input
                            id="budget-amount"
                            type="number"
                            min="0.01"
                            step="0.01"
                            required
                            value={amount}
                            onChange={(event) => setAmount(event.target.value)}
                            placeholder="3000"
                            className={fieldClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="budget-period" className={labelClass}>
                            Budget period
                        </label>
                        <select
                            id="budget-period"
                            value={period}
                            onChange={(event) => {
                                const nextPeriod = event.target.value;
                                setPeriod(nextPeriod);
                                const referenceIsInRange =
                                    referenceDate >= startDate && referenceDate <= endDate;
                                const rangeDate = referenceIsInRange ? referenceDate : startDate;
                                const nextRange = rangeForPeriod(nextPeriod, rangeDate);
                                setStartDate(nextRange.startDate);
                                setEndDate(nextRange.endDate);
                            }}
                            className={fieldClass}
                        >
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="budget-start-date" className={labelClass}>
                                Start date
                            </label>
                            <input
                                id="budget-start-date"
                                type="date"
                                required
                                value={startDate}
                                onChange={(event) => {
                                    const nextStartDate = event.target.value;
                                    setStartDate(nextStartDate);
                                    if (nextStartDate && endDate < nextStartDate) {
                                        setEndDate(nextStartDate);
                                    }
                                }}
                                className={fieldClass}
                            />
                        </div>
                        <div>
                            <label htmlFor="budget-end-date" className={labelClass}>
                                End date
                            </label>
                            <input
                                id="budget-end-date"
                                type="date"
                                required
                                min={startDate}
                                value={endDate}
                                onChange={(event) => setEndDate(event.target.value)}
                                className={fieldClass}
                            />
                        </div>
                    </div>

                    {endDate < startDate && (
                        <p role="alert" className="text-sm text-[#b42318]">
                            End date must be on or after the start date.
                        </p>
                    )}
                    {error && (
                        <p role="alert" className="rounded-lg bg-[#fef3f2] px-3 py-2 text-sm text-[#b42318]">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="cursor-pointer rounded-xl px-4 py-2 text-sm font-medium text-[#5b6b65] transition-colors hover:bg-[#f3f6f2] disabled:cursor-not-allowed"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="cursor-pointer rounded-xl bg-[#0f3d33] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0b2e26] disabled:cursor-wait disabled:opacity-60"
                        >
                            {saving ? "Saving…" : budget ? "Update budget" : "Save budget"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
