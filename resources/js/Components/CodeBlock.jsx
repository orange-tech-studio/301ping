export default function CodeBlock({ children, label }) {
    return (
        <div className="overflow-hidden bg-ink text-paper">
            {label && (
                <div className="border-b border-paper/15 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/55">
                    {label}
                </div>
            )}
            <pre className="overflow-x-auto p-5 sm:p-6 ">
                <code className="!p-0 font-mono text-xs leading-6  sm:text-sm text-white">
                    <pre>{children}</pre>
                </code>
            </pre>
        </div>
    )
}
