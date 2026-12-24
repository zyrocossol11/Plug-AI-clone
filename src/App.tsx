import { useEffect, useState } from 'react';
import { CoachWorkspace } from './components/CoachWorkspace';
import { GeneratorWorkspace } from './components/GeneratorWorkspace';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { RaterWorkspace } from './components/RaterWorkspace';
import {
  InstallBanner,
  InstallFooterButton,
  OfflineBanner,
} from './components/PWAInstallPrompt';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  createHistoryEntry,
  extractSharedTextFromParams,
  parseInitialView,
} from './utils/plugLogic';
import { compressImageToDataUrl } from './utils/imageCompress';
import {
  UI_STRINGS,
  detectPreferredLanguage,
  getLanguageMeta,
} from './utils/i18n';
import type { SupportedLanguage } from './utils/i18n';
import type {
  AppView,
  CoachMessage,
  GenerationMode,
  HistoryEntry,
  PhotoRatingResult,
  RaterMode,
  ReplySuggestion,
  ToneOption,
} from './utils/plugLogic';

const HISTORY_STORAGE_KEY = 'plug-ai-history-v1';
const LANGUAGE_STORAGE_KEY = 'plug-ai-lang-v1';
const SHARE_CACHE = 'plug-ai-share-v1';
const SHARE_IMAGE_KEY = '/_shared/image';

interface ModeDraft {
  tone: ToneOption;
  messageText: string;
  context: string;
  imagePreview: string | null;
  replies: ReplySuggestion[];
}

function createEmptyDraft(tone: ToneOption = 'Playful'): ModeDraft {
  return {
    tone,
    messageText: '',
    context: '',
    imagePreview: null,
    replies: [],
  };
}

function loadInitialHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const { isInstallable, isInstalled, platform, isOnline, install } = usePWAInstall();
  const [activeView, setActiveView] = useState<AppView>(
    () => parseInitialView(window.location.search) ?? 'reply',
  );
  const [drafts, setDrafts] = useState<Record<GenerationMode, ModeDraft>>(() => ({
    reply: {
      ...createEmptyDraft('Playful'),
      messageText: extractSharedTextFromParams(window.location.search),
    },
    opener: createEmptyDraft('Witty'),
  }));
  const [coachMessages, setCoachMessages] = useState<CoachMessage[]>([]);
  const [raterMode, setRaterMode] = useState<RaterMode>('overall');
  const [raterNote, setRaterNote] = useState('');
  const [raterImage, setRaterImage] = useState<string | null>(null);
  const [raterResult, setRaterResult] = useState<PhotoRatingResult | null>(null);
  const [language, setLanguage] = useState<SupportedLanguage>(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      return detectPreferredLanguage(saved, window.navigator.languages ?? [window.navigator.language]);
    } catch {
      return 'en';
    }
  });
  const [history, setHistory] = useState<HistoryEntry[]>(loadInitialHistory);

  useEffect(() => {
    const meta = getLanguageMeta(language);
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage quota errors
    }
  }, [language]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 30)));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isShared = params.get('shared') === '1';
    const hasViewParam = params.has('view');

    if (isShared) {
      setActiveView('reply');
      if ('caches' in window) {
        void (async () => {
          try {
            const cache = await window.caches.open(SHARE_CACHE);
            const cached = await cache.match(SHARE_IMAGE_KEY);
            if (cached) {
              const blob = await cached.blob();
              await cache.delete(SHARE_IMAGE_KEY);
              const dataUrl = await compressImageToDataUrl(blob);
              setDrafts((prev) => ({
                ...prev,
                reply: { ...prev.reply, imagePreview: dataUrl },
              }));
            }
          } catch {
            // Ignore unreadable share cache
          }
        })();
      }
    }

    if (isShared || hasViewParam) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const updateDraft = (mode: GenerationMode, patch: Partial<ModeDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [mode]: { ...prev[mode], ...patch },
    }));
  };

  const handleNewDraft = () => {
    if (activeView === 'rater') {
      setRaterImage(null);
      setRaterNote('');
      setRaterResult(null);
      return;
    }
    const targetMode: GenerationMode = activeView === 'opener' ? 'opener' : 'reply';
    updateDraft(targetMode, createEmptyDraft(drafts[targetMode].tone));
    if (activeView === 'history' || activeView === 'coach') {
      setActiveView('reply');
    }
  };

  const handleResults = (mode: GenerationMode, nextReplies: ReplySuggestion[]) => {
    updateDraft(mode, { replies: nextReplies });
    const current = drafts[mode];
    const entry = createHistoryEntry({
      mode,
      tone: current.tone,
      messageText: current.messageText,
      hasImage: Boolean(current.imagePreview),
      replies: nextReplies,
    });
    setHistory((prev) => [entry, ...prev].slice(0, 30));
  };

  const handleRestoreEntry = (entry: HistoryEntry) => {
    setActiveView(entry.mode);
    updateDraft(entry.mode, {
      tone: entry.tone,
      messageText: entry.inputPreview === 'Screenshot upload' ? '' : entry.inputPreview,
      imagePreview: null,
      replies: entry.replies,
    });
  };

  const activeMode: GenerationMode = activeView === 'opener' ? 'opener' : 'reply';
  const activeDraft = drafts[activeMode];
  const strings = UI_STRINGS[language];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#fafafa] text-zinc-900">
      <Header
        activeView={activeView}
        historyCount={history.length}
        language={language}
        strings={strings.nav}
        onSelectView={setActiveView}
        onLanguageChange={setLanguage}
        onNewDraft={handleNewDraft}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <InstallBanner
          isInstallable={isInstallable}
          isInstalled={isInstalled}
          strings={strings.pwa}
          onInstall={install}
        />

        {activeView === 'reply' || activeView === 'opener' ? (
          <GeneratorWorkspace
            mode={activeMode}
            language={language}
            strings={strings}
            tone={activeDraft.tone}
            messageText={activeDraft.messageText}
            context={activeDraft.context}
            imagePreview={activeDraft.imagePreview}
            replies={activeDraft.replies}
            onToneChange={(tone) => updateDraft(activeMode, { tone })}
            onMessageTextChange={(messageText) => updateDraft(activeMode, { messageText })}
            onContextChange={(context) => updateDraft(activeMode, { context })}
            onImageChange={(imagePreview) => updateDraft(activeMode, { imagePreview })}
            onResults={(nextReplies) => handleResults(activeMode, nextReplies)}
          />
        ) : activeView === 'rater' ? (
          <RaterWorkspace
            language={language}
            strings={strings.rater}
            mode={raterMode}
            note={raterNote}
            imagePreview={raterImage}
            result={raterResult}
            onModeChange={setRaterMode}
            onNoteChange={setRaterNote}
            onImageChange={setRaterImage}
            onResult={setRaterResult}
          />
        ) : activeView === 'coach' ? (
          <CoachWorkspace
            language={language}
            strings={strings.coach}
            messages={coachMessages}
            onMessagesChange={setCoachMessages}
          />
        ) : (
          <HistoryView
            entries={history}
            strings={strings}
            onDeleteEntry={(id) =>
              setHistory((prev) => prev.filter((item) => item.id !== id))
            }
            onClearAll={() => setHistory([])}
            onRestoreEntry={handleRestoreEntry}
            onStartReply={() => setActiveView('reply')}
          />
        )}
      </main>

      <footer className="border-t border-zinc-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <span>{strings.footer.brand}</span>
          <div className="flex items-center gap-4">
            <span>{strings.footer.privacy}</span>
            <InstallFooterButton
              isInstallable={isInstallable}
              isInstalled={isInstalled}
              platform={platform}
              strings={strings.pwa}
              onInstall={install}
            />
          </div>
        </div>
      </footer>

      <OfflineBanner isOnline={isOnline} message={strings.pwa.offline} />
    </div>
  );
}
