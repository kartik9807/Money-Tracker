export default function EmptyState({ icon: Icon, title, text, children }) {
    return (
        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#f3f6f2] text-[#829088]">
                <Icon size={26} />
            </span>
            <p className="mt-4 text-sm font-semibold">{title}</p>
            {text && <p className="mt-1 max-w-xs text-xs text-[#829088]">{text}</p>}
            {children}
        </div>
    );
}