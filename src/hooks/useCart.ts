import { useCallback, useEffect, useState } from "react";

export type CartLine = { slug: string; title: string; price: number; accent: string; quantity: number };

const KEY = "kolors-store-cart";
const listeners = new Set<(lines: CartLine[]) => void>();

function read(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartLine[]) : [];
  } catch {
    return [];
  }
}

function write(lines: CartLine[]) {
  window.localStorage.setItem(KEY, JSON.stringify(lines));
  listeners.forEach((l) => l(lines));
}

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);

  useEffect(() => {
    setLines(read());
    const listener = (next: CartLine[]) => setLines(next);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const add = useCallback((line: Omit<CartLine, "quantity">, quantity = 1) => {
    const current = read();
    const existing = current.find((l) => l.slug === line.slug);
    write(
      existing
        ? current.map((l) => (l.slug === line.slug ? { ...l, quantity: l.quantity + quantity } : l))
        : [...current, { ...line, quantity }],
    );
  }, []);

  const setQuantity = useCallback((slug: string, quantity: number) => {
    const current = read();
    write(quantity <= 0 ? current.filter((l) => l.slug !== slug) : current.map((l) => (l.slug === slug ? { ...l, quantity } : l)));
  }, []);

  const remove = useCallback((slug: string) => setQuantity(slug, 0), [setQuantity]);
  const clear = useCallback(() => write([]), []);

  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const count = lines.reduce((s, l) => s + l.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 59;

  return { lines, add, setQuantity, remove, clear, subtotal, shipping, total: subtotal + shipping, count };
}
