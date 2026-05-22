type MobileNavProps = {
  currentTab: string;
  onChangeTab: (tab: string) => void;
};

const navItems = ['Dashboard', 'Ledger', 'Send Money', 'Export'];

export function MobileNav({ currentTab, onChangeTab }: MobileNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-slate-950/95 px-4 py-3 backdrop-blur-xl sm:hidden">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
        {navItems.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onChangeTab(item)}
            className={`flex-1 rounded-3xl border px-3 py-2 text-xs font-semibold transition ${
              currentTab === item
                ? 'border-cyan-300 bg-cyan-400/15 text-cyan-100'
                : 'border-white/10 bg-white/5 text-slate-300 hover:border-cyan-300 hover:text-cyan-100'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </nav>
  );
}
