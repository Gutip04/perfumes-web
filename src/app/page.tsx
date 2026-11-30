import { Suspense } from 'react';
import { connection } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import ProductCatalog from '@/components/ProductCatalog';

// 1. Subcomponente que consulta los datos dinámicos en tiempo real
async function ProductGrid() {
  await connection();

  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      variants: {
        orderBy: { sizeMl: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return <ProductCatalog products={products}/>
}

// 2. Esqueleto visual mientras carga la base de datos
function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-96 animate-pulse rounded-2xl bg-zinc-200" />
      ))}
    </div>
  );
}

// 3. Página principal (renderizado instantáneo)
export default function HomePage() {
  return (
    <main className="min-h-screen bg-zinc-50">
      {/* Hero Banner (Carga al instante sin esperar a la BD) */}
      <section className="bg-zinc-950 px-6 py-16 text-center text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
          Alta Perfumería & Decants Originales
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
          Encuentra tu firma olfativa
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm text-zinc-400 sm:text-base">
          Fragancias 100% originales en presentación sellada, tester y decants de 10ml con envíos asegurados a toda Colombia.
        </p>
      </section>

      {/* Catálogo envuelto en Suspense */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <Suspense fallback={<CatalogSkeleton />}>
          <ProductGrid />
        </Suspense>
      </section>
    </main>
  );
}