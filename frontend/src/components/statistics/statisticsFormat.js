import { findCategory } from "./categories.js";

/*
  Display helpers only. Nothing in here scans transactions: it formats values,
  does date arithmetic for the period navigation / calendar grid, and derives
  a few numbers from figures the backend has already calculated.
*/

export const WEEK_STARTS_ON = 1; // 0 = Sunday, 1 = Monday

export const PERIODS = [
    { key: "weekly", label: "Weekly", previous: "last week" },
    { key: "monthly", label: "Monthly", previous: "last month" },
    { key: "yearly", label: "Yearly", previous: "last year" },
];

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

const moneyFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
});

export const formatMoney = (amount) => moneyFormatter.format(Number(amount) || 0);
export const formatCompactMoney = (amount) => `₹${compactFormatter.format(Number(amount) || 0)}`;

/* ------------------------------------------------------------------ */
/* Dates. Everything is a local "YYYY-MM-DD" string.                    */
/* ------------------------------------------------------------------ */

const pad = (value) => String(value).padStart(2, "0");

export const toKey = (date) =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Noon avoids daylight-saving edge cases
export const fromKey = (key) => new Date(`${key}T12:00:00`);

export const todayKey = () => toKey(new Date());

export const addDays = (key, amount) => {
    const date = fromKey(key);
    date.setDate(date.getDate() + amount);
    return toKey(date);
};

export const daysBetween = (from, to) =>
    Math.round((fromKey(to).getTime() - fromKey(from).getTime()) / 86400000);

export const formatLongDate = (key) =>
    fromKey(key).toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

export const formatShortDate = (key) =>
    fromKey(key).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

// The from / to dates sent to the backend for the selected period
export const getPeriodRange = (period, anchor) => {
    const date = fromKey(anchor);

    if (period === "weekly") {
        const offset = (date.getDay() - WEEK_STARTS_ON + 7) % 7;
        const from = addDays(anchor, -offset);
        return { from, to: addDays(from, 6) };
    }

    if (period === "yearly") {
        const year = date.getFullYear();
        return { from: `${year}-01-01`, to: `${year}-12-31` };
    }

    const year = date.getFullYear();
    const month = date.getMonth();

    return {
        from: toKey(new Date(year, month, 1, 12)),
        to: toKey(new Date(year, month + 1, 0, 12)),
    };
};

// Move the anchor date one period back (-1) or forward (+1)
export const shiftAnchor = (period, anchor, direction) => {
    if (period === "weekly") return addDays(anchor, 7 * direction);

    const date = fromKey(anchor);
    const day = date.getDate();

    date.setDate(1);

    if (period === "yearly") date.setFullYear(date.getFullYear() + direction);
    else date.setMonth(date.getMonth() + direction);

    // 31 Mar -> 28 Feb instead of spilling into March
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    date.setDate(Math.min(day, lastDay));

    return toKey(date);
};

export const getPeriodLabel = (period, range) => {
    const from = fromKey(range.from);
    const to = fromKey(range.to);

    if (period === "yearly") return String(from.getFullYear());

    if (period === "monthly") {
        return from.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    }

    const sameMonth = from.getMonth() === to.getMonth();
    const start = from.toLocaleDateString(
        "en-IN",
        sameMonth ? { day: "numeric" } : { day: "numeric", month: "short" }
    );
    const end = to.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

    return `${start} – ${end}`;
};

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const weekdayLabels = Array.from(
    { length: 7 },
    (_, index) => WEEKDAY_NAMES[(index + WEEK_STARTS_ON) % 7]
);

// Cells of one calendar month: leading nulls for the empty slots, then "YYYY-MM-DD" keys
export const getMonthCells = (year, month) => {
    const offset = (new Date(year, month, 1, 12).getDay() - WEEK_STARTS_ON + 7) % 7;
    const days = new Date(year, month + 1, 0).getDate();

    return [
        ...Array.from({ length: offset }, () => null),
        ...Array.from({ length: days }, (_, index) => toKey(new Date(year, month, index + 1, 12))),
    ];
};

/* ------------------------------------------------------------------ */
/* Shaping what the backend sent                                       */
/* ------------------------------------------------------------------ */

// null when there is nothing to compare with
export const percentChange = (current, previous) =>
    previous > 0 ? ((current - previous) / previous) * 100 : null;

// net and savings rate from the totals the backend returned
export const deriveSummary = (raw = {}) => {
    const income = Number(raw.income) || 0;
    const expenses = Number(raw.expenses) || 0;
    const net = income - expenses;

    return {
        income,
        expenses,
        transfers: Number(raw.transfers) || 0,
        net,
        savingsRate: income > 0 ? (net / income) * 100 : null,
    };
};

// Adds the share of each row. rows = [{ name, amount, count }] already sorted by the backend.
export const withPercent = (rows = []) => {
    const total = rows.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);

    return rows.map((row) => ({
        ...row,
        percent: total ? ((Number(row.amount) || 0) / total) * 100 : 0,
    }));
};

// The backend returns only the days / months that have activity. This fills the gaps with
// zeros so the chart has a continuous x-axis. rows = [{ key, income, expenses }].
export const fillTrend = (period, range, rows = []) => {
    const byKey = new Map(rows.map((row) => [row.key, row]));
    const buckets = [];

    const add = (key, label) => {
        const row = byKey.get(key);
        buckets.push({
            key,
            label,
            income: Number(row?.income) || 0,
            expenses: Number(row?.expenses) || 0,
        });
    };

    if (period === "yearly") {
        const year = Number(range.from.slice(0, 4));

        for (let month = 1; month <= 12; month += 1) {
            add(
                `${year}-${pad(month)}`,
                new Date(year, month - 1, 1, 12).toLocaleDateString("en-IN", { month: "short" })
            );
        }
    } else {
        for (let key = range.from; key <= range.to; key = addDays(key, 1)) {
            const date = fromKey(key);
            add(
                key,
                period === "weekly"
                    ? date.toLocaleDateString("en-IN", { weekday: "short" })
                    : String(date.getDate())
            );
        }
    }

    return buckets;
};

// Quick facts for the strip. The backend sends insights = { biggestExpense, spendDays };
// the rest is simple arithmetic on figures that are already on screen.
export const deriveInsights = ({ summary, categories, insights, range }) => {
    const today = todayKey();
    const lastDay = today < range.to ? today : range.to;
    const elapsedDays = lastDay < range.from ? 0 : daysBetween(range.from, lastDay) + 1;

    const top = categories?.expense?.[0];

    return {
        savingsRate: summary.savingsRate,
        avgDailySpend: elapsedDays ? summary.expenses / elapsedDays : 0,
        elapsedDays,
        noSpendDays: Math.max(0, elapsedDays - (Number(insights?.spendDays) || 0)),
        biggestExpense: insights?.biggestExpense ?? null,
        topCategory: top
            ? {
                  name: top.name,
                  percent: summary.expenses ? (top.amount / summary.expenses) * 100 : 0,
              }
            : null,
    };
};

const STATUS_ORDER = { exceeded: 0, warning: 1, pace: 2, ok: 3 };

export const describeBudget = (raw) => {
    const amount = Number(raw.amount) || 0;
    const spent = Number(raw.spent) || 0;
    const startDate = String(raw.startDate ?? "").slice(0, 10);
    const endDate = String(raw.endDate ?? "").slice(0, 10);
    const today = todayKey();

    const totalDays = startDate && endDate ? daysBetween(startDate, endDate) + 1 : 0;
    const isCurrent = !!startDate && today >= startDate && today <= endDate;
    const elapsed = isCurrent ? daysBetween(startDate, today) + 1 : totalDays;

    const percentage = amount > 0 ? (spent / amount) * 100 : 0;
    // A projection from the first day or two would be noise
    const projected = isCurrent && elapsed >= 3 ? (spent / elapsed) * totalDays : spent;

    let status = "ok";
    if (spent > amount) status = "exceeded";
    else if (percentage >= 80) status = "warning";
    else if (projected > amount) status = "pace";

    const rawName = raw.categoryName ?? raw.categoryId?.name ?? "";

    return {
        id: raw._id ?? raw.id,
        categoryName: findCategory(rawName)?.name || rawName || "Category",
        period: raw.period,
        amount,
        spent,
        startDate,
        endDate,
        remaining: amount - spent,
        percentage,
        projected,
        isCurrent,
        daysLeft: isCurrent ? totalDays - elapsed : 0,
        status,
    };
};

export const sortBudgets = (list) =>
    [...list].sort(
        (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || b.percentage - a.percentage
    );

/* ------------------------------------------------------------------ */
/* One transaction from the backend -> the flat shape the day list uses */
/* ------------------------------------------------------------------ */

const refName = (value) => (value && typeof value === "object" ? value.name : undefined);

export const normalizeTransaction = (item) => {
    const rawCategory =
        refName(item.categoryId) ?? (typeof item.category === "string" ? item.category : "");

    return {
        id: item._id ?? item.id,
        type: item.type,
        amount: Number(item.amount) || 0,
        description: item.description ?? "",
        category: findCategory(rawCategory)?.name || rawCategory || "Uncategorized",
        paymentMethod: item.paymentMethod || "Other",
    };
};