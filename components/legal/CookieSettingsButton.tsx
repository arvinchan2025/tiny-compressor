'use client';

interface GoogleFundingChoices {
  showRevocationMessage?: () => void;
  callbackQueue?: {
    push: (callback: () => void) => void;
  };
}

declare global {
  interface Window {
    googlefc?: GoogleFundingChoices;
  }
}

interface CookieSettingsButtonProps {
  label: string;
  fallbackHref: string;
  className?: string;
}

export default function CookieSettingsButton({
  label,
  fallbackHref,
  className = '',
}: CookieSettingsButtonProps) {
  const handleClick = () => {
    const googlefc = window.googlefc;

    if (googlefc?.showRevocationMessage) {
      try {
        if (googlefc.callbackQueue) {
          googlefc.callbackQueue.push(googlefc.showRevocationMessage);
        } else {
          googlefc.showRevocationMessage();
        }
        return;
      } catch {
        // Fall through to the privacy page when the consent UI is unavailable.
      }
    }

    window.location.assign(fallbackHref);
  };

  return (
    <button type="button" onClick={handleClick} className={className}>
      {label}
    </button>
  );
}
