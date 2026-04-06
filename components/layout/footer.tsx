export function Footer() {
  return (
    <footer className="border-t border-brown-100 py-8 mt-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <p className="font-serif text-lg text-brown-700 mb-1">Dispatch</p>
        <p className="text-sm text-brown-400">
          Your stories deserve more than a screen.
        </p>
        <p className="text-xs text-brown-300 mt-4">
          Powered by{" "}
          <a
            href="https://api.sweetbook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-brown-500 transition-colors"
          >
            Sweetbook Book Print API
          </a>
        </p>
      </div>
    </footer>
  );
}
