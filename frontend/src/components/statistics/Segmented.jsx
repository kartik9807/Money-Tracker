import { focusRing } from "../../utils/styleClass.jsx";

// Small pill switcher: options = [{ key, label }]
export default function Segmented({ options, value, onChange, label, size = "md", className = "" }) {
    return (
        <div
            role="group"
            aria-label={label}
            className={"inline-flex rounded-xl border border-[#cfd9d3] bg-white p-1 " + className}
        >
            {options.map((option) => {
                const active = option.key === value;

                return (
                    <button
                        key={option.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChange(option.key)}
                        className={
                            "flex-1 cursor-pointer rounded-lg font-semibold transition-all duration-200 " +
                            (size === "sm" ? "px-3 py-1 text-xs " : "px-3.5 py-1.5 text-sm ") +
                            (active
                                ? "bg-[#0f3d33] text-white shadow-sm "
                                : "text-[#5b6b65] hover:bg-[#eaf2ee] hover:text-[#0f3d33] ") +
                            focusRing
                        }
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}