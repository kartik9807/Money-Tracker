import { useState,useEffect,useCallback,useRef } from "react";
import { TransactionContext } from "./TransactionContext.jsx";
import { createTransaction, getTransactions, updateTransaction,deleteTransaction,deleteRecurring, toggleActiveState, updateRecurringTransaction } from "../services/transactionService.js";

const EMPTY_STATISTICS = {
    totalIncome: 0,
    totalExpense: 0,
    incomeCount: 0,
    expenseCount: 0,
    netCashFlow: 0,
};

export const TransactionProvider = ({ children }) => {
    const [transactions, setTransactions] = useState([]);
    const [statistics, setStatistics] = useState(EMPTY_STATISTICS);
    const dateRange = useRef({});
    const requestId = useRef(0);

    const getTransaction = useCallback(async(range)=>{
        if (range) dateRange.current = range;
        const currentRequestId = ++requestId.current;
        try {
            const response = await getTransactions(dateRange.current);
            if(response.success){
                if (currentRequestId === requestId.current) {
                    setTransactions(response.data.transactions);
                    setStatistics(response.data.statistics);
                }
            }
        } catch (err) {
            console.error("error in getting the transactions", err);
            if (currentRequestId === requestId.current) {
                setTransactions([]);
                setStatistics(EMPTY_STATISTICS);
            }
        }
    }, []);

    const addTransaction = async(payload)=>{
        try {
            console.log("payload in transaction provider",payload);
            const response = await createTransaction(payload);
            if(response.success){
                setTransactions((prev)=>[...prev,response.data]);
                await getTransaction();
            }
        } catch (error) {
            console.log("error in adding transaction",error);
            throw error;
        }
    }

    const editTransaction = async(id,payload)=>{
        try {
            const response = await updateTransaction(id,payload);
            if(response.success){
                setTransactions((prev)=>prev.map((t)=>{
                    return (t._id === id)?response.data:t;
                }))
                await getTransaction();
            }
        } catch (err) {
            console.log("error in updating transaction",err);
            throw err;
        }
    }

    const editRecurring = async(id,payload)=>{
        try {
            const response = await updateRecurringTransaction(id,payload);
            if(response.success){
                setTransactions((prev)=>prev.map((t)=>{
                    const item = t.recurringTransactionId;
                    return (item && item._id === id)?response.data:t;
                }))
                await getTransaction();
            }
        } catch (err) {
            console.log("error in updating transaction",err);
            throw err;
        }
    }

    const removeTransaction = async(id)=>{
        try {
            const response = await deleteTransaction(id);
            if(response.success){
                setTransactions((prev)=>prev.filter((item)=>item._id !== id))
                await getTransaction();
            }
        } catch (err) {
            console.log("error in deleting transaction",err);
            throw err;
        }
    }

    const removeRecurring = async(id)=>{
        try {
            const response = await deleteRecurring(id);
            if(response.success){
                setTransactions((prev)=>prev.filter((t)=>{
                    const item = t.recurringTransactionId;
                    return (!item || item._id !== id);
                }))
                await getTransaction();
            }
        } catch (err) {
            console.log("error in deleting transaction",err);
            throw err;
        }
    }

    const toggleActive = async(id,isActive)=>{
        try {
            const response = await toggleActiveState(id,{isActive});
            if(response.success){
                setTransactions((prev) =>
                    prev.map((t) => {
                    const item = t.recurringTransactionId;

                    return item && item._id === id
                        ? { ...t, recurringTransactionId: { ...item, isActive } }
                        : t;
                    })
                );
            }
        } catch (err) {
            console.log("error in toggling the active state of recurring transaction",err);
            throw err;
        }
    }

    useEffect(() => {
        getTransaction();
    }, [getTransaction]);
    return(
        <TransactionContext.Provider
            value={{transactions,statistics,
                getTransaction,
                addTransaction,
                editTransaction,
                removeTransaction,
                toggleActive,
                editRecurring,
                removeRecurring
                }}
        >
            {children}
        </TransactionContext.Provider>
    ) 
}