import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ImagePlus,
  MinusCircle,
  RefreshCw,
  X,
} from 'lucide-react';
import { compressImageToDataUrl } from '../utils/imageCompress';
import {
  parseDataUrlImage,
  readJsonResponse,
  validateRateInput,
} from '../utils/plugLogic';
import type { PhotoRatingResult, RaterMode } from '../utils/plugLogic';
import type { SupportedLanguage, UIStrings } from '../utils/i18n';

interface RaterWorkspaceProps {
  language: SupportedLanguage;
  strings: UIStrings['rater'];
  mode: RaterMode;
  note: string;
  imagePreview: string | null;
  result: PhotoRatingResult | null;
  onModeChange: (mode: RaterMode) => void;
  onNoteChange: (note: string) => void;
  onImageChange: (preview: string | null) => void;
  onResult: (result: PhotoRatingResult | null) => void;
}

function getScoreBarColor(score: number): string {
  if (score >= 7.0) return 'bg-zinc-900';
  if (score >= 5.5) return 'bg-zinc-700';
  if (score >= 4.0) return 'bg-zinc-500';
  return 'bg-zinc-400';
}

export function RaterWorkspace({
  language,
  strings,
  mode,
  note,
  imagePreview,
  result,
  onModeChange,
  onNoteChange,
  onImageChange,
  onResult,
}: RaterWorkspaceProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const readImageFile = (file: File) => {
    void compressImageToDataUrl(file)
      .then((dataUrl) => {
        setErrorMsg(null);
        onResult(null);
        onImageChange(dataUrl);
      })
      .catch((err: unknown) => {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Could not read that image file. Try another photo.',
        );
      });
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

  const runRate = async () => {
    const parsedImg = imagePreview ? parseDataUrlImage(imagePreview) : null;
    const validation = validateRateInput({
      imageBase64: parsedImg?.base64,
      context: note,
    });
    if (!validation.valid) {
      setErrorMsg(parsedImg?.base64 ? validation.error ?? strings.genericError : strings.noImageError);
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/rate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          language,
          context: note,
          imageBase64: parsedImg?.base64,
          imageMimeType: parsedImg?.mimeType,
        }),
      });

      const data = await readJsonResponse<{
        rating?: PhotoRatingResult;
        error?: string;
      }>(response);

      if (!response.ok || !data.rating) {
        throw new Error(data.error || strings.genericError);
      }

      onResult(data.rating);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : strings.genericError);
    } finally {
      setIsLoading(false);
    }
  };

  const categoryRows: Array<{
    key: keyof PhotoRatingResult['categories'];
    label: string;
    hidden?: boolean;
  }> = [
    { key: 'harmony', label: strings.categories.harmony },
    { key: 'features', label: strings.categories.features },
    { key: 'skinAndHair', label: strings.categories.skinAndHair },
    { key: 'appeal', label: strings.categories.appeal },
    {
      key: 'body',
      label: strings.categories.body,
      hidden: Boolean(result && !result.bodyVisible),
    },
  ];

  const potentialDelta =
    result && result.status === 'rated'
      ? Math.max(0, Math.round((result.potentialScore - result.overallScore) * 10) / 10)
      : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <section className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 [text-wrap:balance]">
            {strings.heading}
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed">{strings.subheading}</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700">{strings.photoLabel}</span>
            {imagePreview && (
              <button
                type="button"
                onClick={() => {
                  onImageChange(null);
                  onResult(null);
                  setErrorMsg(null);
                }}
                aria-label={strings.removeAria}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                {strings.remove}
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="sr-only"
            id="rater-photo-upload"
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
                alt={strings.photoAlt}
                referrerPolicy="no-referrer"
                className="max-h-72 w-auto rounded object-contain"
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
              className={`w-full rounded-lg border border-dashed px-4 py-9 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isDragging
                  ? 'border-zinc-900 bg-zinc-100'
                  : 'border-zinc-300 bg-zinc-50/70 hover:border-zinc-400 hover:bg-zinc-50'
              }`}
            >
              <ImagePlus
                className="w-6 h-6 mx-auto mb-2.5 text-zinc-500"
                aria-hidden="true"
              />
              <span className="block text-sm font-medium text-zinc-800">
                {strings.uploadTitle}
              </span>
              <span className="block text-xs text-zinc-500 mt-1">
                {strings.uploadHint}
              </span>
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-zinc-700">
            {strings.modeLabel}
          </span>
          <div
            role="group"
            aria-label={strings.modeGroupAria}
            className="grid grid-cols-2 gap-1 p-1 bg-zinc-100 rounded-lg"
          >
            {(['overall', 'dating'] as RaterMode[]).map((option) => {
              const active = mode === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onModeChange(option)}
                  className={`py-2 px-3 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {option === 'overall' ? strings.modeOverall : strings.modeDating}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="rater-note-input" className="block text-xs font-semibold text-zinc-700">
            {strings.noteLabel}
          </label>
          <input
            id="rater-note-input"
            type="text"
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder={strings.notePlaceholder}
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
          onClick={() => {
            void runRate();
          }}
          className="w-full py-3 px-5 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {isLoading ? strings.ratingBtn : strings.rateBtn}
        </button>

        <p className="text-[11px] text-zinc-500 text-center leading-relaxed">
          {strings.scaleNote}
        </p>
      </section>

      <section aria-live="polite" className="lg:col-span-7 space-y-4">
        {isLoading ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5 animate-pulse">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-600">
                {strings.analyzingStatus}
              </span>
            </div>
            <div className="h-14 w-36 bg-zinc-200 rounded-lg" />
            <div className="space-y-2">
              <div className="h-3.5 w-full bg-zinc-200 rounded" />
              <div className="h-3.5 w-4/5 bg-zinc-100 rounded" />
            </div>
            <div className="space-y-3 pt-2">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="h-3 w-28 bg-zinc-200 rounded" />
                  <div className="h-2 w-full bg-zinc-100 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ) : result && result.status !== 'rated' ? (
          <div className="bg-white border border-amber-200 rounded-xl p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2 text-amber-800">
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h2 className="text-base font-semibold">{strings.refusalTitle}</h2>
            </div>
            <p className="text-sm text-zinc-700 leading-relaxed">
              {result.refusalReason || strings.genericError}
            </p>
          </div>
        ) : result ? (
          <div className="space-y-4">
            <article className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-5">
                <div className="space-y-1">
                  <span className="text-xs font-medium text-zinc-500">
                    {strings.overallLabel}
                  </span>
                  <div className="flex items-baseline gap-1.5 tabular-nums">
                    <span className="text-5xl font-bold tracking-tight text-zinc-900">
                      {result.overallScore.toFixed(1)}
                    </span>
                    <span className="text-base font-medium text-zinc-400">
                      {strings.outOfTen}
                    </span>
                  </div>
                  {result.tierLabel && (
                    <p className="text-xs font-semibold text-zinc-700">{result.tierLabel}</p>
                  )}
                </div>

                <div className="flex flex-col sm:items-end gap-2">
                  <div className="text-start sm:text-end">
                    <span className="block text-[11px] font-medium text-zinc-500">
                      {strings.potentialLabel}
                    </span>
                    <div className="inline-flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-xl font-bold text-zinc-900">
                        {result.potentialScore.toFixed(1)}
                      </span>
                      {potentialDelta > 0 && (
                        <span className="text-xs font-medium text-emerald-700">
                          +{potentialDelta.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                  {result.verdict && (
                    <div className="text-start sm:text-end">
                      <span className="block text-[11px] font-medium text-zinc-500">
                        {strings.verdictLabel}
                      </span>
                      <span className="text-xs font-semibold text-zinc-900">
                        {result.verdict}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {result.firstImpression && (
                <p className="text-sm sm:text-base text-zinc-800 leading-relaxed font-medium">
                  {result.firstImpression}
                </p>
              )}

              <div className="space-y-3 pt-1">
                <h2 className="text-xs font-semibold text-zinc-500">
                  {strings.categoriesTitle}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  {categoryRows.map(({ key, label, hidden }) => {
                    const value = result.categories[key];
                    const widthPct = `${Math.max(4, Math.min(100, value * 10))}%`;
                    const spanFull = key === 'body';
                    return (
                      <div key={key} className={`space-y-1.5 ${spanFull ? 'sm:col-span-2' : ''}`}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-zinc-700">{label}</span>
                          {hidden ? (
                            <span className="text-[11px] font-medium text-zinc-400">
                              {strings.bodyNotVisible}
                            </span>
                          ) : (
                            <span className="font-semibold text-zinc-900 tabular-nums">
                              {value.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                          {!hidden && (
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${getScoreBarColor(value)}`}
                              style={{ width: widthPct }}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </article>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.strengths.length > 0 && (
                <article className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <h3 className="text-xs font-semibold text-zinc-900">
                      {strings.strengthsTitle}
                    </h3>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-zinc-700 leading-relaxed">
                    {result.strengths.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )}

              {result.drawbacks.length > 0 && (
                <article className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <MinusCircle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                    <h3 className="text-xs font-semibold text-zinc-900">
                      {strings.drawbacksTitle}
                    </h3>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-zinc-700 leading-relaxed">
                    {result.drawbacks.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 rounded-full bg-amber-500 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )}
            </div>

            {result.upgrades.length > 0 && (
              <article className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ArrowUpRight className="w-4 h-4 text-zinc-900 shrink-0" aria-hidden="true" />
                    <h3 className="text-xs font-semibold text-zinc-900">
                      {strings.upgradesTitle}
                    </h3>
                  </div>
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      void runRate();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    {strings.rateAgainBtn}
                  </button>
                </div>
                <ol className="space-y-2 text-xs sm:text-sm text-zinc-800 leading-relaxed list-decimal list-inside">
                  {result.upgrades.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              </article>
            )}
          </div>
        ) : (
          <div className="bg-white border border-zinc-200 rounded-xl p-8 sm:p-10 text-center space-y-3">
            <div className="max-w-md mx-auto space-y-2">
              <h2 className="text-base font-semibold text-zinc-900">
                {strings.emptyTitle}
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed">
                {strings.emptyBody}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
