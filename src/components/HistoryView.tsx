import { useState } from 'react';
import { Check, Copy, Trash2 } from 'lucide-react';
import { copyTextToClipboard, formatRelativeTime } from '../utils/plugLogic';
import type { HistoryEntry } from '../utils/plugLogic';

interface HistoryViewProps {
  entries: HistoryEntry[];
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
  onRestoreEntry: (entry: HistoryEntry) => void;
  onStartReply: () => void;
}

export function HistoryView({
  entries,
  onDeleteEntry,
  onClearAll,
  onRestoreEntry,
  onStartReply,
}: HistoryViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
            Saved History
          </h1>
          <p className="text-sm text-zinc-600">
            Stored locally in your browser. Nothing is sent to external databases.
          </p>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 transition-colors whitespace-nowrap shrink-0"
          >
            Clear All
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center space-y-4">
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-zinc-900">No saved replies yet</h2>
            <p className="text-sm text-zinc-600">
              Generated replies and openers are saved here automatically so you can revisit or copy them anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartReply}
            className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
          >
            Go to Reply Generator
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-zinc-500 tabular-nums">
                    <span className="font-medium text-zinc-700 capitalize">
                      {entry.mode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.tone}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatRelativeTime(entry.createdAt)}</span>
                  </div>
                  <p className="text-sm text-zinc-800 truncate">{entry.inputPreview}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRestoreEntry(entry)}
                    className="px-3 py-1.5 rounded-md border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label={`Delete saved ${entry.mode} from history`}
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
                        aria-label={`Copy ${reply.label} reply from history`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
