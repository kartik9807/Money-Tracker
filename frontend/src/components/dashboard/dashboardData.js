import { Banknote, CreditCard, Landmark, Wallet } from "lucide-react";

export const ACCOUNT_TYPES = [
    { value: "Bank", label: "Bank account", icon: Landmark, color: "#0f3d33" },
    { value: "Cash", label: "Cash", icon: Banknote, color: "#a17b17" },
    {
        value: "Digital Wallet",
        label: "Digital wallet",
        icon: Wallet,
        color: "#4766a8",
    },
    {
        value: "Credit Card",
        label: "Credit card",
        icon: CreditCard,
        color: "#8a4b6d",
    },
];

export const PERIODS = [
    { key: "week", label: "7 days", phrase: "in the last 7 days" },
    { key: "month", label: "This month", phrase: "this month" },
    { key: "all", label: "All time", phrase: "across all time" },
];

export const TX_FILTERS = [
    { key: "all", label: "All" },
    { key: "income", label: "Income" },
    { key: "expense", label: "Expenses" },
];

export const currency = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount);
