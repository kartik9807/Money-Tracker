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

// The default categories (the same fixed list the Transactions page uses).
// Each one has a fixed colour so "Food" looks the same in every chart.
export const CATEGORIES = [
    { name: "Food", icon: Utensils, color: "#0f3d33" },
    { name: "Social Life", icon: PartyPopper, color: "#c9a227" },
    { name: "Transport", icon: Bus, color: "#4766a8" },
    { name: "Culture", icon: Film, color: "#8a4b6d" },
    { name: "Household", icon: Home, color: "#b4533c" },
    { name: "Apparel", icon: Shirt, color: "#3f9b83" },
    { name: "Beauty", icon: Sparkles, color: "#e5a55b" },
    { name: "Health", icon: HeartPulse, color: "#d97777" },
    { name: "Education", icon: GraduationCap, color: "#8295c8" },
    {name: "Salary", icon: CheckCircle2, color: "#0f766e"},
    { name: "Other", icon: Tag, color: "#829088" },
];

export const FALLBACK_COLOR = "#a3b1aa";

// Loose comparison so "socialLife", "Social Life" and "social life" all match
export const categoryKey = (value = "") => String(value).toLowerCase().replace(/\s+/g, "");

export const findCategory = (name) =>
    CATEGORIES.find((item) => categoryKey(item.name) === categoryKey(name));

export const getCategoryIcon = (name) => findCategory(name)?.icon ?? Tag;
export const getCategoryColor = (name) => findCategory(name)?.color ?? FALLBACK_COLOR;