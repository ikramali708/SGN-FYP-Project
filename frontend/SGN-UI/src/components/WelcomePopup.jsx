import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';

const FEATURES = [
  'Browse & Buy Plants',
  'Add to Cart & Place Orders',
  'Detect Plant Diseases using AI',
  'Explore Multiple Nurseries',
  'Track Your Orders Easily',
];

export default function WelcomePopup() {
  const [open, setOpen] = useState(true);
  const [entered, setEntered] = useState(false);

  const dismiss = useCallback(() => {
    setEntered(false);
    window.setTimeout(() => {
      setOpen(false);
    }, 220);
  }, []);

  useEffect(() => {
    if (!open) {
      document.body.classList.remove('overflow-hidden');
      return;
    }
    const frame = requestAnimationFrame(() => setEntered(true));
    document.body.classList.add('overflow-hidden');
    return () => {
      cancelAnimationFrame(frame);
      document.body.classList.remove('overflow-hidden');
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    function onKey(ev) {
      if (ev.key === 'Escape') dismiss();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, dismiss]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-popup-title"
      aria-describedby="welcome-popup-desc"
    >
      <div
        className={`absolute inset-0 bg-slate-900/50 transition-opacity duration-200 ease-out ${
          entered ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden
      />
      <div
        className={`relative w-full max-w-lg transform rounded-2xl border border-brand-border bg-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.25)] transition-all duration-200 ease-out ${
          entered ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-brand-surface hover:text-[#1B5E20]"
          aria-label="Close welcome message"
        >
          <X className="h-5 w-5" strokeWidth={2} aria-hidden />
        </button>

        <div className="max-h-[85vh] overflow-y-auto px-5 pb-6 pt-10 sm:px-8 sm:pb-8 sm:pt-12">
          <h2
            id="welcome-popup-title"
            className="pr-10 text-xl font-bold leading-snug text-[#1B5E20] sm:text-2xl"
          >
            🌿 Welcome to Smart Green Nursery
          </h2>
          <p
            id="welcome-popup-desc"
            className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base"
          >
            Buy plants, manage orders, and detect plant diseases using AI — all in one
            platform.
          </p>

          <ul className="mt-6 list-outside list-disc space-y-2 pl-5 text-sm text-slate-800 marker:text-[#1B5E20] sm:text-[15px]">
            {FEATURES.map((text) => (
              <li key={text} className="pl-1 leading-relaxed">
                {text}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={dismiss}
            className="mt-6 w-full rounded-shop bg-[#1B5E20] py-3 text-sm font-semibold text-white shadow-shop transition-colors duration-200 hover:bg-[#14532d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E20] focus-visible:ring-offset-2"
          >
            Start Exploring
          </button>
        </div>
      </div>
    </div>
  );
}
