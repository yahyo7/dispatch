import Link from "next/link";
import Image from "next/image";

const MARQUEE_ITEMS = [
  "№001 — First Week in Seoul",
  "№002 — The Subway System Changed My Life",
  "№003 — Learning to Order Coffee in Korean",
  "№004 — Missing Sunday Dinners",
  "№005 — Cherry Blossoms at Yeouido",
  "№006 — Six Months In",
  "№007 — Korean Winters Are No Joke",
  "№008 — One Year Later",
];

export default function Home() {
  return (
    <div className="overflow-x-hidden paper-texture">
      {/* ================================================================= */}
      {/* HERO — full viewport, editorial magazine layout                   */}
      {/* ================================================================= */}
      <section className="relative h-[calc(100vh-4rem)] min-h-[640px] flex flex-col overflow-hidden">
        {/* Top meta strip */}
        <div className="max-w-[1400px] w-full mx-auto px-6 sm:px-10 pt-5 sm:pt-6 shrink-0">
          <div
            className="flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-brown-500 opacity-0 animate-fade-in"
            style={{ animationDelay: "200ms" }}
          >
            <span>Volume I</span>
            <span className="hidden sm:inline">Est. 2026 · Seoul ⇄ Everywhere</span>
            <span>
              Issue № 01<span className="inline-block w-2 animate-blink ml-0.5">_</span>
            </span>
          </div>
          {/* animated hairline rule */}
          <div
            className="hairline mt-4 origin-left animate-draw-line"
            style={{ animationDelay: "400ms" }}
          />
        </div>

        {/* Main hero body */}
        <div className="flex-1 min-h-0 flex items-center">
          <div className="max-w-[1400px] w-full mx-auto px-6 sm:px-10 py-4 sm:py-6 grid lg:grid-cols-12 gap-8 items-center">
            {/* LEFT — massive editorial serif */}
            <div className="lg:col-span-8 relative">
              {/* Drop-cap editorial label */}
              <div
                className="flex items-center gap-3 mb-4 sm:mb-5 opacity-0 animate-fade-in"
                style={{ animationDelay: "900ms" }}
              >
                <div className="w-10 h-px bg-brown-400" />
                <span className="text-[11px] uppercase tracking-[0.3em] text-brown-500">
                  An analog ritual for digital expats
                </span>
              </div>

              {/* The wordmark headline — clip-path reveal per line */}
              <h1 className="font-display text-[clamp(2.75rem,7.5vw,6.5rem)] leading-[0.9] tracking-[-0.02em] text-brown-900">
                <span className="reveal-mask">
                  <span
                    className="block will-reveal animate-reveal-up"
                    style={{ animationDelay: "500ms" }}
                  >
                    Letters
                  </span>
                </span>
                <span className="reveal-mask">
                  <span
                    className="block will-reveal animate-reveal-up"
                    style={{ animationDelay: "650ms" }}
                  >
                    home,
                  </span>
                </span>
                <span className="reveal-mask">
                  <span
                    className="block will-reveal animate-reveal-up italic text-olive-700"
                    style={{ animationDelay: "800ms" }}
                  >
                    made into books.
                  </span>
                </span>
              </h1>

              {/* Supporting body copy */}
              <div
                className="mt-6 sm:mt-8 grid sm:grid-cols-[1fr_auto] gap-6 items-end max-w-3xl opacity-0 animate-fade-in"
                style={{ animationDelay: "1200ms" }}
              >
                <p className="font-serif text-base sm:text-lg text-brown-700 leading-relaxed max-w-md">
                  A quiet place to write personal letters home from wherever
                  you are in the world — and turn them into a beautifully
                  printed book your family will keep forever.
                </p>

                {/* Minimal arrow CTA */}
                <Link
                  href="/dispatches/new"
                  className="group inline-flex items-center gap-3 font-display text-lg italic text-brown-900 hover:text-olive-700 transition-colors"
                >
                  <span>Begin writing</span>
                  <span className="w-8 h-px bg-current transition-all group-hover:w-14" />
                  <span className="text-xl">→</span>
                </Link>
              </div>

              {/* Secondary link */}
              <div
                className="mt-4 opacity-0 animate-fade-in"
                style={{ animationDelay: "1400ms" }}
              >
                <Link
                  href="/dispatches"
                  className="text-xs uppercase tracking-[0.25em] text-brown-500 hover:text-brown-800 transition-colors border-b border-brown-300 hover:border-brown-800 pb-0.5"
                >
                  or read the eight example dispatches →
                </Link>
              </div>
            </div>

            {/* RIGHT — a single envelope+stamp composition */}
            <div className="lg:col-span-4 relative h-[340px] xl:h-[400px] hidden lg:block">
              {/* Paper envelope */}
              <div
                className="absolute inset-0 bg-cream-50 border border-brown-300 shadow-[0_30px_60px_-15px_rgba(58,42,13,0.15)] opacity-0 animate-fade-in"
                style={{ animationDelay: "700ms" }}
              >
                {/* Envelope diagonal fold lines */}
                <div className="absolute inset-0 pointer-events-none">
                  <svg
                    className="w-full h-full"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                  >
                    <line
                      x1="0"
                      y1="0"
                      x2="50"
                      y2="45"
                      stroke="#C9A87C"
                      strokeWidth="0.15"
                    />
                    <line
                      x1="100"
                      y1="0"
                      x2="50"
                      y2="45"
                      stroke="#C9A87C"
                      strokeWidth="0.15"
                    />
                  </svg>
                </div>

                {/* Par Avion striped border */}
                <div
                  className="absolute inset-x-0 top-0 h-3"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(45deg, #9A2B2B 0 8px, transparent 8px 16px, #1E3A5F 16px 24px, transparent 24px 32px)",
                  }}
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-3"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(45deg, #9A2B2B 0 8px, transparent 8px 16px, #1E3A5F 16px 24px, transparent 24px 32px)",
                  }}
                />

                {/* Address block */}
                <div
                  className="absolute bottom-10 left-10 right-10 opacity-0 animate-fade-in"
                  style={{ animationDelay: "1600ms" }}
                >
                  <div className="text-[10px] uppercase tracking-[0.3em] text-brown-500 mb-2">
                    To —
                  </div>
                  <div className="font-display text-2xl text-brown-900 leading-tight">
                    Everyone back
                    <br />
                    home
                  </div>
                  <div className="mt-4 h-px w-full bg-brown-300" />
                  <div className="mt-2 text-[10px] uppercase tracking-[0.25em] text-brown-500">
                    Planet Earth · Printed by Sweetbook
                  </div>
                </div>

                {/* Inner preview photo peeking out */}
                <div
                  className="absolute top-10 left-10 w-32 h-40 bg-cream-50 p-2 pb-6 shadow-md border border-brown-200 rotate-[-4deg] opacity-0 animate-fade-in"
                  style={{ animationDelay: "1100ms" }}
                >
                  <div className="relative w-full h-full overflow-hidden">
                    <Image
                      src="/seed-images/cherry-blossoms.jpg"
                      alt="Cherry blossoms"
                      fill
                      className="object-cover grayscale-[20%]"
                      sizes="128px"
                    />
                  </div>
                </div>
              </div>

              {/* POSTED stamp — rotates in */}
              <div
                className="absolute -top-4 -right-2 w-28 h-28 rounded-full border-[2.5px] border-brown-700 flex items-center justify-center text-center opacity-0 animate-stamp-in"
                style={{
                  animationDelay: "1500ms",
                  transform: "rotate(-12deg)",
                  boxShadow: "inset 0 0 0 4px rgba(74, 54, 16, 0.08)",
                }}
              >
                <div>
                  <div className="font-display text-xs uppercase tracking-[0.15em] text-brown-700 leading-tight">
                    Posted
                  </div>
                  <div className="font-display text-xl italic text-brown-800 my-0.5">
                    Seoul
                  </div>
                  <div className="font-display text-[9px] uppercase tracking-[0.15em] text-brown-700">
                    ✦ 2026 ✦
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Marquee at bottom of hero */}
        <div
          className="border-t border-brown-300 opacity-0 animate-fade-in shrink-0"
          style={{ animationDelay: "1800ms" }}
        >
          <div className="overflow-hidden py-3 group">
            <div className="flex whitespace-nowrap animate-marquee group-hover:[animation-play-state:paused]">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
                <span
                  key={i}
                  className="font-display text-xl sm:text-2xl italic text-brown-800 px-8 inline-flex items-center gap-8"
                >
                  {item}
                  <span className="text-olive-600">✦</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* MANIFESTO — single editorial statement                             */}
      {/* ================================================================= */}
      <section className="border-t border-brown-300">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 py-28 sm:py-36 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-2">
            <div className="sticky top-24">
              <div className="text-[11px] uppercase tracking-[0.3em] text-brown-500">
                ¶ 01
              </div>
              <div className="mt-2 text-[11px] uppercase tracking-[0.25em] text-olive-700">
                Manifesto
              </div>
            </div>
          </div>
          <div className="lg:col-span-10">
            <p className="font-display text-3xl sm:text-5xl lg:text-6xl leading-[1.15] text-brown-900 max-w-5xl">
              Most apps treat books as a <em className="italic text-olive-700">product</em>.
              <br />
              Dispatch treats them as a <em className="italic text-olive-700">ritual</em>.
            </p>
            <p className="mt-12 max-w-2xl text-brown-600 leading-relaxed text-lg">
              People already write long captions on Instagram and long messages
              in family group chats. That writing is good, real, emotional —
              and it disappears the moment the platform forgets it. Dispatch
              captures it on paper, where it cannot be deleted.
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* PROCESS — three steps, typographic                                 */}
      {/* ================================================================= */}
      <section className="border-t border-brown-300 bg-cream-100">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 py-28">
          <div className="grid lg:grid-cols-12 gap-10 mb-16">
            <div className="lg:col-span-2">
              <div className="text-[11px] uppercase tracking-[0.3em] text-brown-500">
                ¶ 02
              </div>
              <div className="mt-2 text-[11px] uppercase tracking-[0.25em] text-olive-700">
                Process
              </div>
            </div>
            <div className="lg:col-span-10">
              <h2 className="font-display text-4xl sm:text-6xl text-brown-900 leading-[1.1]">
                Three steps,{" "}
                <em className="italic text-olive-700">taken slowly</em>.
              </h2>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-0 border-t border-brown-300">
            {[
              {
                num: "01",
                title: "Write",
                body: "Compose dispatches the way you would write a letter — title, location, the moment as you remember it.",
              },
              {
                num: "02",
                title: "Collect",
                body: "Add photos, build your archive over weeks or months. Edit anytime. No deadlines, no pressure.",
              },
              {
                num: "03",
                title: "Print",
                body: "Pick your favourites, choose a format, and Sweetbook turns them into a real, printed book.",
              },
            ].map((step, idx) => (
              <div
                key={step.num}
                className={`relative py-12 px-0 md:px-8 ${
                  idx > 0 ? "md:border-l border-brown-300" : ""
                }`}
              >
                <div className="flex items-start justify-between mb-8">
                  <span className="font-display text-7xl text-brown-900 leading-none">
                    {step.num}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-brown-500 mt-2">
                    Step
                  </span>
                </div>
                <h3 className="font-display text-3xl italic text-olive-700 mb-4">
                  {step.title}
                </h3>
                <p className="text-brown-600 leading-relaxed max-w-xs">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* FINAL CALL                                                         */}
      {/* ================================================================= */}
      <section className="border-t border-brown-300">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 py-28 sm:py-40 text-center">
          <div className="text-[11px] uppercase tracking-[0.3em] text-brown-500 mb-8">
            ¶ 03 · Finis
          </div>
          <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl text-brown-900 leading-[1.05] max-w-4xl mx-auto">
            The hardest part is{" "}
            <em className="italic text-olive-700">the first sentence</em>.
          </h2>
          <p className="mt-10 text-brown-600 max-w-md mx-auto text-lg">
            We will be here when you are ready.
          </p>
          <div className="mt-14">
            <Link
              href="/dispatches/new"
              className="group inline-flex items-center gap-5 font-display text-2xl sm:text-3xl italic text-brown-900 hover:text-olive-700 transition-colors"
            >
              <span>Begin your first dispatch</span>
              <span className="w-14 h-px bg-current transition-all group-hover:w-24" />
              <span className="text-3xl">→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
