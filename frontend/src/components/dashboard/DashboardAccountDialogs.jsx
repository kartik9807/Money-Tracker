import { Check, Loader2, Trash2, X } from "lucide-react";
import { focusRing } from "../../utils/styleClass.jsx";
import { ACCOUNT_TYPES, currency } from "./dashboardData.js";

const DashboardAccountDialogs = ({
    accountModal,
    editingAccountId,
    accountForm,
    setAccountForm,
    accountError,
    isSavingAccount,
    onCloseAccountModal,
    onAccountSubmit,
    removeTarget,
    removeError,
    isRemoving,
    onCancelRemove,
    onConfirmRemove,
}) => (
    <>
        {accountModal && (
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-[#14201c]/45 p-4 backdrop-blur-sm"
                onMouseDown={(event) => {
                    if (
                        event.target === event.currentTarget &&
                        !isSavingAccount
                    ) {
                        onCloseAccountModal();
                    }
                }}
            >
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="account-modal-title"
                    className="w-full max-w-md animate-[db-pop_0.2s_ease-out_both] overflow-hidden rounded-2xl border border-[#e3eae6] bg-white shadow-2xl motion-reduce:animate-none"
                >
                    <div className="flex items-start justify-between border-b border-[#edf1ee] p-5">
                        <div>
                            <h2
                                id="account-modal-title"
                                className="font-['Unbounded',sans-serif] text-base font-semibold"
                            >
                                {editingAccountId ? "Edit account" : "Add account"}
                            </h2>
                            <p className="mt-1 text-sm text-[#829088]">
                                Manage a source of your money.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={onCloseAccountModal}
                            disabled={isSavingAccount}
                            aria-label="Close account dialog"
                            className={
                                "grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-[#e3eae6] text-[#5b6b65] transition-colors hover:bg-[#f3f6f2] disabled:cursor-not-allowed disabled:opacity-50 " +
                                focusRing
                            }
                        >
                            <X size={17} />
                        </button>
                    </div>

                    <form
                        onSubmit={onAccountSubmit}
                        className="space-y-5 p-5"
                        noValidate
                    >
                        <div>
                            <label
                                htmlFor="accountName"
                                className="mb-2 block text-sm font-medium"
                            >
                                Account name
                            </label>
                            <input
                                id="accountName"
                                autoFocus
                                value={accountForm.name}
                                onChange={(event) =>
                                    setAccountForm((previous) => ({
                                        ...previous,
                                        name: event.target.value,
                                    }))
                                }
                                placeholder="e.g. SBI Savings"
                                className="w-full rounded-xl border border-[#cfd9d3] px-4 py-3 text-sm outline-none transition-all duration-200 hover:border-[#0f3d33]/50 focus:border-[#0f3d33] focus:ring-4 focus:ring-[#c9a227]/25"
                            />
                        </div>

                        <div>
                            <span
                                id="accountTypeLabel"
                                className="mb-2 block text-sm font-medium"
                            >
                                Account type
                            </span>

                            <div
                                role="radiogroup"
                                aria-labelledby="accountTypeLabel"
                                className="grid grid-cols-2 gap-2"
                            >
                                {ACCOUNT_TYPES.map((option) => {
                                    const selected =
                                        accountForm.type === option.value;
                                    const OptionIcon = option.icon;

                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            role="radio"
                                            aria-checked={selected}
                                            onClick={() =>
                                                setAccountForm((previous) => ({
                                                    ...previous,
                                                    type: option.value,
                                                }))
                                            }
                                            className={
                                                "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition-all duration-200 active:scale-[0.98] " +
                                                (selected
                                                    ? "border-[#0f3d33] bg-[#eaf2ee] text-[#0f3d33] ring-4 ring-[#c9a227]/20 "
                                                    : "border-[#cfd9d3] text-[#5b6b65] hover:border-[#0f3d33]/50 hover:bg-[#f7f9f7] ") +
                                                focusRing
                                            }
                                        >
                                            <span
                                                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                                                style={{
                                                    backgroundColor: `${option.color}1a`,
                                                    color: option.color,
                                                }}
                                            >
                                                <OptionIcon size={16} />
                                            </span>
                                            {option.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="accountBalance"
                                className="mb-2 block text-sm font-medium"
                            >
                                Current balance
                            </label>
                            <div className="relative">
                                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#5b6b65]">
                                    ₹
                                </span>
                                <input
                                    id="accountBalance"
                                    type="number"
                                    inputMode="decimal"
                                    min="0"
                                    step="0.01"
                                    value={accountForm.balance}
                                    onChange={(event) =>
                                        setAccountForm((previous) => ({
                                            ...previous,
                                            balance: event.target.value,
                                        }))
                                    }
                                    placeholder="0.00"
                                    className="w-full rounded-xl border border-[#cfd9d3] py-3 pl-9 pr-4 text-sm tabular-nums outline-none transition-all duration-200 hover:border-[#0f3d33]/50 focus:border-[#0f3d33] focus:ring-4 focus:ring-[#c9a227]/25"
                                />
                            </div>
                            <p className="mt-1.5 text-xs text-[#829088]">
                                The amount currently in this account.
                            </p>
                        </div>

                        {accountError && (
                            <p
                                role="alert"
                                className="rounded-lg bg-[#fef3f2] px-3 py-2 text-sm font-medium text-[#b42318]"
                            >
                                {accountError}
                            </p>
                        )}

                        <div className="flex justify-end gap-3 border-t border-[#edf1ee] pt-4">
                            <button
                                type="button"
                                onClick={onCloseAccountModal}
                                disabled={isSavingAccount}
                                className={
                                    "cursor-pointer rounded-xl border border-[#cfd9d3] px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:border-[#0f3d33] hover:bg-[#eaf2ee] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 " +
                                    focusRing
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={isSavingAccount}
                                className={
                                    "inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0f3d33] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#0b2e26] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 " +
                                    focusRing
                                }
                            >
                                {isSavingAccount ? (
                                    <Loader2
                                        size={16}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Check size={16} />
                                )}
                                {isSavingAccount
                                    ? "Saving..."
                                    : editingAccountId
                                      ? "Save changes"
                                      : "Create account"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {removeTarget && (
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-[#14201c]/45 p-4 backdrop-blur-sm"
                onMouseDown={(event) => {
                    if (event.target === event.currentTarget && !isRemoving) {
                        onCancelRemove();
                    }
                }}
            >
                <div
                    role="alertdialog"
                    aria-modal="true"
                    aria-labelledby="remove-title"
                    aria-describedby="remove-desc"
                    className="w-full max-w-sm animate-[db-pop_0.2s_ease-out_both] rounded-2xl border border-[#e3eae6] bg-white p-6 shadow-2xl motion-reduce:animate-none"
                >
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fef3f2] text-[#b42318]">
                        <Trash2 size={22} />
                    </span>

                    <h2
                        id="remove-title"
                        className="mt-4 font-['Unbounded',sans-serif] text-base font-semibold"
                    >
                        Remove {removeTarget.name}?
                    </h2>
                    <p id="remove-desc" className="mt-2 text-sm text-[#5b6b65]">
                        This account and its balance of{" "}
                        {currency(removeTarget.balance)} will be removed from
                        your dashboard.
                    </p>

                    {removeError && (
                        <p
                            role="alert"
                            className="mt-3 rounded-lg bg-[#fef3f2] px-3 py-2 text-sm font-medium text-[#b42318]"
                        >
                            {removeError}
                        </p>
                    )}

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            autoFocus
                            onClick={onCancelRemove}
                            disabled={isRemoving}
                            className={
                                "cursor-pointer rounded-xl border border-[#cfd9d3] px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:border-[#0f3d33] hover:bg-[#eaf2ee] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 " +
                                focusRing
                            }
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={onConfirmRemove}
                            disabled={isRemoving}
                            className={
                                "inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#b42318] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#912018] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 " +
                                focusRing
                            }
                        >
                            {isRemoving && (
                                <Loader2
                                    size={16}
                                    className="animate-spin"
                                />
                            )}
                            {isRemoving ? "Removing..." : "Remove"}
                        </button>
                    </div>
                </div>
            </div>
        )}
    </>
);

export default DashboardAccountDialogs;
