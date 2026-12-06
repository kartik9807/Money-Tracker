
import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  AlertTriangle,
  CheckCircle2,
  Utensils,
  Car,
  House,
  ShoppingBag,
  HeartPulse,
  CircleDollarSign,
} from "lucide-react";

const COLORS = [
  "#c9a227",
  "#3f9b83",
  "#76b7a5",
  "#e5a55b",
  "#d97777",
  "#8295c8",
  "#a78bba",
];

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const dateKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const formatDate = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const DEMO_TRANSACTIONS = [
  { _id: "1", description: "Monthly salary", type: "income", amount: 52000, category: "Salary", paymentMethod: "Bank Transfer", transactionDate: "2026-10-01", account: "Savings Account" },
  { _id: "2", description: "House rent", type: "expense", amount: 12000, category: "Housing", paymentMethod: "UPI", transactionDate: "2026-10-02", account: "Savings Account" },
  { _id: "3", description: "Groceries", type: "expense", amount: 1850, category: "Food", paymentMethod: "UPI", transactionDate: "2026-10-03", account: "UPI Account" },
  { _id: "4", description: "Petrol", type: "expense", amount: 1200, category: "Transport", paymentMethod: "UPI", transactionDate: "2026-10-05", account: "UPI Account" },
  { _id: "5", description: "Freelance work", type: "income", amount: 6500, category: "Freelance", paymentMethod: "Bank Transfer", transactionDate: "2026-10-06", account: "Savings Account" },
  { _id: "6", description: "Restaurant", type: "expense", amount: 950, category: "Food", paymentMethod: "UPI", transactionDate: "2026-10-08", account: "UPI Account" },
  { _id: "7", description: "New headphones", type: "expense", amount: 3200, category: "Shopping", paymentMethod: "Card", transactionDate: "2026-10-10", account: "Savings Account" },
  { _id: "8", description: "Doctor visit", type: "expense", amount: 800, category: "Healthcare", paymentMethod: "Cash", transactionDate: "2026-10-12", account: "Cash Wallet" },
  { _id: "9", description: "Transfer to savings", type: "transfer", amount: 5000, category: "Internal transfer", paymentMethod: "Bank Transfer", transactionDate: "2026-10-15", account: "Savings Account" },
  { _id: "10", description: "Groceries", type: "expense", amount: 2400, category: "Food", paymentMethod: "UPI", transactionDate: "2026-10-18", account: "UPI Account" },
  { _id: "11", description: "Electricity bill", type: "expense", amount: 1650, category: "Housing", paymentMethod: "UPI", transactionDate: "2026-10-20", account: "UPI Account" },
  { _id: "12", description: "Petrol", type: "expense", amount: 1400, category: "Transport", paymentMethod: "UPI", transactionDate: "2026-10-22", account: "UPI Account" },
  { _id: "13", description: "Gift", type: "expense", amount: 1100, category: "Shopping", paymentMethod: "Cash", transactionDate: "2026-09-12", account: "Cash Wallet" },
  { _id: "14", description: "Monthly salary", type: "income", amount: 50000, category: "Salary", paymentMethod: "Bank Transfer", transactionDate: "2026-09-01", account: "Savings Account" },
  { _id: "15", description: "Groceries", type: "expense", amount: 2100, category: "Food", paymentMethod: "UPI", transactionDate: "2026-09-08", account: "UPI Account" },
  { _id: "16", description: "Course refund", type: "income", amount: 1500, category: "Other income", paymentMethod: "UPI", transactionDate: "2026-10-22", account: "UPI Account" },
];

const DEMO_BUDGETS = [
  { _id: "b1", category: "Food", amount: 7000, period: "monthly", startDate: "2026-10-01", endDate: "2026-10-31" },
  { _id: "b2", category: "Transport", amount: 4000, period: "monthly", startDate: "2026-10-01", endDate: "2026-10-31" },
  { _id: "b3", category: "Shopping", amount: 5000, period: "monthly", startDate: "2026-10-01", endDate: "2026-10-31" },
  { _id: "b4", category: "Housing", amount: 15000, period: "monthly", startDate: "2026-10-01", endDate: "2026-10-31" },
];

const categoryIcons = {
  Food: Utensils,
  Transport: Car,
  Housing: House,
  Shopping: ShoppingBag,
  Healthcare: HeartPulse,
};

function MetricCard({ title, amount, note, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#143f35] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-emerald-100/65">{title}</p>
        <div className="rounded-xl bg-white/5 p-2">
          <Icon size={19} style={{ color }} />
        </div>
      </div>
      <p className="mt-4 text-2xl font-semibold text-white">
        {money(amount)}
      </p>
      <p className="mt-2 text-xs text-emerald-100/55">{note}</p>
    </div>
  );
}

function Section({ title, subtitle, children, action }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#123b32] p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-white">{title}</h2>
          {subtitle && (
            <p className="mt-1 text-sm text-emerald-100/55">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function CalendarPanel({ selectedDate, setSelectedDate, transactions }) {
  const [monthDate, setMonthDate] = useState(
    new Date(`${selectedDate}T12:00:00`)
  );

  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const transactionDays = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      const key = t.transactionDate;
      map[key] ??= { expense: 0, income: 0, transfer: 0 };
      map[key][t.type] += t.amount;
    });
    return map;
  }, [transactions]);

  const monthLabel = monthDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const shiftMonth = (amount) => {
    setMonthDate(new Date(year, month + amount, 1, 12));
  };

  return (
    <Section
      title="Spending calendar"
      subtitle="Select a day to inspect its transactions"
      action={
        <div className="flex items-center gap-2">
          <button onClick={() => shiftMonth(-1)} className="rounded-lg border border-white/10 p-2 text-white hover:bg-white/5" aria-label="Previous month">
            <ChevronLeft size={17} />
          </button>
          <button onClick={() => shiftMonth(1)} className="rounded-lg border border-white/10 p-2 text-white hover:bg-white/5" aria-label="Next month">
            <ChevronRight size={17} />
          </button>
        </div>
      }
    >
      <p className="mb-4 text-sm font-medium text-emerald-100">{monthLabel}</p>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-emerald-100/45">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="py-2">{day}</div>
        ))}

        {Array.from({ length: firstDay }, (_, i) => (
          <div key={`blank-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const key = dateKey(new Date(year, month, day, 12));
          const activity = transactionDays[key];
          const selected = selectedDate === key;

          return (
            <button
              key={key}
              onClick={() => setSelectedDate(key)}
              className={`relative flex min-h-10 flex-col items-center justify-center rounded-xl text-sm transition ${
                selected
                  ? "bg-[#c9a227] font-semibold text-[#102f28]"
                  : "text-emerald-50 hover:bg-white/10"
              }`}
              aria-label={`Select ${key}`}
            >
              {day}
              {activity && (
                <span className="mt-0.5 flex gap-0.5">
                  {activity.expense > 0 && (
                    <span className={`h-1 w-1 rounded-full ${selected ? "bg-[#102f28]" : "bg-rose-400"}`} />
                  )}
                  {activity.income > 0 && (
                    <span className={`h-1 w-1 rounded-full ${selected ? "bg-[#102f28]" : "bg-emerald-300"}`} />
                  )}
                  {activity.transfer > 0 && (
                    <span className={`h-1 w-1 rounded-full ${selected ? "bg-[#102f28]" : "bg-sky-300"}`} />
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap gap-4 text-xs text-emerald-100/60">
        <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-rose-400" />Expense</span>
        <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-emerald-300" />Income</span>
        <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-sky-300" />Transfer</span>
      </div>
    </Section>
  );
}

export default function Statistics() {
  const [period, setPeriod] = useState("monthly");
  const [selectedDate, setSelectedDate] = useState("2026-10-22");
  const [categoryType, setCategoryType] = useState("expense");

  const transactions = DEMO_TRANSACTIONS;

  const periodTransactions = useMemo(() => {
    const selected = new Date(`${selectedDate}T12:00:00`);
    const start = new Date(selected);
    const end = new Date(selected);

    if (period === "weekly") {
      const day = start.getDay();
      start.setDate(start.getDate() - day);
      end.setDate(start.getDate() + 6);
    } else if (period === "monthly") {
      start.setDate(1);
      end.setMonth(end.getMonth() + 1, 0);
    } else {
      start.setMonth(0, 1);
      end.setMonth(11, 31);
    }

    const from = dateKey(start);
    const to = dateKey(end);

    return transactions.filter(
      (t) => t.transactionDate >= from && t.transactionDate <= to
    );
  }, [period, selectedDate, transactions]);

  const income = periodTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = periodTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const transfers = periodTransactions
    .filter((t) => t.type === "transfer")
    .reduce((sum, t) => sum + t.amount, 0);

  const netCashFlow = income - expenses;

  const categoryData = useMemo(() => {
    const map = {};
    periodTransactions
      .filter((t) => t.type === categoryType)
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });

    return Object.entries(map)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [periodTransactions, categoryType]);

  const paymentData = useMemo(() => {
    const map = {};
    periodTransactions
      .filter((t) => t.type !== "transfer")
      .forEach((t) => {
        map[t.paymentMethod] = (map[t.paymentMethod] || 0) + t.amount;
      });

    return Object.entries(map).map(([name, amount]) => ({ name, amount }));
  }, [periodTransactions]);

  const trendData = useMemo(() => {
    const map = {};

    periodTransactions.forEach((t) => {
      const d = new Date(`${t.transactionDate}T12:00:00`);
      let key;

      if (period === "yearly") {
        key = d.toLocaleDateString("en-IN", { month: "short" });
      } else if (period === "monthly") {
        key = String(d.getDate());
      } else {
        key = d.toLocaleDateString("en-IN", { weekday: "short" });
      }

      map[key] ??= { label: key, income: 0, expenses: 0 };
      if (t.type === "income") map[key].income += t.amount;
      if (t.type === "expense") map[key].expenses += t.amount;
    });

    return Object.values(map);
  }, [periodTransactions, period]);

  const budgets = DEMO_BUDGETS.filter((b) => {
    if (b.period === "monthly") {
      return b.startDate.slice(0, 7) === selectedDate.slice(0, 7);
    }
    return true;
  }).map((budget) => {
    const spent = periodTransactions
      .filter(
        (t) =>
          t.type === "expense" &&
          t.category === budget.category &&
          t.transactionDate >= budget.startDate &&
          t.transactionDate <= budget.endDate
      )
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      ...budget,
      spent,
      remaining: budget.amount - spent,
      percentage: (spent / budget.amount) * 100,
    };
  });

  const selectedTransactions = transactions
    .filter((t) => t.transactionDate === selectedDate)
    .sort((a, b) => b._id.localeCompare(a._id));

  const periodLabel =
    period === "weekly" ? "This week" :
    period === "yearly" ? "This year" : "This month";

  const changePeriod = (value) => setPeriod(value);

  return (
    <div className="min-h-screen bg-[#0b2e27] p-4 text-white sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-[#c9a227]">YOUR MONEY, CLEARLY</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">Statistics</h1>
            <p className="mt-2 text-sm text-emerald-100/55">
              Understand your spending, income and budget performance.
            </p>
          </div>

          <div className="flex w-fit gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
            {["weekly", "monthly", "yearly"].map((value) => (
              <button
                key={value}
                onClick={() => changePeriod(value)}
                className={`rounded-lg px-3 py-2 text-sm capitalize ${
                  period === value
                    ? "bg-[#c9a227] font-semibold text-[#102f28]"
                    : "text-emerald-100/65 hover:text-white"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard title="Total income" amount={income} note={periodLabel} icon={TrendingUp} color="#71d6a8" />
          <MetricCard title="Total expenses" amount={expenses} note={periodLabel} icon={TrendingDown} color="#f28b82" />
          <MetricCard title="Net cash flow" amount={netCashFlow} note="Income minus expenses" icon={Wallet} color="#c9a227" />
          <MetricCard title="Transfers" amount={transfers} note="Internal money movement" icon={ArrowLeftRight} color="#8dbdff" />
        </div>

        {/* Trend and category charts */}
        <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <Section
            title="Income vs expenses"
            subtitle="Financial activity over the selected period"
          >
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#55c89a" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#55c89a" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#e78378" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#e78378" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#ffffff12" strokeDasharray="4 4" />
                  <XAxis dataKey="label" stroke="#9ab5aa" tickLine={false} axisLine={false} />
                  <YAxis stroke="#9ab5aa" tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip
                    formatter={(value) => money(value)}
                    contentStyle={{ background: "#123b32", border: "1px solid #ffffff20", borderRadius: 12 }}
                  />
                  <Area type="monotone" dataKey="income" name="Income" stroke="#55c89a" fill="url(#incomeFill)" strokeWidth={2} />
                  <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#e78378" fill="url(#expenseFill)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Section>

          <Section
            title="Category breakdown"
            subtitle="Where your money comes from or goes"
            action={
              <select
                value={categoryType}
                onChange={(e) => setCategoryType(e.target.value)}
                className="rounded-lg border border-white/10 bg-[#0b2e27] px-3 py-2 text-sm text-white"
              >
                <option value="expense">Expenses</option>
                <option value="income">Income</option>
              </select>
            }
          >
            {categoryData.length ? (
              <>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="amount"
                        nameKey="name"
                        innerRadius={54}
                        outerRadius={82}
                        paddingAngle={3}
                      >
                        {categoryData.map((item, index) => (
                          <Cell key={item.name} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => money(value)}
                        contentStyle={{ background: "#123b32", border: "1px solid #ffffff20", borderRadius: 12 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {categoryData.slice(0, 5).map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between gap-3 text-sm">
                      <div className="flex items-center gap-2 text-emerald-50/75">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[index % COLORS.length] }} />
                        {item.name}
                      </div>
                      <span className="font-medium">{money(item.amount)}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="py-16 text-center text-sm text-emerald-100/50">
                No {categoryType} data for this period.
              </p>
            )}
          </Section>
        </div>

        {/* Payment methods and budget */}
        <div className="grid gap-6 xl:grid-cols-2">
          <Section
            title="Payment methods"
            subtitle="Income and expense volume by payment method"
          >
            {paymentData.length ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={paymentData} layout="vertical" margin={{ left: 10, right: 16 }}>
                    <CartesianGrid stroke="#ffffff12" horizontal={false} />
                    <XAxis type="number" stroke="#9ab5aa" tickFormatter={(v) => `₹${v / 1000}k`} />
                    <YAxis type="category" dataKey="name" width={100} stroke="#9ab5aa" />
                    <Tooltip
                      formatter={(value) => money(value)}
                      contentStyle={{ background: "#123b32", border: "1px solid #ffffff20", borderRadius: 12 }}
                    />
                    <Bar dataKey="amount" name="Amount" fill="#c9a227" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="py-12 text-sm text-emerald-100/50">No payment data.</p>
            )}
          </Section>

          <Section
            title="Budget performance"
            subtitle="Actual category spending compared with your limits"
            action={
              <span className="rounded-lg bg-white/5 px-3 py-2 text-xs text-emerald-100/65">
                {periodLabel}
              </span>
            }
          >
            <div className="space-y-5">
              {budgets.map((budget) => {
                const exceeded = budget.spent > budget.amount;
                const nearLimit = budget.percentage >= 80;

                return (
                  <div key={budget._id}>
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">{budget.category}</p>
                        <p className="mt-1 text-xs text-emerald-100/50">
                          {money(budget.spent)} spent of {money(budget.amount)}
                        </p>
                      </div>
                      <span className={`text-xs font-medium ${exceeded ? "text-rose-300" : nearLimit ? "text-amber-300" : "text-emerald-300"}`}>
                        {Math.round(budget.percentage)}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all ${
                          exceeded ? "bg-rose-400" : nearLimit ? "bg-amber-300" : "bg-emerald-400"
                        }`}
                        style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <span className={exceeded ? "text-rose-300" : "text-emerald-100/50"}>
                        {exceeded
                          ? `Exceeded by ${money(budget.spent - budget.amount)}`
                          : `${money(budget.remaining)} remaining`}
                      </span>
                      {exceeded ? (
                        <AlertTriangle size={15} className="text-rose-300" />
                      ) : nearLimit ? (
                        <AlertTriangle size={15} className="text-amber-300" />
                      ) : (
                        <CheckCircle2 size={15} className="text-emerald-300" />
                      )}
                    </div>
                  </div>
                );
              })}
              {!budgets.length && (
                <p className="py-12 text-center text-sm text-emerald-100/50">
                  No budgets for this period. Create a budget to track your limits.
                </p>
              )}
            </div>
          </Section>
        </div>

        {/* Calendar and selected day */}
        <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
          <CalendarPanel
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            transactions={transactions}
          />

          <Section
            title="Daily transactions"
            subtitle={formatDate(selectedDate)}
            action={
              <CalendarDays size={20} className="text-[#c9a227]" />
            }
          >
            {selectedTransactions.length ? (
              <div className="space-y-1">
                {selectedTransactions.map((t) => {
                  const Icon = categoryIcons[t.category] || CircleDollarSign;
                  const positive = t.type === "income";

                  return (
                    <div key={t._id} className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/[0.04]">
                      <div className="rounded-xl bg-white/5 p-3 text-[#c9a227]">
                        <Icon size={19} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{t.description}</p>
                        <p className="mt-1 text-xs text-emerald-100/50">
                          {t.category} · {t.paymentMethod} · {t.account}
                        </p>
                      </div>
                      <p className={`whitespace-nowrap text-sm font-semibold ${
                        positive ? "text-emerald-300" :
                        t.type === "transfer" ? "text-sky-300" : "text-rose-300"
                      }`}>
                        {positive ? "+" : t.type === "transfer" ? "↔ " : "−"}
                        {money(t.amount)}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <CalendarDays size={30} className="text-emerald-100/30" />
                <p className="mt-3 text-sm text-emerald-100/65">No transactions on this date</p>
                <p className="mt-1 text-xs text-emerald-100/40">Select another date on the calendar.</p>
              </div>
            )}
          </Section>
        </div>

        <p className="text-center text-xs text-emerald-100/35">
          Demo data for UI development · Replace with your authenticated API data.
        </p>
      </div>
    </div>
  );
}
