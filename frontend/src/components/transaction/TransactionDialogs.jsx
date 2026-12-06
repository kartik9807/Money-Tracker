import TransactionFormDialog from "./TransactionFormDialog.jsx";
import DeleteTransactionDialog from "./DeleteTransactionDialog.jsx";
import RecurringRuleDialogs from "./RecurringRuleDialogs.jsx";

const TransactionDialogs = (props) => (
    <>
        <TransactionFormDialog {...props} />
        <DeleteTransactionDialog {...props} />
        <RecurringRuleDialogs {...props} />
    </>
);

export default TransactionDialogs;
