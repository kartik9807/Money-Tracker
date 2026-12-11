import { useState } from "react";
import { X } from "lucide-react";
import { CATEGORIES, fieldClass, labelClass } from "../transaction/transactionData.js";

export default function BudgetDialog({ open, month, budget, saving, error, onClose, onSubmit }) {
    const [categoryName, setCategoryName] = useState(budget?.categoryName ?? "Food");
    const [amount, setAmount] = useState(String(budget?.amount ?? ""));
    const [budgetMonth, setBudgetMonth] = useState(budget?.startDate?.slice(0, 7) ?? month);

    if (!open) return null;

    const submit = (event) => {
        event.preventDefault();
        onSubmit({ categoryName, amount: Number(amount), month: budgetMonth });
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
                            {budget ? "Edit monthly budget" : "Create a monthly budget"}
                        </h2>
                        <p className="mt-1 text-sm text-[#5b6b65]">
                            {budget
                                ? "Update the category, month, or spending limit."
                                : "Set a spending limit for an expense category."}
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
                            Monthly limit (₹)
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
                        <label htmlFor="budget-month" className={labelClass}>
                            Month
                        </label>
                        <input
                            id="budget-month"
                            type="month"
                            required
                            value={budgetMonth}
                            onChange={(event) => setBudgetMonth(event.target.value)}
                            className={fieldClass}
                        />
                    </div>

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
