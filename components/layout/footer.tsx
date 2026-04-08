export function Footer() {
  return (
    <footer className="border-t border-brown-200 bg-cream-100 mt-auto">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="font-serif text-2xl text-brown-900 mb-1">Dispatch</div>
            <p className="text-sm text-brown-600 italic">
              Your stories deserve more than a screen.
            </p>
          </div>
          <div className="flex flex-col sm:items-end gap-1">
            <div className="text-xs uppercase tracking-widest text-olive-700">
              Powered by
            </div>
            <a
              href="https://api.sweetbook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-serif text-brown-800 hover:text-olive-700 transition-colors"
            >
              Sweetbook Book Print API →
            </a>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-brown-200 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-brown-500">
          <div>© {new Date().getFullYear()} Dispatch. A demo project.</div>
          <div className="font-serif italic">Written with care, printed with patience.</div>
        </div>
      </div>
    </footer>
  );
}
