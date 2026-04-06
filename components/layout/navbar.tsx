"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dispatches", label: "Dispatches" },
  { href: "/book", label: "Create Book" },
  { href: "/orders", label: "Orders" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="border-b border-brown-100 bg-cream-50/80 backdrop-blur-sm sticky top-0 z-50">
      <nav className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="font-serif text-xl font-semibold text-brown-800 tracking-tight hover:text-brown-600 transition-colors"
        >
          Dispatch
        </Link>

        <div className="flex items-center gap-1">
          {links.map((link) => {
            const isActive =
              pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-olive-100 text-olive-700"
                    : "text-brown-500 hover:text-brown-800 hover:bg-brown-50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
