import {
    MoreHorizontal,
    Pencil,
    Plus,
    Trash2,
    Wallet,
} from "lucide-react";
import { focusRing } from "../../utils/styleClass.jsx";
import { ACCOUNT_TYPES, currency } from "./dashboardData.js";

const getAccountMeta = (type) =>
    ACCOUNT_TYPES.find((item) => item.value === type) ?? ACCOUNT_TYPES[2];

const DashboardAccounts = ({
    accounts,
    totalBalance,
    isLoadingAccounts,
    mounted,
    accountMenuId,
    onToggleMenu,
    onAddAccount,
    onEditAccount,
    onRemoveAccount,
}) => (
    <div className="min-w-0 max-h-[568.78px] overflow-auto scrollbar-none rounded-2xl border border-[#e3eae6] bg-white">
        <div className="flex items-start justify-between gap-3 border-b border-[#edf1ee] p-5">
            <div>
                <h2 className="font-['Unbounded',sans-serif] text-sm font-semibold">
                    My accounts
                </h2>
                <p className="mt-1 text-xs text-[#829088]">
                    Your money, organized.
                </p>
            </div>

            <button
                type="button"
                onClick={onAddAccount}
                aria-label="Add account"
                className={
                    "grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-[#cfd9d3] text-[#0f3d33] transition-all duration-200 hover:border-[#0f3d33] hover:bg-[#eaf2ee] active:scale-95 " +
                    focusRing
                }
            >
                <Plus size={18} />
            </button>
        </div>

        <div className="space-y-1 p-3">
            {isLoadingAccounts &&
                [0, 1, 2].map((item) => (
                    <div
                        key={item}
                        className="flex animate-pulse items-center gap-3 p-3"
                    >
                        <span className="h-11 w-11 rounded-xl bg-[#eef2ef]" />
                        <div className="flex-1 space-y-2">
                            <span className="block h-3 w-1/2 rounded bg-[#eef2ef]" />
                            <span className="block h-2.5 w-1/4 rounded bg-[#f3f6f2]" />
                        </div>
                        <span className="h-3 w-16 rounded bg-[#eef2ef]" />
                    </div>
                ))}

            {!isLoadingAccounts && accounts.length === 0 && (
                <div className="px-3 py-10 text-center">
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#eaf2ee] text-[#0f3d33]">
                        <Wallet size={26} />
                    </span>
                    <p className="mt-4 text-sm font-semibold">No accounts yet</p>
                    <p className="mt-1 text-xs text-[#829088]">
                        Add your bank, cash or wallet to start tracking.
                    </p>
                    <button
                        type="button"
                        onClick={onAddAccount}
                        className={
                            "mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0f3d33] px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#0b2e26] active:scale-95 " +
                            focusRing
                        }
                    >
                        <Plus size={16} />
                        Add your first account
                    </button>
                </div>
            )}

            {accounts.map((account) => {
                const meta = getAccountMeta(account.type);
                const Icon = meta.icon;
                const color = account.color || meta.color;
                const share =
                    totalBalance > 0
                        ? Math.min((account.balance / totalBalance) * 100, 100)
                        : 0;

                return (
                    <div
                        key={account.id}
                        className="group rounded-xl p-3 transition-colors duration-200 hover:bg-[#f7f9f7]"
                    >
                        <div className="flex items-center gap-3">
                            <span
                                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                                style={{
                                    backgroundColor: `${color}1a`,
                                    color,
                                }}
                            >
                                <Icon size={20} />
                            </span>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">
                                    {account.name}
                                </p>
                                <p className="mt-1 text-xs text-[#829088]">
                                    {account.type}
                                </p>
                            </div>

                            <div className="text-right">
                                <p className="text-sm font-semibold tabular-nums">
                                    {currency(account.balance)}
                                </p>
                                <p className="mt-1 text-[10px] text-[#829088]">
                                    {Math.round(share)}% of total
                                </p>
                            </div>

                            <div className="relative" data-account-menu>
                                <button
                                    type="button"
                                    onClick={() => onToggleMenu(account.id)}
                                    aria-haspopup="menu"
                                    aria-expanded={accountMenuId === account.id}
                                    aria-label={`Manage ${account.name}`}
                                    className={
                                        "grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[#829088] transition hover:bg-white hover:text-[#0f3d33] sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 " +
                                        (accountMenuId === account.id
                                            ? "sm:opacity-100 "
                                            : "") +
                                        focusRing
                                    }
                                >
                                    <MoreHorizontal size={18} />
                                </button>

                                {accountMenuId === account.id && (
                                    <div
                                        role="menu"
                                        className="absolute right-0 top-9 z-20 w-44 animate-[db-pop_0.15s_ease-out_both] rounded-xl border border-[#e3eae6] bg-white p-1 shadow-[0_16px_32px_-12px_rgba(15,61,51,0.35)] motion-reduce:animate-none"
                                    >
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() => onEditAccount(account)}
                                            className={
                                                "flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors hover:bg-[#eaf2ee] " +
                                                focusRing
                                            }
                                        >
                                            <Pencil
                                                size={14}
                                                className="text-[#0f3d33]"
                                            />
                                            Edit account
                                        </button>
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() =>
                                                onRemoveAccount(account)
                                            }
                                            className={
                                                "flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#b42318] transition-colors hover:bg-[#fef3f2] " +
                                                focusRing
                                            }
                                        >
                                            <Trash2 size={14} />
                                            Remove account
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#eef2ef]">
                            <div
                                className="h-full rounded-full transition-[width] duration-700 ease-out"
                                style={{
                                    width: mounted ? `${share}%` : "0%",
                                    backgroundColor: color,
                                }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>

        {accounts.length > 0 && (
            <div className="border-t border-[#edf1ee] p-4">
                <button
                    type="button"
                    onClick={onAddAccount}
                    className={
                        "flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#0f3d33]/40 py-3 text-sm font-semibold text-[#0f3d33] transition-all duration-200 hover:border-solid hover:border-[#0f3d33] hover:bg-[#eaf2ee] active:scale-[0.99] " +
                        focusRing
                    }
                >
                    <Plus size={16} />
                    Add another account
                </button>
            </div>
        )}
    </div>
);

export default DashboardAccounts;
