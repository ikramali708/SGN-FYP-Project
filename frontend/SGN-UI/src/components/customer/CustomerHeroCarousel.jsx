import { useCallback, useEffect, useState } from 'react';


import Slide1 from '../../assets/images/Slide1.png'
import Slide3 from '../../assets/images/Slide3.png'
import Slide2 from '../../assets/images/Slide2.png'
import Slide5 from '../../assets/images/Slide5.png'



const SLIDES = [Slide1,Slide2,Slide3,Slide5];

export default function CustomerHeroCarousel() {
  const maxStart = Math.max(0, SLIDES.length - 2);
  const [pairStart, setPairStart] = useState(0);

  const goPrev = useCallback(() => {
    setPairStart((s) => (s <= 0 ? maxStart : s - 1));
  }, [maxStart]);

  const goNext = useCallback(() => {
    setPairStart((s) => (s >= maxStart ? 0 : s + 1));
  }, [maxStart]);

  useEffect(() => {
    const t = window.setInterval(goNext, 5500);
    return () => window.clearInterval(t);
  }, [goNext]);

  const left = SLIDES[pairStart];
  const right = SLIDES[pairStart + 1];

  return (
    <section className="relative overflow-hidden bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div
          key={pairStart}
          className="grid gap-3 transition-all duration-500 ease-out sm:grid-cols-2"
          style={{ opacity: 1 }}
        >
          {[left, right].map((src, i) => (
            <div
              key={`${pairStart}-${i}`}
              className="relative h-[260px] w-full overflow-hidden rounded-shop bg-white shadow-shop ring-1 ring-slate-200/80 sm:h-[300px] md:h-[360px] lg:h-[400px]"
            >
              <img
                src={src}
                alt=""
                className="h-full w-full object-cover transition-all duration-500 ease-out"
              />
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={goPrev}
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-300 ease-out hover:bg-slate-50"
            aria-label="Previous slide"
          >
            ‹
          </button>
          <div className="flex gap-1.5">
            {Array.from({ length: maxStart + 1 }).map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide pair ${i + 1}`}
                onClick={() => setPairStart(i)}
                className={[
                  'h-2 rounded-full transition-all duration-300 ease-out',
                  i === pairStart ? 'w-8 bg-brand-light' : 'w-2 bg-slate-300',
                ].join(' ')}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={goNext}
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-300 ease-out hover:bg-slate-50"
            aria-label="Next slide"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
