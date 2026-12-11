import { useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { readJsonResponse } from '../utils/plugLogic';
import type { CoachMessage } from '../utils/plugLogic';
import type { SupportedLanguage, UIStrings } from '../utils/i18n';

interface CoachWorkspaceProps {
  language: SupportedLanguage;
  strings: UIStrings['coach'];
  messages: CoachMessage[];
  onMessagesChange: (messages: CoachMessage[]) => void;
}

export function CoachWorkspace({
  language,
  strings,
  messages,
  onMessagesChange,
}: CoachWorkspaceProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: CoachMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: Date.now(),
    };

    const nextMessages = [...messages, userMsg];
    onMessagesChange(nextMessages);
    setInput('');
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          messages: nextMessages.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await readJsonResponse<{ reply?: string; error?: string }>(response);
      if (!response.ok || !data.reply) {
        throw new Error(data.error || strings.genericError);
      }

      const assistantMsg: CoachMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        createdAt: Date.now(),
      };

      onMessagesChange([...nextMessages, assistantMsg]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : strings.genericError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            {strings.heading}
          </h1>
          <p className="text-sm text-zinc-600">{strings.subheading}</p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onMessagesChange([]);
              setErrorMsg(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            {strings.clearChat}
          </button>
        )}
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5 min-h-[380px] flex flex-col justify-between">
        {messages.length === 0 ? (
          <div className="space-y-4 my-auto py-4">
            <p className="text-sm text-zinc-600">{strings.starterPrompt}</p>
            <div className="space-y-2">
              {strings.starters.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => sendQuestion(starter)}
                  className="w-full text-start px-4 py-3 rounded-lg border border-zinc-200 bg-zinc-50/70 text-sm text-zinc-800 hover:bg-zinc-100 hover:border-zinc-300 transition-colors"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-h-[460px] overflow-y-auto pe-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-50 border border-zinc-200 text-zinc-900'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-xl px-4 py-3 text-sm bg-zinc-50 border border-zinc-200 text-zinc-500">
                  {strings.thinking}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-3 pt-4 border-t border-zinc-100">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
            >
              {errorMsg}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="coach-input" className="sr-only">
              {strings.inputLabel}
            </label>
            <input
              id="coach-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={strings.placeholder}
              className="flex-1 rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {strings.send}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
