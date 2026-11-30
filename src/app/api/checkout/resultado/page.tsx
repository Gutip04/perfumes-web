'use client';

import { Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useCartStore } from '@/app//store/cartStore';

function ResultContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get('status');
  const ref = searchParams.get('ref');
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    if (status === 'success') {
      clearCart();
    }
  }, [status, clearCart]);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      {status === 'success' && (
        <>
          <CheckCircle2 className="h-16 w-16 text-emerald-600" />
          <h1 className="mt-4 text-2xl font-extrabold text-zinc-900">¡Pago Aprobado!</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Tu orden <strong className="text-zinc-900">{ref}</strong> ha sido confirmada. Pronto alistaremos tus fragancias para el envío.
          </p>
        </>
      )}

      {status === 'pending' && (
        <>
          <Clock className="h-16 w-16 text-amber-500" />
          <h1 className="mt-4 text-2xl font-extrabold text-zinc-900">Pago en Proceso</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Tu pago para la orden <strong className="text-zinc-900">{ref}</strong> está pendiente de confirmación.
          </p>
        </>
      )}

      {status === 'failure' && (
        <>
          <XCircle className="h-16 w-16 text-red-600" />
          <h1 className="mt-4 text-2xl font-extrabold text-zinc-900">El pago no pudo completarse</h1>
          <p className="mt-2 text-sm text-zinc-600">
            No se realizó ningún cobro. Puedes intentarlo nuevamente desde tu carrito.
          </p>
        </>
      )}

      <Link
        href="/"
        className="mt-8 rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
      >
        Volver a la tienda
      </Link>
    </main>
  );
}

export default function CheckoutResultPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center text-sm text-zinc-500">Cargando resultado...</div>}>
      <ResultContent />
    </Suspense>
  );
}