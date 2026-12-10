import { useEffect, useState } from 'react';
import { CoachWorkspace } from './components/CoachWorkspace';
import { GeneratorWorkspace } from './components/GeneratorWorkspace';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { createHistoryEntry } from './utils/plugLogic';
import type {
  AppView,
  CoachMessage,
  GenerationMode,
  HistoryEntry,
  ReplySuggestion,
  ToneOption,
} from './utils/plugLogic';

const HISTORY_STORAGE_KEY = 'plug-ai-history-v1';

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
  const [activeView, setActiveView] = useState<AppView>('reply');
  const [drafts, setDrafts] = useState<Record<GenerationMode, ModeDraft>>({
    reply: createEmptyDraft('Playful'),
    opener: createEmptyDraft('Witty'),
  });
  const [coachMessages, setCoachMessages] = useState<CoachMessage[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>(loadInitialHistory);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 30)));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const updateDraft = (mode: GenerationMode, patch: Partial<ModeDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [mode]: { ...prev[mode], ...patch },
    }));
  };

  const handleNewDraft = () => {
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

  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa] text-zinc-900">
      <Header
        activeView={activeView}
        historyCount={history.length}
        onSelectView={setActiveView}
        onNewDraft={handleNewDraft}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeView === 'reply' || activeView === 'opener' ? (
          <GeneratorWorkspace
            mode={activeMode}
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
        ) : activeView === 'coach' ? (
          <CoachWorkspace
            messages={coachMessages}
            onMessagesChange={setCoachMessages}
          />
        ) : (
          <HistoryView
            entries={history}
            onDeleteEntry={(id) =>
              setHistory((prev) => prev.filter((item) => item.id !== id))
            }
            onClearAll={() => setHistory([])}
            onRestoreEntry={handleRestoreEntry}
            onStartReply={() => setActiveView('reply')}
          />
        )}
      </main>

      <footer className="border-t border-zinc-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <span>Plug AI · Self-Hosted Assistant</span>
          <span>Drafts and history stay in your browser</span>
        </div>
      </footer>
    </div>
  );
}
