import {
    Bus,
    Film,
    GraduationCap,
    HeartPulse,
    Home,
    PartyPopper,
    Shirt,
    Sparkles,
    Tag,
    Utensils,
    CheckCircle2
} from "lucide-react";

export const PAGE_SIZE = 20;

export const PAYMENT_METHODS = [
    "UPI",
    "Cash",
    "Credit Card",
    "Debit Card",
    "Bank Transfer",
    "Other",
];

export const FREQUENCIES = [
    { key: "daily", label: "Daily" },
    { key: "weekly", label: "Weekly" },
    { key: "monthly", label: "Monthly" },
    { key: "yearly", label: "Yearly" },
];

export const TYPE_FILTERS = [
    { key: "all", label: "All" },
    { key: "income", label: "Income" },
    { key: "expense", label: "Expenses" },
];

export const CATEGORIES = [
    { name: "Food", icon: Utensils },
    { name: "Social Life", icon: PartyPopper },
    { name: "Transport", icon: Bus },
    { name: "Culture", icon: Film },
    { name: "Household", icon: Home },
    { name: "Apparel", icon: Shirt },
    { name: "Beauty", icon: Sparkles },
    { name: "Health", icon: HeartPulse },
    { name: "Education", icon: GraduationCap },
    {name: "Salary", icon: CheckCircle2},
    { name: "Other", icon: Tag },
];

export const UNLINKED_METHODS = ["Cash"];
export const isLinkedMethod = (method) => !UNLINKED_METHODS.includes(method);

export const categoryKey = (value = "") =>
    String(value).toLowerCase().replace(/\s+/g, "");

export const findCategory = (name) =>
    CATEGORIES.find((item) => categoryKey(item.name) === categoryKey(name));

export const fieldClass =
    "w-full rounded-xl border border-[#cfd9d3] bg-white px-3.5 py-2.5 text-sm text-[#14201c] outline-none transition-all duration-200 placeholder:text-[#8a9a93] hover:border-[#0f3d33]/50 focus:border-[#0f3d33] focus:ring-4 focus:ring-[#c9a227]/25 disabled:cursor-not-allowed disabled:bg-[#f3f6f2]";

export const labelClass = "mb-1.5 block text-sm font-medium text-[#14201c]";

export const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

export const titleCase = (value = "") =>
    value.charAt(0).toUpperCase() + value.slice(1);

export const toInputDate = (date = new Date()) =>
    [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("-");

export const today = () => toInputDate();

export const parseInputDate = (value) => new Date(`${value}T00:00:00`);

export const formatShortDate = (value) =>
    parseInputDate(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

export const dayLabel = (value) => {
    const date = parseInputDate(value);
    const diff = Math.round((parseInputDate(today()) - date) / 86400000);

    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";

    return date.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
    });
};

export const addInterval = (value, frequency) => {
    const date = parseInputDate(value);
    const day = date.getDate();

    if (frequency === "daily") {
        date.setDate(day + 1);
    } else if (frequency === "weekly") {
        date.setDate(day + 7);
    } else {
        date.setDate(1);
        if (frequency === "monthly") date.setMonth(date.getMonth() + 1);
        else date.setFullYear(date.getFullYear() + 1);

        const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
        date.setDate(Math.min(day, lastDay));
    }

    return toInputDate(date);
};

export const previewSchedule = (startDate, frequency, endDate) => {
    if (!startDate) return null;

    const next = addInterval(startDate, frequency);

    return {
        startsNow: startDate <= today(),
        next: !endDate || next <= endDate ? next : null,
    };
};

const toDay = (value) => (value ? String(value).slice(0, 10) : "");
const refId = (value) => (value && typeof value === "object" ? value._id : value);
const refName = (value) => (value && typeof value === "object" ? value.name : undefined);

export const normalizeTransaction = (item) => {
    const rule =
        item.recurringTransactionId && typeof item.recurringTransactionId === "object"
            ? item.recurringTransactionId
            : null;

    return {
        id: item._id ?? item.id,
        type: item.type,
        amount: Number(item.amount) || 0,
        description: item.description ?? "",
        categoryName:
            refName(item.categoryId) ??
            (typeof item.category === "string" ? item.category : undefined),
        accountId: refId(item.accountId),
        accountName: refName(item.accountId),
        transactionDate: String(item.transactionDate ?? "").slice(0, 10),
        paymentMethod: item.paymentMethod ?? "",
        isRecurring: Boolean(item.isRecurring || item.recurringTransactionId),
        ruleId: refId(item.recurringTransactionId),
        ruleActive: rule ? rule.isActive !== false : undefined,
        frequency: rule?.frequency ?? item.frequency,
        nextRunAt: toDay(rule?.nextRunAt),
        createdAt: item.createdAt ?? "",
    };
};

export const normalizeRule = (rule) => ({
    id: rule._id ?? rule.id,
    type: rule.type,
    amount: Number(rule.amount) || 0,
    description: rule.description ?? "",
    categoryId: refId(rule.categoryId),
    categoryName:
        refName(rule.categoryId) ??
        (typeof rule.category === "string" ? rule.category : undefined),
    accountId: refId(rule.accountId),
    accountName: refName(rule.accountId),
    paymentMethod: rule.paymentMethod ?? "",
    frequency: rule.frequency,
    startDate: toDay(rule.startDate),
    endDate: toDay(rule.endDate),
    nextRunAt: toDay(rule.nextRunAt),
    isActive: rule.isActive !== false,
});

export const emptyForm = (accountId = "") => ({
    type: "expense",
    amount: "",
    description: "",
    category: CATEGORIES[0].name,
    accountId,
    transactionDate: today(),
    paymentMethod: "UPI",
    isRecurring: false,
    frequency: "monthly",
    startDate: today(),
    endDate: "",
});
