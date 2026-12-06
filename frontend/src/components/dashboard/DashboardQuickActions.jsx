import { Link } from "react-router-dom";
import { Plus, TrendingUp, Wallet } from "lucide-react";
import { focusRing } from "../../utils/styleClass.jsx";

const DashboardQuickActions = ({ onAddAccount, onNavigateTransactions }) => (
    <section
        style={{ animationDelay: "240ms" }}
        className="animate-[db-rise_0.5s_ease-out_both] motion-reduce:animate-none"
    >
        <div className="mb-4">
            <h2 className="font-['Unbounded',sans-serif] text-sm font-semibold">
                Quick actions
            </h2>
            <p className="mt-1 text-xs text-[#829088]">
                Get things done without losing your flow.
            </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
                type="button"
                onClick={onNavigateTransactions}
                className={
                    "group flex cursor-pointer items-center gap-3 rounded-2xl border border-[#e3eae6] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0f3d33] hover:shadow-[0_14px_28px_-20px_rgba(15,61,51,0.6)] " +
                    focusRing
                }
            >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#eaf2ee] text-[#0f3d33] transition-transform duration-200 group-hover:rotate-90">
                    <Plus size={20} />
                </span>
                <span>
                    <span className="block text-sm font-semibold">
                        Add transaction
                    </span>
                    <span className="mt-1 block text-xs text-[#829088]">
                        Record income or expense
                    </span>
                </span>
            </button>

            <button
                type="button"
                onClick={onAddAccount}
                className={
                    "group flex cursor-pointer items-center gap-3 rounded-2xl border border-[#e3eae6] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0f3d33] hover:shadow-[0_14px_28px_-20px_rgba(15,61,51,0.6)] " +
                    focusRing
                }
            >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#f8f0d8] text-[#8b6a12] transition-transform duration-200 group-hover:scale-110">
                    <Wallet size={20} />
                </span>
                <span>
                    <span className="block text-sm font-semibold">
                        Add account
                    </span>
                    <span className="mt-1 block text-xs text-[#829088]">
                        Track another money source
                    </span>
                </span>
            </button>

            <Link
                to="/statistics"
                className={
                    "group flex items-center gap-3 rounded-2xl border border-[#e3eae6] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0f3d33] hover:shadow-[0_14px_28px_-20px_rgba(15,61,51,0.6)] " +
                    focusRing
                }
            >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#e9eef9] text-[#4766a8] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-110">
                    <TrendingUp size={20} />
                </span>
                <span>
                    <span className="block text-sm font-semibold">
                        View statistics
                    </span>
                    <span className="mt-1 block text-xs text-[#829088]">
                        Explore spending patterns
                    </span>
                </span>
            </Link>
        </div>
    </section>
);

export default DashboardQuickActions;
