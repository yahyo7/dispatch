"use client";

import { ReactNode, useEffect } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
};

export function Modal({ open, onClose, title, children }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div
        className="bg-cream-50 rounded-lg shadow-xl max-w-md w-full p-6 border border-brown-200"
        onClick={(e) => e.stopPropagation()}
      >
        {title && <h2 className="font-serif text-xl text-brown-900 mb-3">{title}</h2>}
        {children}
      </div>
    </div>
  );
}
