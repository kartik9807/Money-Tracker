import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { toastConfig } from "../utils/toastConfig.jsx";
import { useAuth } from "../hooks/useAuth.jsx";
import { useAccount } from "../hooks/useAccount.jsx";
import { useNotification } from "../hooks/useNotification.jsx";
import { useTransaction } from "../hooks/useTransaction.jsx";
import DashboardAccounts from "../components/dashboard/DashboardAccounts.jsx";
import DashboardAccountDialogs from "../components/dashboard/DashboardAccountDialogs.jsx";
import DashboardOverview from "../components/dashboard/DashboardOverview.jsx";
import DashboardQuickActions from "../components/dashboard/DashboardQuickActions.jsx";
import DashboardTransactions from "../components/dashboard/DashboardTransactions.jsx";

const normalizeAccount = (account) => ({
    id: account._id ?? account.id,
    name: account.name ?? "",
    type: account.type ?? "Bank",
    balance: Number(account.balance ?? 0),
    color: account.color,
});

const Dashboard = () => {
    const { user } = useAuth();
    const { transactions, statistics, getTransaction } = useTransaction();
    const { Accounts, addAccount, editAccount, removeAccount } = useAccount();
    const { addNotifications } = useNotification();
    const navigate = useNavigate();

    const isLoadingAccounts = Accounts == null;
    const accounts = useMemo(
        () => (Accounts ?? []).map(normalizeAccount),
        [Accounts],
    );
    const totalBalance = accounts.reduce(
        (total, account) => total + account.balance,
        0,
    );

    const [period, setPeriod] = useState("month");
    const [txFilter, setTxFilter] = useState("all");
    const [transactionSearch, setTransactionSearch] = useState("");

    const [accountModal, setAccountModal] = useState(false);
    const [editingAccountId, setEditingAccountId] = useState(null);
    const [accountMenuId, setAccountMenuId] = useState(null);
    const [accountForm, setAccountForm] = useState({
        name: "",
        type: "Bank",
        balance: "",
    });
    const [accountError, setAccountError] = useState("");
    const [isSavingAccount, setIsSavingAccount] = useState(false);

    const [removeTarget, setRemoveTarget] = useState(null);
    const [removeError, setRemoveError] = useState("");
    const [isRemoving, setIsRemoving] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const frame = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(frame);
    }, []);

    const statisticsDateRange = useMemo(() => {
        if (period === "all") return {};

        const endDate = new Date();
        const startDate = new Date(endDate);
        if (period === "week") {
            startDate.setDate(startDate.getDate() - 6);
        } else {
            startDate.setDate(1);
            startDate.setHours(0, 0, 0, 0);
        }
        if (period === "week") startDate.setHours(0, 0, 0, 0);

        return {
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
        };
    }, [period]);

    useEffect(() => {
        getTransaction(statisticsDateRange);
    }, [getTransaction, statisticsDateRange]);

    const handleSaveAccount = async ({ id, name, type, balance }) => {
        if (id) {
            const response = await editAccount(id, { name, type, balance });
            if (response.success) {
                await addNotifications({
                    type: "Account-Page",
                    title: "Edit Account Details",
                    message: `Successfully updated your account:- ${name}`,
                });
                toast.success("Account updated successfully !!", toastConfig);
            } else {
                toast.error(
                    `${response.message || "error in updating account details"}`,
                    toastConfig,
                );
            }
        } else {
            const response = await addAccount({ name, type, balance });
            if (response.success) {
                await addNotifications({
                    type: "Account-Page",
                    title: "Add Account",
                    message: `Successfully added your account:- ${name} with current balance:- ${balance}`,
                });
                toast.success("Account added successfully !!", toastConfig);
            } else {
                toast.error(
                    `${response.message || "error in creating account"}`,
                    toastConfig,
                );
            }
        }
    };

    const handleRemoveAccount = async ({ id, name }) => {
        const response = await removeAccount(id);
        if (response.success) {
            await addNotifications({
                type: "Account-Page",
                title: "Delete Account",
                message: `Your ${name} account was Deleted successfully !!`,
            });
            toast.success(`Account Deleted successfully !!`, toastConfig);
        } else {
            toast.success("error in deleting account !!", toastConfig);
        }
    };

    useEffect(() => {
        if (!accountMenuId) return undefined;

        const onMouseDown = (event) => {
            if (!event.target.closest?.("[data-account-menu]")) {
                setAccountMenuId(null);
            }
        };
        const onKeyDown = (event) => {
            if (event.key === "Escape") setAccountMenuId(null);
        };

        document.addEventListener("mousedown", onMouseDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("mousedown", onMouseDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [accountMenuId]);

    const dialogOpen = accountModal || Boolean(removeTarget);
    useEffect(() => {
        if (!dialogOpen) return undefined;

        const onKeyDown = (event) => {
            if (event.key !== "Escape") return;

            if (removeTarget) {
                if (!isRemoving) setRemoveTarget(null);
            } else if (!isSavingAccount) {
                setAccountModal(false);
                setEditingAccountId(null);
                setAccountError("");
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [dialogOpen, removeTarget, isRemoving, isSavingAccount]);

    const openAddAccount = () => {
        setEditingAccountId(null);
        setAccountForm({ name: "", type: "Bank", balance: "" });
        setAccountError("");
        setAccountModal(true);
    };

    const openEditAccount = (account) => {
        setEditingAccountId(account.id);
        setAccountForm({
            name: account.name,
            type: account.type,
            balance: Number(account.balance),
        });
        setAccountError("");
        setAccountMenuId(null);
        setAccountModal(true);
    };

    const closeAccountModal = () => {
        setAccountModal(false);
        setEditingAccountId(null);
        setAccountError("");
    };

    const handleAccountSubmit = async (event) => {
        event.preventDefault();

        const name = accountForm.name.trim();
        const balance = Number(accountForm.balance);

        if (!name) {
            setAccountError("Please enter an account name.");
            return;
        }

        if (!Number.isFinite(balance) || balance < 0) {
            setAccountError("Enter a valid non-negative balance.");
            return;
        }

        const duplicate = accounts.some(
            (account) =>
                account.name.toLowerCase() === name.toLowerCase() &&
                account.id !== editingAccountId,
        );

        if (duplicate) {
            setAccountError("An account with this name already exists.");
            return;
        }

        try {
            setIsSavingAccount(true);
            setAccountError("");

            await handleSaveAccount({
                id: editingAccountId,
                name,
                type: accountForm.type,
                balance,
            });

            closeAccountModal();
        } catch (error) {
            setAccountError(
                error?.response?.data?.message ||
                    error?.message ||
                    "Could not save the account.",
            );
        } finally {
            setIsSavingAccount(false);
        }
    };

    const confirmRemove = async () => {
        if (!removeTarget) return;
        try {
            setIsRemoving(true);
            setRemoveError("");

            await handleRemoveAccount(removeTarget);

            setRemoveTarget(null);
        } catch (error) {
            setRemoveError(
                error?.response?.data?.message ||
                    error?.message ||
                    "Could not remove the account.",
            );
        } finally {
            setIsRemoving(false);
        }
    };

    const greeting = (() => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good morning";
        if (hour < 17) return "Good afternoon";
        return "Good evening";
    })();

    const openRemoveAccount = (account) => {
        setAccountMenuId(null);
        setRemoveError("");
        setRemoveTarget(account);
    };

    return (
        <div className="mx-auto w-full max-w-[1600px] space-y-7 pb-10 font-['Figtree',system-ui,sans-serif] text-[#14201c]">
            <style>{`
                @keyframes db-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
                @keyframes db-pop{from{opacity:0;transform:translateY(8px) scale(.97)}to{opacity:1;transform:none}}
            `}</style>

            <DashboardOverview
                greeting={greeting}
                firstName={user?.fullname?.split(" ")[0]}
                onNavigateTransactions={() => navigate("/transactions")}
                onAddAccount={openAddAccount}
                period={period}
                onPeriodChange={setPeriod}
                totalBalance={totalBalance}
                isLoadingAccounts={isLoadingAccounts}
                accountCount={accounts.length}
                statistics={statistics}
            />

            <section
                style={{ animationDelay: "180ms" }}
                className="animate-[db-rise_0.5s_ease-out_both] motion-reduce:animate-none grid grid-cols-1 items-start gap-6 xl:grid-cols-[0.85fr_1.5fr]"
            >
                <DashboardAccounts
                    accounts={accounts}
                    totalBalance={totalBalance}
                    isLoadingAccounts={isLoadingAccounts}
                    mounted={mounted}
                    accountMenuId={accountMenuId}
                    onToggleMenu={(id) =>
                        setAccountMenuId((current) =>
                            current === id ? null : id,
                        )
                    }
                    onAddAccount={openAddAccount}
                    onEditAccount={openEditAccount}
                    onRemoveAccount={openRemoveAccount}
                />
                <DashboardTransactions
                    transactions={transactions}
                    period={period}
                    txFilter={txFilter}
                    onTxFilterChange={setTxFilter}
                    transactionSearch={transactionSearch}
                    onTransactionSearchChange={setTransactionSearch}
                />
            </section>

            <DashboardQuickActions
                onAddAccount={openAddAccount}
                onNavigateTransactions={() => navigate("/transactions")}
            />

            <DashboardAccountDialogs
                accountModal={accountModal}
                editingAccountId={editingAccountId}
                accountForm={accountForm}
                setAccountForm={setAccountForm}
                accountError={accountError}
                isSavingAccount={isSavingAccount}
                onCloseAccountModal={closeAccountModal}
                onAccountSubmit={handleAccountSubmit}
                removeTarget={removeTarget}
                removeError={removeError}
                isRemoving={isRemoving}
                onCancelRemove={() => setRemoveTarget(null)}
                onConfirmRemove={confirmRemove}
            />
        </div>
    );
};

export default Dashboard;
