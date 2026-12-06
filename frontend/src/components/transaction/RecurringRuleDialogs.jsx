import { Banknote, CalendarClock, Check, Loader2, Repeat2, Trash2, X } from "lucide-react";
import { focusRing, ghostBtn, primaryBtn } from "../../utils/styleClass.jsx";
import { CATEGORIES, FREQUENCIES, PAYMENT_METHODS, fieldClass, formatShortDate, labelClass } from "./transactionData.js";
import { Segmented, TypeToggle } from "./TransactionUI.jsx";

const RecurringRuleDialogs = ({
    editingRule,
    ruleForm,
    isSavingRule,
    closeEditRule,
    handleRuleSubmit,
    setRuleForm,
    ruleStartLocked,
    updateRuleField,
    pickRuleMethod,
    ruleNeedsAccount,
    rulePreview,
    ruleError,
    accounts,
    noAccounts,
    ruleRemoveTarget,
    isRemovingRule,
    setRuleRemoveTarget,
    removeRuleEntries,
    ruleRemoveError,
    confirmRemoveRule,
}) => (
    <>
            {/* Edit recurring transaction */}
            {editingRule && ruleForm && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#14201c]/45 p-3 backdrop-blur-sm sm:p-6"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !isSavingRule) closeEditRule();
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="rule-dialog-title"
                        className="max-h-[92vh] w-full max-w-2xl animate-[tx-pop_0.2s_ease-out_both] overflow-y-auto rounded-2xl border border-[#e3eae6] bg-white shadow-2xl motion-reduce:animate-none"
                    >
                        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#edf1ee] bg-white px-5 py-4 sm:px-6">
                            <div>
                                <h2
                                    id="rule-dialog-title"
                                    className="font-['Unbounded',sans-serif] text-base font-semibold"
                                >
                                    Edit recurring transaction
                                </h2>
                                <p className="mt-1 text-sm text-[#829088]">
                                    Changes apply to entries created from now on.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeEditRule}
                                disabled={isSavingRule}
                                aria-label="Close form"
                                className={
                                    "grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-[#e3eae6] text-[#5b6b65] transition-colors hover:bg-[#f3f6f2] disabled:cursor-not-allowed disabled:opacity-50 " +
                                    focusRing
                                }
                            >
                                <X size={17} />
                            </button>
                        </div>

                        <form onSubmit={handleRuleSubmit} noValidate className="space-y-5 p-5 sm:p-6">
                            <div>
                                <span className={labelClass}>Transaction type</span>
                                <TypeToggle
                                    value={ruleForm.type}
                                    onChange={(type) => setRuleForm((previous) => ({ ...previous, type }))}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <label htmlFor="ruleAmount" className={labelClass}>
                                        Amount *
                                    </label>
                                    <div className="relative">
                                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#5b6b65]">
                                            ₹
                                        </span>
                                        <input
                                            id="ruleAmount"
                                            autoFocus
                                            type="number"
                                            inputMode="decimal"
                                            min="0.01"
                                            step="0.01"
                                            name="amount"
                                            value={ruleForm.amount}
                                            onChange={updateRuleField}
                                            placeholder="0.00"
                                            className={fieldClass + " pl-8 tabular-nums"}
                                        />
                                    </div>
                                </div>

                                <div className="sm:col-span-2">
                                    <label htmlFor="ruleDescription" className={labelClass}>
                                        Description *
                                    </label>
                                    <input
                                        id="ruleDescription"
                                        maxLength={150}
                                        name="description"
                                        value={ruleForm.description}
                                        onChange={updateRuleField}
                                        className={fieldClass}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="ruleCategory" className={labelClass}>
                                        Category *
                                    </label>
                                    <select
                                        id="ruleCategory"
                                        name="category"
                                        value={ruleForm.category}
                                        onChange={updateRuleField}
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
                                    <label htmlFor="rulePaymentMethod" className={labelClass}>
                                        Payment method *
                                    </label>
                                    <select
                                        id="rulePaymentMethod"
                                        name="paymentMethod"
                                        value={ruleForm.paymentMethod}
                                        onChange={pickRuleMethod}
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
                                    {ruleNeedsAccount ? (
                                        <>
                                            <label htmlFor="ruleAccount" className={labelClass}>
                                                Account *
                                            </label>
                                            <select
                                                id="ruleAccount"
                                                name="accountId"
                                                value={ruleForm.accountId}
                                                onChange={updateRuleField}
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
                                        </>
                                    ) : (
                                        <div className="flex items-start gap-3 rounded-xl bg-[#f3f6f2] p-3.5 text-xs leading-5 text-[#5b6b65]">
                                            <Banknote size={18} className="mt-0.5 shrink-0 text-[#0f3d33]" />
                                            <p>
                                                <strong className="text-[#14201c]">
                                                    {ruleForm.paymentMethod} payment.
                                                </strong>{" "}
                                                It isn't linked to any account, so no account balance changes.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Schedule */}
                            <div className="space-y-4 rounded-xl border border-[#cfd9d3] p-4">
                                <div className="flex items-center gap-3">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f8f0d8] text-[#8b6a12]">
                                        <Repeat2 size={19} />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold">Schedule</p>
                                        <p className="mt-0.5 text-xs text-[#829088]">
                                            How often this repeats and when it stops.
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <span className={labelClass}>Repeats</span>
                                    <Segmented
                                        options={FREQUENCIES}
                                        value={ruleForm.frequency}
                                        onChange={(frequency) =>
                                            setRuleForm((previous) => ({ ...previous, frequency }))
                                        }
                                        label="Frequency"
                                        size="sm"
                                        className="w-full"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="ruleStartDate" className={labelClass}>
                                            Start date
                                        </label>
                                        <input
                                            id="ruleStartDate"
                                            type="date"
                                            name="startDate"
                                            value={ruleForm.startDate}
                                            onChange={updateRuleField}
                                            disabled={ruleStartLocked}
                                            className={fieldClass}
                                        />
                                        {ruleStartLocked && (
                                            <p className="mt-1.5 text-xs text-[#829088]">
                                                Can't change once the rule has started.
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="ruleEndDate" className={labelClass}>
                                            End date (optional)
                                        </label>
                                        <input
                                            id="ruleEndDate"
                                            type="date"
                                            name="endDate"
                                            min={ruleForm.startDate || undefined}
                                            value={ruleForm.endDate}
                                            onChange={updateRuleField}
                                            className={fieldClass}
                                        />
                                        {ruleForm.endDate && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setRuleForm((previous) => ({ ...previous, endDate: "" }))
                                                }
                                                className={
                                                    "mt-1.5 cursor-pointer rounded text-xs font-semibold text-[#0f3d33] underline underline-offset-2 " +
                                                    focusRing
                                                }
                                            >
                                                Remove end date
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {rulePreview && (
                                    <div className="flex gap-3 rounded-xl bg-[#f3f6f2] p-3.5 text-xs leading-5 text-[#5b6b65]">
                                        <CalendarClock size={18} className="mt-0.5 shrink-0 text-[#0f3d33]" />
                                        <div className="space-y-1">
                                            <p>
                                                <strong className="text-[#14201c]">First entry: </strong>
                                                {rulePreview.startsNow
                                                    ? "recorded as soon as you save."
                                                    : `nothing is added until ${formatShortDate(ruleForm.startDate)}.`}
                                            </p>
                                            <p>
                                                <strong className="text-[#14201c]">Next run: </strong>
                                                {rulePreview.next
                                                    ? formatShortDate(rulePreview.next)
                                                    : "none, the next date falls after the end date."}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {ruleError && (
                                <p
                                    role="alert"
                                    className="rounded-xl bg-[#fef3f2] px-4 py-3 text-sm font-medium text-[#b42318]"
                                >
                                    {ruleError}
                                </p>
                            )}

                            <div className="flex flex-col-reverse gap-3 border-t border-[#edf1ee] pt-4 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeEditRule}
                                    disabled={isSavingRule}
                                    className={ghostBtn + " justify-center"}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSavingRule || (ruleNeedsAccount && noAccounts)}
                                    className={primaryBtn + " justify-center"}
                                >
                                    {isSavingRule ? (
                                        <Loader2 size={16} className="animate-spin" />
                                    ) : (
                                        <Check size={16} />
                                    )}
                                    {isSavingRule ? "Saving..." : "Save changes"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {/* Delete recurring transaction */}
            {ruleRemoveTarget && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#14201c]/45 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !isRemovingRule)
                            setRuleRemoveTarget(null);
                    }}
                >
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="rule-delete-title"
                        aria-describedby="rule-delete-desc"
                        className="w-full max-w-sm animate-[tx-pop_0.2s_ease-out_both] rounded-2xl border border-[#e3eae6] bg-white p-6 shadow-2xl motion-reduce:animate-none"
                    >
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fef3f2] text-[#b42318]">
                            <Trash2 size={22} />
                        </span>

                        <h2
                            id="rule-delete-title"
                            className="mt-4 font-['Unbounded',sans-serif] text-base font-semibold"
                        >
                            Delete this recurring transaction?
                        </h2>
                        <p id="rule-delete-desc" className="mt-2 text-sm text-[#5b6b65]">
                            "{ruleRemoveTarget.description}" will stop repeating
                            {removeRuleEntries > 0
                                ? ` and the ${removeRuleEntries} ${
                                      removeRuleEntries === 1 ? "transaction" : "transactions"
                                  } created from it will also be deleted.`
                                : "."}{" "}
                            This can't be undone.
                        </p>

                        {ruleRemoveError && (
                            <p
                                role="alert"
                                className="mt-3 rounded-lg bg-[#fef3f2] px-3 py-2 text-sm font-medium text-[#b42318]"
                            >
                                {ruleRemoveError}
                            </p>
                        )}

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                autoFocus
                                onClick={() => setRuleRemoveTarget(null)}
                                disabled={isRemovingRule}
                                className={ghostBtn}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={confirmRemoveRule}
                                disabled={isRemovingRule}
                                className={
                                    "inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#b42318] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#912018] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 " +
                                    focusRing
                                }
                            >
                                {isRemovingRule && <Loader2 size={16} className="animate-spin" />}
                                {isRemovingRule ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
    </>
);

export default RecurringRuleDialogs;
