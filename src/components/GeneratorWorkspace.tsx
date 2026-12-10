import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ImagePlus, RefreshCw, X } from 'lucide-react';
import {
  REFINEMENT_OPTIONS,
  SAMPLE_INPUTS,
  TONE_OPTIONS,
  copyTextToClipboard,
  parseDataUrlImage,
  readJsonResponse,
  validateGenerateInput,
} from '../utils/plugLogic';
import type {
  GenerationMode,
  RefinementOption,
  ReplySuggestion,
  ToneOption,
} from '../utils/plugLogic';

interface GeneratorWorkspaceProps {
  mode: GenerationMode;
  tone: ToneOption;
  messageText: string;
  context: string;
  imagePreview: string | null;
  replies: ReplySuggestion[];
  onToneChange: (tone: ToneOption) => void;
  onMessageTextChange: (text: string) => void;
  onContextChange: (context: string) => void;
  onImageChange: (preview: string | null) => void;
  onResults: (replies: ReplySuggestion[]) => void;
}

export function GeneratorWorkspace({
  mode,
  tone,
  messageText,
  context,
  imagePreview,
  replies,
  onToneChange,
  onMessageTextChange,
  onContextChange,
  onImageChange,
  onResults,
}: GeneratorWorkspaceProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setErrorMsg(null);
    setCopiedIndex(null);
  }, [mode]);

  const isReply = mode === 'reply';
  const heading = isReply ? 'Craft a Reply' : 'Craft an Opener';
  const subheading = isReply
    ? 'Upload a chat screenshot or paste their latest message to get three natural replies.'
    : 'Upload a profile screenshot or paste a prompt to get three tailored opening lines.';

  const readImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please choose a PNG, JPEG, or WebP screenshot.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('Screenshot is too large. Please keep images under 15 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) return;

      const img = new Image();
      img.onload = () => {
        const maxDim = 1400;
        const needsResize = img.width > maxDim || img.height > maxDim || file.size > 1_200_000;
        if (!needsResize) {
          setErrorMsg(null);
          onImageChange(rawDataUrl);
          return;
        }
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setErrorMsg(null);
          onImageChange(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setErrorMsg(null);
        onImageChange(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = () => {
        setErrorMsg('Could not read that image file. Try another screenshot.');
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            event.preventDefault();
            readImageFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  });

  const handleLoadSample = () => {
    const sample = SAMPLE_INPUTS[mode];
    onMessageTextChange(sample.text);
    onContextChange(sample.context);
    setErrorMsg(null);
  };

  const runGenerate = async (refinement?: RefinementOption) => {
    const parsedImg = imagePreview ? parseDataUrlImage(imagePreview) : null;
    const validation = validateGenerateInput({
      messageText,
      imageBase64: parsedImg?.base64,
    });

    if (!validation.valid) {
      setErrorMsg(validation.error ?? 'Please provide a screenshot or text.');
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);
    setCopiedIndex(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          tone,
          messageText,
          context,
          refinement,
          imageBase64: parsedImg?.base64,
          imageMimeType: parsedImg?.mimeType,
        }),
      });

      const data = await readJsonResponse<{
        replies?: ReplySuggestion[];
        error?: string;
      }>(response);

      if (!response.ok || !data.replies) {
        throw new Error(data.error || 'Could not generate suggestions.');
      }

      onResults(data.replies);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedIndex(idx);
      window.setTimeout(() => {
        setCopiedIndex((prev) => (prev === idx ? null : prev));
      }, 1800);
    } else {
      setErrorMsg('Could not copy automatically. Select the text to copy.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <section className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 [text-wrap:balance]">
            {heading}
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed">{subheading}</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700">Screenshot</span>
            {imagePreview && (
              <button
                type="button"
                onClick={() => onImageChange(null)}
                aria-label="Remove screenshot"
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Remove
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="sr-only"
            id="screenshot-upload"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) readImageFile(file);
              e.target.value = '';
            }}
          />

          {imagePreview ? (
            <div className="relative rounded-lg border border-zinc-200 bg-zinc-50 overflow-hidden p-2 flex items-center justify-center">
              <img
                src={imagePreview}
                alt="Uploaded conversation screenshot"
                referrerPolicy="no-referrer"
                className="max-h-52 w-auto rounded object-contain"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) readImageFile(file);
              }}
              className={`w-full rounded-lg border border-dashed px-4 py-5 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isDragging
                  ? 'border-zinc-900 bg-zinc-100'
                  : 'border-zinc-300 bg-zinc-50/70 hover:border-zinc-400 hover:bg-zinc-50'
              }`}
            >
              <ImagePlus
                className="w-5 h-5 mx-auto mb-2 text-zinc-500"
                aria-hidden="true"
              />
              <span className="block text-sm font-medium text-zinc-800">
                Upload or paste screenshot
              </span>
              <span className="block text-xs text-zinc-500 mt-0.5">
                Click to browse, drag and drop, or press Ctrl+V
              </span>
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="message-input" className="text-xs font-semibold text-zinc-700">
              {isReply ? 'Or paste chat text' : 'Or paste bio / prompt'}
            </label>
            <button
              type="button"
              onClick={handleLoadSample}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Try Sample
            </button>
          </div>
          <textarea
            id="message-input"
            rows={4}
            value={messageText}
            onChange={(e) => {
              onMessageTextChange(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder={
              isReply
                ? "Paste their last message or a short back-and-forth..."
                : "Paste their profile prompt, bio, or photo caption..."
            }
            className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 resize-y"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-zinc-700">Tone</span>
          <div
            role="group"
            aria-label="Select reply tone"
            className="grid grid-cols-4 gap-1 p-1 bg-zinc-100 rounded-lg"
          >
            {TONE_OPTIONS.map((option) => {
              const active = tone === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToneChange(option)}
                  className={`py-2 px-2 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="context-input" className="block text-xs font-semibold text-zinc-700">
            Optional goal or note
          </label>
          <input
            id="context-input"
            type="text"
            value={context}
            onChange={(e) => onContextChange(e.target.value)}
            placeholder={
              isReply
                ? 'e.g., Suggest grabbing coffee this week'
                : 'e.g., Mention their dog without being cheesy'
            }
            className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          disabled={isLoading}
          onClick={() => runGenerate()}
          className="w-full py-3 px-5 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {isLoading
            ? 'Crafting suggestions...'
            : isReply
              ? 'Generate Replies'
              : 'Generate Openers'}
        </button>
      </section>

      <section aria-live="polite" className="lg:col-span-7 space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-900">
                Generating {tone.toLowerCase()} options...
              </span>
            </div>
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3 animate-pulse"
              >
                <div className="h-3 w-20 bg-zinc-200 rounded" />
                <div className="h-5 w-11/12 bg-zinc-200 rounded" />
                <div className="h-3 w-2/3 bg-zinc-100 rounded" />
              </div>
            ))}
          </div>
        ) : replies.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-sm font-semibold text-zinc-900">
                {isReply ? 'Suggested Replies' : 'Suggested Openers'}
              </h2>
              <div className="flex items-center gap-2 text-xs text-zinc-500 tabular-nums">
                <span>{tone}</span>
                <span aria-hidden="true">·</span>
                <span>{replies.length} options</span>
              </div>
            </div>

            <div className="space-y-3">
              {replies.map((item, idx) => {
                const isCopied = copiedIndex === idx;
                return (
                  <article
                    key={`${item.label}-${idx}`}
                    className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3 transition-colors duration-150 hover:border-zinc-300"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-zinc-500">
                        {item.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.text, idx)}
                        aria-label={`Copy ${item.label} suggestion`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                      >
                        {isCopied ? (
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

                    <p className="text-base font-medium leading-relaxed text-zinc-900 select-all">
                      {item.text}
                    </p>

                    <p className="text-xs text-zinc-500 leading-relaxed">
                      {item.reason}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-zinc-500">Adjust:</span>
                {REFINEMENT_OPTIONS.map((refinement) => (
                  <button
                    key={refinement}
                    type="button"
                    disabled={isLoading}
                    onClick={() => runGenerate(refinement)}
                    className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
                  >
                    {refinement}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => runGenerate()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Regenerate
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-zinc-200 rounded-xl p-8 sm:p-10 text-center space-y-4">
            <div className="max-w-md mx-auto space-y-2">
              <h2 className="text-base font-semibold text-zinc-900">
                Your suggestions appear here
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed">
                {isReply
                  ? 'Drop a screenshot or paste what they texted on the left, choose a tone, and generate three ready-to-send replies.'
                  : 'Add a profile screenshot or prompt on the left, pick a vibe, and get three natural opening lines.'}
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={handleLoadSample}
                className="px-4 py-2 rounded-lg border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-800 hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0"
              >
                Load Sample {isReply ? 'Conversation' : 'Profile Prompt'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
