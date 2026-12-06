import { Link } from "react-router-dom";
import { Banknote, CalendarClock, Check, Loader2, Repeat2, X } from "lucide-react";
import { focusRing, ghostBtn, primaryBtn } from "../../utils/styleClass.jsx";
import { CATEGORIES, FREQUENCIES, PAYMENT_METHODS, fieldClass, formatShortDate, labelClass, today } from "./transactionData.js";
import { Segmented, TypeToggle } from "./TransactionUI.jsx";

const TransactionFormDialog = ({
    showForm,
    isSaving,
    closeForm,
    editingId,
    handleSubmit,
    form,
    pickType,
    updateField,
    pickMethod,
    needsAccount,
    noAccounts,
    accounts,
    setForm,
    schedule,
    editingRecurring,
    formError,
}) => (
    <>
            {/* Add / edit dialog */}
            {showForm && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#14201c]/45 p-3 backdrop-blur-sm sm:p-6"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !isSaving) closeForm();
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="transaction-dialog-title"
                        className="max-h-[92vh] w-full max-w-2xl animate-[tx-pop_0.2s_ease-out_both] overflow-y-auto rounded-2xl border border-[#e3eae6] bg-white shadow-2xl motion-reduce:animate-none"
                    >
                        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#edf1ee] bg-white px-5 py-4 sm:px-6">
                            <div>
                                <h2
                                    id="transaction-dialog-title"
                                    className="font-['Unbounded',sans-serif] text-base font-semibold"
                                >
                                    {editingId ? "Edit transaction" : "Add transaction"}
                                </h2>
                                <p className="mt-1 text-sm text-[#829088]">
                                    Enter the transaction details below.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={isSaving}
                                aria-label="Close form"
                                className={
                                    "grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-[#e3eae6] text-[#5b6b65] transition-colors hover:bg-[#f3f6f2] disabled:cursor-not-allowed disabled:opacity-50 " +
                                    focusRing
                                }
                            >
                                <X size={17} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} noValidate className="space-y-5 p-5 sm:p-6">
                            {/* Type */}
                            <div>
                                <span className={labelClass}>Transaction type</span>
                                <TypeToggle value={form.type} onChange={pickType} />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className={form.isRecurring && !editingId ? "sm:col-span-2" : ""}>
                                    <label htmlFor="amount" className={labelClass}>
                                        Amount *
                                    </label>
                                    <div className="relative">
                                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#5b6b65]">
                                            ₹
                                        </span>
                                        <input
                                            id="amount"
                                            autoFocus
                                            type="number"
                                            inputMode="decimal"
                                            min="0.01"
                                            step="0.01"
                                            name="amount"
                                            value={form.amount}
                                            onChange={updateField}
                                            placeholder="0.00"
                                            className={fieldClass + " pl-8 tabular-nums"}
                                        />
                                    </div>
                                </div>

                                {!(form.isRecurring && !editingId) && (
                                    <div>
                                        <label htmlFor="transactionDate" className={labelClass}>
                                            Transaction date *
                                        </label>
                                        <input
                                            id="transactionDate"
                                            type="date"
                                            name="transactionDate"
                                            max={today()}
                                            value={form.transactionDate}
                                            onChange={updateField}
                                            className={fieldClass}
                                        />
                                    </div>
                                )}

                                <div className="sm:col-span-2">
                                    <label htmlFor="description" className={labelClass}>
                                        Description *
                                    </label>
                                    <input
                                        id="description"
                                        maxLength={150}
                                        name="description"
                                        value={form.description}
                                        onChange={updateField}
                                        placeholder="e.g. Groceries, salary, electricity bill"
                                        className={fieldClass}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="category" className={labelClass}>
                                        Category *
                                    </label>
                                    <select
                                        id="category"
                                        name="category"
                                        value={form.category}
                                        onChange={updateField}
                                        className={fieldClass}
                                    >
                                        {CATEGORIES.map((item) => (
                                            <option key={item.name} value={item.name}>
                                                {item.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="paymentMethod" className={labelClass}>
                                        Payment method *
                                    </label>
                                    <select
                                        id="paymentMethod"
                                        name="paymentMethod"
                                        value={form.paymentMethod}
                                        onChange={pickMethod}
                                        className={fieldClass}
                                    >
                                        {PAYMENT_METHODS.map((method) => (
                                            <option key={method} value={method}>
                                                {method}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="sm:col-span-2">
                                    {needsAccount ? (
                                        <>
                                            <label htmlFor="accountId" className={labelClass}>
                                                Account *
                                            </label>
                                            <select
                                                id="accountId"
                                                name="accountId"
                                                value={form.accountId}
                                                onChange={updateField}
                                                disabled={noAccounts}
                                                className={fieldClass}
                                            >
                                                {noAccounts && <option value="">No accounts yet</option>}
                                                {accounts.map((item) => (
                                                    <option key={item.id} value={item.id}>
                                                        {item.name}
                                                    </option>
                                                ))}
                                            </select>
                                            {noAccounts && (
                                                <p className="mt-1.5 text-xs text-[#829088]">
                                                    <Link
                                                        to="/dashboard"
                                                        className="font-semibold text-[#0f3d33] underline underline-offset-2"
                                                    >
                                                        Add an account
                                                    </Link>{" "}
                                                    first, or choose Cash.
                                                </p>
                                            )}
                                        </>
                                    ) : (
                                        <div className="flex items-start gap-3 rounded-xl bg-[#f3f6f2] p-3.5 text-xs leading-5 text-[#5b6b65]">
                                            <Banknote size={18} className="mt-0.5 shrink-0 text-[#0f3d33]" />
                                            <p>
                                                <strong className="text-[#14201c]">
                                                    {form.paymentMethod} payment.
                                                </strong>{" "}
                                                It isn't linked to any account, so no account balance changes.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Recurring: only when creating */}
                            {!editingId ? (
                                <div className="rounded-xl border border-[#cfd9d3] p-4">
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={form.isRecurring}
                                        onClick={() =>
                                            setForm((previous) => ({
                                                ...previous,
                                                isRecurring: !previous.isRecurring,
                                            }))
                                        }
                                        className={
                                            "flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg text-left " +
                                            focusRing
                                        }
                                    >
                                        <span className="flex items-center gap-3">
                                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f8f0d8] text-[#8b6a12]">
                                                <Repeat2 size={19} />
                                            </span>
                                            <span>
                                                <span className="block text-sm font-semibold">
                                                    Recurring transaction
                                                </span>
                                                <span className="mt-0.5 block text-xs text-[#829088]">
                                                    Repeat this income or expense on a schedule.
                                                </span>
                                            </span>
                                        </span>

                                        <span
                                            aria-hidden="true"
                                            className={
                                                "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 " +
                                                (form.isRecurring ? "bg-[#0f3d33]" : "bg-[#cfd9d3]")
                                            }
                                        >
                                            <span
                                                className={
                                                    "absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 " +
                                                    (form.isRecurring ? "translate-x-5" : "")
                                                }
                                            />
                                        </span>
                                    </button>

                                    {form.isRecurring && (
                                        <div className="mt-5 animate-[tx-pop_0.2s_ease-out_both] space-y-4 border-t border-[#edf1ee] pt-4 motion-reduce:animate-none">
                                            <div>
                                                <span className={labelClass}>Repeats</span>
                                                <Segmented
                                                    options={FREQUENCIES}
                                                    value={form.frequency}
                                                    onChange={(frequency) =>
                                                        setForm((previous) => ({ ...previous, frequency }))
                                                    }
                                                    label="Frequency"
                                                    size="sm"
                                                    className="w-full"
                                                />
                                            </div>

                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                <div>
                                                    <label htmlFor="startDate" className={labelClass}>
                                                        Start date *
                                                    </label>
                                                    <input
                                                        id="startDate"
                                                        type="date"
                                                        name="startDate"
                                                        value={form.startDate}
                                                        onChange={updateField}
                                                        className={fieldClass}
                                                    />
                                                </div>
                                                <div>
                                                    <label htmlFor="endDate" className={labelClass}>
                                                        End date (optional)
                                                    </label>
                                                    <input
                                                        id="endDate"
                                                        type="date"
                                                        name="endDate"
                                                        min={form.startDate || undefined}
                                                        value={form.endDate}
                                                        onChange={updateField}
                                                        className={fieldClass}
                                                    />
                                                </div>
                                            </div>

                                            {schedule && (
                                                <div className="flex gap-3 rounded-xl bg-[#f3f6f2] p-3.5 text-xs leading-5 text-[#5b6b65]">
                                                    <CalendarClock size={18} className="mt-0.5 shrink-0 text-[#0f3d33]" />
                                                    <div className="space-y-1">
                                                        <p>
                                                            <strong className="text-[#14201c]">First entry: </strong>
                                                            {schedule.startsNow
                                                                ? "recorded as soon as you save."
                                                                : `nothing is added until ${formatShortDate(form.startDate)}.`}
                                                        </p>
                                                        <p>
                                                            <strong className="text-[#14201c]">Next run: </strong>
                                                            {schedule.next
                                                                ? formatShortDate(schedule.next)
                                                                : "none, the next date falls after the end date."}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                editingRecurring && (
                                    <p className="flex items-start gap-2 rounded-xl bg-[#f8f0d8] px-4 py-3 text-xs leading-5 text-[#8b6a12]">
                                        <Repeat2 size={15} className="mt-0.5 shrink-0" />
                                        This entry belongs to a recurring series. Your changes apply to this
                                        transaction only.
                                    </p>
                                )
                            )}

                            {formError && (
                                <p
                                    role="alert"
                                    className="rounded-xl bg-[#fef3f2] px-4 py-3 text-sm font-medium text-[#b42318]"
                                >
                                    {formError}
                                </p>
                            )}

                            <div className="flex flex-col-reverse gap-3 border-t border-[#edf1ee] pt-4 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    disabled={isSaving}
                                    className={ghostBtn + " justify-center"}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving || (needsAccount && noAccounts)}
                                    className={primaryBtn + " justify-center"}
                                >
                                    {isSaving ? (
                                        <Loader2 size={16} className="animate-spin" />
                                    ) : (
                                        <Check size={16} />
                                    )}
                                    {isSaving
                                        ? "Saving..."
                                        : editingId
                                          ? "Save changes"
                                          : form.isRecurring
                                            ? "Save recurring"
                                            : "Save transaction"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
    </>
);

export default TransactionFormDialog;
