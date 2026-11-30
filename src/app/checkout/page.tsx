'use client';

import { useState } from 'react';
import { useCartStore } from '@/app/store/cartStore';
import { Lock, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CheckoutPage() {
  const { items, totalPrice } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    doc: '',
    department: '',
    city: '',
    address: '',
  });

  const formatCOP = (value: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(value);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer: form, items }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Ocurrió un error al procesar el pedido');
      }

      window.location.href = data.checkoutUrl;
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <h1 className="text-2xl font-bold text-zinc-900">No tienes productos en tu carrito</h1>
        <Link href="/" className="mt-4 inline-block rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-black">
        <ArrowLeft className="h-4 w-4" /> Seguir comprando
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-7">
          <h1 className="text-xl font-bold text-zinc-900">Datos de Envío y Facturación</h1>

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-600">{error}</div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">Nombre Completo *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">Cédula (CC) *</label>
              <input
                required
                type="text"
                value={form.doc}
                onChange={(e) => setForm({ ...form, doc: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">Correo Electrónico *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">Celular / WhatsApp *</label>
              <input
                required
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">Departamento *</label>
              <input
                required
                placeholder="Ej: Antioquia"
                type="text"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">Ciudad / Municipio *</label>
              <input
                required
                placeholder="Ej: Medellín"
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">Dirección Exacta y Barrio *</label>
            <input
              required
              placeholder="Ej: Cra 43A # 1-50, Apto 302, El Poblado"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 py-3.5 text-sm font-bold text-white transition hover:bg-sky-700 disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            {loading ? 'Conectando con Mercado Pago...' : 'Pagar con Mercado Pago (PSE, Nequi, Tarjeta)'}
          </button>
        </form>

        <div className="h-fit rounded-2xl border border-zinc-200 bg-zinc-50 p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-zinc-900">Resumen de tu Orden</h2>
          <div className="mt-4 divide-y divide-zinc-200">
            {items.map((item) => (
              <div key={item.variantId} className="flex justify-between py-3 text-sm">
                <div>
                  <p className="font-semibold text-zinc-900">
                    {item.quantity}x {item.brand} {item.productName}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {item.sizeMl}ml • {item.type}
                  </p>
                </div>
                <p className="font-bold text-zinc-900">{formatCOP(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-zinc-300 pt-4">
            <div className="flex justify-between text-base font-extrabold text-zinc-900">
              <span>Total a Pagar</span>
              <span>{formatCOP(totalPrice())}</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}