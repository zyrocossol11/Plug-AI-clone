import { Globe } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../utils/i18n';
import type { SupportedLanguage, UIStrings } from '../utils/i18n';
import type { AppView } from '../utils/plugLogic';

interface HeaderProps {
  activeView: AppView;
  historyCount: number;
  language: SupportedLanguage;
  strings: UIStrings['nav'];
  onSelectView: (view: AppView) => void;
  onLanguageChange: (language: SupportedLanguage) => void;
  onNewDraft: () => void;
}

const NAV_IDS: readonly AppView[] = ['reply', 'opener', 'rater', 'coach', 'history'];

export function Header({
  activeView,
  historyCount,
  language,
  strings,
  onSelectView,
  onLanguageChange,
  onNewDraft,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-zinc-200 pt-[env(safe-area-inset-top)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 sm:py-0 sm:h-14 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-6 gap-y-2">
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
          {NAV_IDS.map((id) => {
            const isActive = activeView === id;
            const baseLabel = strings[id];
            const label =
              id === 'history' && historyCount > 0
                ? `${baseLabel} (${historyCount})`
                : baseLabel;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectView(id)}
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

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative inline-flex items-center">
            <Globe
              className="w-3.5 h-3.5 text-zinc-500 pointer-events-none absolute start-2.5"
              aria-hidden="true"
            />
            <select
              aria-label={strings.languageLabel}
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as SupportedLanguage)}
              className="h-8 ps-7 pe-2 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:text-zinc-900 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onNewDraft}
            className="h-8 px-3.5 text-xs font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {strings.newDraft}
          </button>
        </div>
      </div>
    </header>
  );
}
