import { Loader2, Trash2 } from "lucide-react";
import { focusRing, ghostBtn } from "../../utils/styleClass.jsx";
import { formatMoney } from "./transactionData.js";

const DeleteTransactionDialog = ({
    removeTarget,
    isRemoving,
    setRemoveTarget,
    removeError,
    confirmRemove,
}) => (
    <>
            {/* Delete confirmation */}
            {removeTarget && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#14201c]/45 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !isRemoving) setRemoveTarget(null);
                    }}
                >
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-title"
                        aria-describedby="delete-desc"
                        className="w-full max-w-sm animate-[tx-pop_0.2s_ease-out_both] rounded-2xl border border-[#e3eae6] bg-white p-6 shadow-2xl motion-reduce:animate-none"
                    >
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fef3f2] text-[#b42318]">
                            <Trash2 size={22} />
                        </span>

                        <h2
                            id="delete-title"
                            className="mt-4 font-['Unbounded',sans-serif] text-base font-semibold"
                        >
                            Delete this transaction?
                        </h2>
                        <p id="delete-desc" className="mt-2 text-sm text-[#5b6b65]">
                            "{removeTarget.description}" for {formatMoney(removeTarget.amount)} will be
                            removed from your records.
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
                                onClick={() => setRemoveTarget(null)}
                                disabled={isRemoving}
                                className={ghostBtn}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={confirmRemove}
                                disabled={isRemoving}
                                className={
                                    "inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#b42318] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#912018] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 " +
                                    focusRing
                                }
                            >
                                {isRemoving && <Loader2 size={16} className="animate-spin" />}
                                {isRemoving ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
    </>
);

export default DeleteTransactionDialog;
