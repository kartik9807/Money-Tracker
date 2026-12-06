import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import { SummaryCard } from "./TransactionUI.jsx";

const TransactionSummary = ({ totals }) => {
    const net = totals.income - totals.expenses;

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SummaryCard
                title="Income"
                amount={totals.income}
                description={`${totals.incomeCount} ${totals.incomeCount === 1 ? "entry" : "entries"} in view`}
                icon={ArrowDownLeft}
            />
            <SummaryCard
                title="Expenses"
                amount={totals.expenses}
                description={`${totals.expenseCount} ${totals.expenseCount === 1 ? "entry" : "entries"} in view`}
                icon={ArrowUpRight}
            />
            <SummaryCard
                title="Net"
                amount={net}
                negative={net < 0}
                description="Income minus expenses, for the current filters"
                icon={Wallet}
                variant="dark"
            />
        </div>
    );
};

export default TransactionSummary;
