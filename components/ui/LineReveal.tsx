import type { ReactNode } from "react";

interface LineRevealProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}

/**
 * Menampilkan teks per baris dengan mask reveal (overflow-hidden + translateY)
 * menggunakan kurva cubic-bezier(0.22, 1, 0.36, 1) berdurasi 750 ms.
 */
export function LineReveal({ children, delayMs = 0, className = "" }: LineRevealProps) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <span className="reveal-line" style={{ animationDelay: `${delayMs}ms` }}>
        {children}
      </span>
    </span>
  );
}
