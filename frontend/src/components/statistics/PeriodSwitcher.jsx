import { ChevronLeft, ChevronRight } from "lucide-react";
import Segmented from "./Segmented.jsx";
import { focusRing } from "../../utils/styleClass.jsx";
import { PERIODS } from "./statisticsFormat.js";

const arrowClass =
    "grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-[#cfd9d3] bg-white text-[#14201c] transition-all duration-200 hover:border-[#0f3d33] hover:bg-[#eaf2ee] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#cfd9d3] disabled:hover:bg-white ";

// Weekly / monthly / yearly switch plus previous / next arrows and a "Today" shortcut
export default function PeriodSwitcher({
    period,
    onPeriodChange,
    label,
    onPrev,
    onNext,
    canGoNext,
    showToday,
    onToday,
}) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Previous period"
                    className={arrowClass + focusRing}
                >
                    <ChevronLeft size={18} />
                </button>

                <p
                    className="min-w-36 text-center font-['Unbounded',sans-serif] text-sm font-semibold"
                    aria-live="polite"
                >
                    {label}
                </p>

                <button
                    type="button"
                    onClick={onNext}
                    disabled={!canGoNext}
                    aria-label="Next period"
                    className={arrowClass + focusRing}
                >
                    <ChevronRight size={18} />
                </button>

                {showToday && (
                    <button
                        type="button"
                        onClick={onToday}
                        className={
                            "ml-1 cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#0f3d33] underline underline-offset-4 transition-colors hover:bg-[#eaf2ee] " +
                            focusRing
                        }
                    >
                        Today
                    </button>
                )}
            </div>

            <Segmented
                options={PERIODS}
                value={period}
                onChange={onPeriodChange}
                label="Period"
            />
        </div>
    );
}