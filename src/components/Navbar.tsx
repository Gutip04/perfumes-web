'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Sparkles } from 'lucide-react';
import { useCartStore } from '../app/store/cartStore';

export default function Navbar() {
  const { openCart, totalItems } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const count = mounted ? totalItems() : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-zinc-950">
          <Sparkles className="h-5 w-5 text-amber-600" />
          <span>ESSENZA CO</span>
        </Link>

        <button
          onClick={openCart}
          className="relative flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
        >
          <ShoppingBag className="h-4 w-4 text-amber-600" />
          <span>Carrito</span>
          {count > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white">
              {count}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}