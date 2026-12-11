import type { AppView } from '../utils/plugLogic';

interface HeaderProps {
  activeView: AppView;
  historyCount: number;
  onSelectView: (view: AppView) => void;
  onNewDraft: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'reply', label: 'Reply' },
  { id: 'opener', label: 'Opener' },
  { id: 'coach', label: 'Coach' },
  { id: 'history', label: 'History' },
];

export function Header({
  activeView,
  historyCount,
  onSelectView,
  onNewDraft,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-zinc-200 pt-[env(safe-area-inset-top)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 sm:py-0 sm:h-14 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-8 gap-y-2">
        <button
          type="button"
          onClick={() => onSelectView('reply')}
          className="text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
        >
          Plug AI
        </button>

        <nav
          aria-label="Primary navigation"
          className="order-last sm:order-none w-full sm:w-auto flex items-center justify-between sm:justify-center gap-4 sm:gap-6 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100 text-xs sm:text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const label =
              item.id === 'history' && historyCount > 0
                ? `${item.label} (${historyCount})`
                : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'border-zinc-900 text-zinc-900 font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewDraft}
            className="px-4 py-2 text-xs font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            New Draft
          </button>
        </div>
      </div>
    </header>
  );
}
