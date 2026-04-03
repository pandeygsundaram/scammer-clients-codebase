export function Footer() {
    const year = new Date().getFullYear();

    return (
        <div className="border-t border-zinc-200 pt-5 pb-3 max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                <p className="text-[12px] text-zinc-400 tracking-wide" suppressHydrationWarning>
                    &copy; {year} CineArtery. All rights reserved.
                </p>
                <div className="flex items-center gap-1.5">
                    <a href="#" className="text-[11px] text-zinc-400 hover:text-zinc-700 px-2.5 py-1 rounded-md hover:bg-zinc-100 transition-all duration-200">Terms of Service</a>
                    <span className="text-zinc-200 text-[10px]">|</span>
                    <a href="#" className="text-[11px] text-zinc-400 hover:text-zinc-700 px-2.5 py-1 rounded-md hover:bg-zinc-100 transition-all duration-200">Privacy Policy</a>
                    <span className="text-zinc-200 text-[10px]">|</span>
                    <a href="#" className="text-[11px] text-zinc-400 hover:text-zinc-700 px-2.5 py-1 rounded-md hover:bg-zinc-100 transition-all duration-200">Refund Policy</a>
                </div>
            </div>
        </div>
    );
}
