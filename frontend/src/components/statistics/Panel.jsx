// Card with a title row. Every chart and list on the Statistics page sits in one.
export default function Panel({ title, subtitle, action, children, className = "" }) {
    return (
        <section
            className={"overflow-auto min-w-0 rounded-2xl border border-[#e3eae6] bg-white p-5 sm:p-6 " + className}
        >
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="font-['Unbounded',sans-serif] text-sm font-semibold">{title}</h2>
                    {subtitle && <p className="mt-1 text-xs text-[#829088]">{subtitle}</p>}
                </div>
                {action}
            </div>

            {children}
        </section>
    );
}