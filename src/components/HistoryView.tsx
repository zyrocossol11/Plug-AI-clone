import { useState } from 'react';
import { Check, Copy, Trash2 } from 'lucide-react';
import { copyTextToClipboard } from '../utils/plugLogic';
import type { HistoryEntry } from '../utils/plugLogic';
import type { UIStrings } from '../utils/i18n';

interface HistoryViewProps {
  entries: HistoryEntry[];
  strings: UIStrings;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
  onRestoreEntry: (entry: HistoryEntry) => void;
  onStartReply: () => void;
}

function formatLocalizedTime(timestamp: number, h: UIStrings['history']): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return h.justNow;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return h.minutesAgo(diffMin);
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return h.hoursAgo(diffHours);
  return h.daysAgo(Math.floor(diffHours / 24));
}

export function HistoryView({
  entries,
  strings,
  onDeleteEntry,
  onClearAll,
  onRestoreEntry,
  onStartReply,
}: HistoryViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const t = strings.history;

  const handleCopy = async (text: string, key: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(key);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === key ? null : prev));
      }, 1800);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            {t.heading}
          </h1>
          <p className="text-sm text-zinc-600">{t.subheading}</p>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 transition-colors whitespace-nowrap shrink-0"
          >
            {t.clearAll}
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center space-y-4">
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-zinc-900">{t.emptyTitle}</h2>
            <p className="text-sm text-zinc-600">{t.emptyBody}</p>
          </div>
          <button
            type="button"
            onClick={onStartReply}
            className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
          >
            {t.goToReply}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => {
            const preview =
              entry.inputPreview === 'Screenshot upload'
                ? t.screenshotUpload
                : entry.inputPreview;
            return (
              <article
                key={entry.id}
                className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-zinc-500 tabular-nums">
                      <span className="font-medium text-zinc-700">
                        {entry.mode === 'reply' ? t.modeReply : t.modeOpener}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{strings.tones[entry.tone] ?? entry.tone}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatLocalizedTime(entry.createdAt, t)}</span>
                    </div>
                    <p className="text-sm text-zinc-800 truncate">{preview}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRestoreEntry(entry)}
                      className="px-3 py-1.5 rounded-md border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
                    >
                      {t.open}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={strings.generator.remove}
                      className="p-1.5 rounded-md text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-zinc-100 border-t border-zinc-100 pt-2">
                  {entry.replies.map((reply, idx) => {
                    const key = `${entry.id}-${idx}`;
                    const copied = copiedId === key;
                    return (
                      <div
                        key={key}
                        className="py-2.5 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <span className="text-xs font-medium text-zinc-500">
                            {reply.label}
                          </span>
                          <p className="text-sm text-zinc-900">{reply.text}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(reply.text, key)}
                          aria-label={`${t.copy} ${reply.label}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                              {t.copied}
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              {t.copy}
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
