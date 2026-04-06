import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6">
      {/* Hero */}
      <section className="py-20 sm:py-32 text-center">
        <h1 className="text-4xl sm:text-6xl font-serif font-semibold text-brown-900 tracking-tight text-balance">
          Write your life abroad.
          <br />
          <span className="text-olive-600">Print it as a book.</span>
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-brown-500 max-w-2xl mx-auto text-balance">
          Dispatch lets you write personal letters home during your time abroad
          and turn them into a beautifully printed book your family will keep
          forever.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link href="/dispatches/new">
            <Button size="lg">Start Writing</Button>
          </Link>
          <Link href="/dispatches">
            <Button variant="outline" size="lg">
              View Dispatches
            </Button>
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="pb-20">
        <h2 className="text-2xl font-serif font-semibold text-brown-800 text-center mb-12">
          How it works
        </h2>
        <div className="grid sm:grid-cols-3 gap-8">
          {[
            {
              step: "1",
              title: "Write",
              description:
                "Write dispatches — personal letters home — from wherever you are in the world.",
            },
            {
              step: "2",
              title: "Collect",
              description:
                "Build your collection over weeks or months. Add photos from your adventures.",
            },
            {
              step: "3",
              title: "Print",
              description:
                "Choose your favorite dispatches and turn them into a real, printed book.",
            },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="w-12 h-12 rounded-full bg-olive-100 text-olive-700 font-serif font-semibold text-xl flex items-center justify-center mx-auto mb-4">
                {item.step}
              </div>
              <h3 className="text-lg font-serif font-semibold text-brown-800 mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-brown-500 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
