import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import AdminDashboard from '@/components/AdminDashboard';
import AdminLoginForm from '@/components/AdminLoginForm';

async function AdminContent() {
  await connection();
  const cookieStore = await cookies();
  const isAuth = cookieStore.get('admin_session')?.value === 'authenticated';

  if (!isAuth) {
    return <AdminLoginForm />;
  }

const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { variants: { orderBy: { sizeMl: 'asc' } } },
    orderBy: { createdAt: 'desc' },
  });

  const orders = await prisma.order.findMany({
    include: {
      items: {
        include: {
          variant: { include: { product: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return <AdminDashboard initialProducts={products} initialOrders={orders} />;
}

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-zinc-50">
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center text-sm text-zinc-500">
            Cargando panel administrativo...
          </div>
        }
      >
        <AdminContent />
      </Suspense>
    </main>
  );
}