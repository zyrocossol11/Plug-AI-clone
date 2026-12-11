import { useEffect, useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import type { InstallPlatform } from '../utils/plugLogic';
import type { UIStrings } from '../utils/i18n';

interface InstallBannerProps {
  isInstallable: boolean;
  isInstalled: boolean;
  strings: UIStrings['pwa'];
  onInstall: () => Promise<boolean>;
}

export function InstallBanner({
  isInstallable,
  isInstalled,
  strings,
  onInstall,
}: InstallBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || !isInstallable || dismissed) {
    return null;
  }

  return (
    <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-zinc-900">{strings.bannerTitle}</p>
        <p className="text-xs text-zinc-500">{strings.bannerBody}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            void onInstall();
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          {strings.install}
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={strings.dismiss}
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface InstallFooterButtonProps {
  isInstallable: boolean;
  isInstalled: boolean;
  platform: InstallPlatform;
  strings: UIStrings['pwa'];
  onInstall: () => Promise<boolean>;
}

export function InstallFooterButton({
  isInstallable,
  isInstalled,
  platform,
  strings,
  onInstall,
}: InstallFooterButtonProps) {
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await onInstall();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const steps = platform === 'ios' ? strings.iosSteps : strings.androidSteps;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          void handleClick();
        }}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-900 underline underline-offset-4 decoration-zinc-300 hover:decoration-zinc-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        {strings.installApp}
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 space-y-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 id="install-guide-title" className="text-base font-semibold text-zinc-900">
                  {strings.guideTitle}
                </h2>
                <p className="text-xs text-zinc-500">{strings.guideBody}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={strings.closeGuide}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              <ol className="space-y-2.5 text-sm text-zinc-700 list-decimal list-inside leading-relaxed">
                {steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              {platform !== 'ios' && (
                <p className="text-xs text-zinc-500 leading-relaxed">{strings.lanNote}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 px-4 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors"
            >
              {strings.done}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineBanner({
  isOnline,
  message,
}: {
  isOnline: boolean;
  message: string;
}) {
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 start-4 end-4 sm:end-auto z-40 inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900 shadow-sm"
    >
      <WifiOff className="w-4 h-4 shrink-0 text-amber-700" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
