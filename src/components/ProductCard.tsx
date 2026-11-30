'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ShoppingBag, Sparkles } from 'lucide-react';
import { useCartStore } from '@/app/store/cartStore';

interface Variant {
  id: string;
  sizeMl: number;
  type: string;
  price: number;
  stock: number;
  imageUrl: string;
}

interface ProductProps {
  product: {
    id: string;
    name: string;
    brand: string;
    olfactoryFamily: string;
    notesTop: string;
    notesHeart: string;
    notesBase: string;
    gender: string;
    variants: Variant[];
  };
}

export default function ProductCard({ product }: ProductProps) {
  const [selectedVariant, setSelectedVariant] = useState<Variant>(product.variants[0]);
  const addItem = useCartStore((state) => state.addItem);

  const formatCOP = (value: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(value);

  const handleAddToCart = () => {
    addItem({
      variantId: selectedVariant.id,
      productId: product.id,
      productName: product.name,
      brand: product.brand,
      sizeMl: selectedVariant.sizeMl,
      type: selectedVariant.type,
      price: selectedVariant.price,
      imageUrl: selectedVariant.imageUrl,
      maxStock: selectedVariant.stock,
    });
  };

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div>
        {/* Imagen y etiqueta de género */}
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-zinc-100">
          <Image
            src={selectedVariant.imageUrl}
            alt={`${product.brand} ${product.name}`}
            fill
            className="object-cover transition duration-300 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full bg-black/75 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {product.gender}
          </span>
          {selectedVariant.stock === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <span className="rounded-md bg-red-600 px-3 py-1 text-xs font-bold uppercase text-white">
                Agotado
              </span>
            </div>
          )}
        </div>

        {/* Información del Perfume */}
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            {product.brand} • {product.olfactoryFamily}
          </p>
          <h3 className="mt-1 text-lg font-bold text-zinc-900">{product.name}</h3>

          {/* Pirámide Olfativa resumida */}
          <div className="mt-2 space-y-1 rounded-lg bg-zinc-50 p-2.5 text-xs text-zinc-600">
            <p><strong className="text-zinc-800">Salida:</strong> {product.notesTop}</p>
            <p><strong className="text-zinc-800">Corazón:</strong> {product.notesHeart}</p>
            <p><strong className="text-zinc-800">Fondo:</strong> {product.notesBase}</p>
          </div>
        </div>
      </div>

      {/* Selector de Variantes (ml / tipo) y Compra */}
      <div className="mt-4 border-t border-zinc-100 pt-4">
        <p className="mb-2 text-xs font-medium text-zinc-500">Selecciona presentación:</p>
        <div className="flex flex-wrap gap-2">
          {product.variants.map((variant) => {
            const isSelected = variant.id === selectedVariant.id;
            return (
              <button
                key={variant.id}
                onClick={() => setSelectedVariant(variant)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  isSelected
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                }`}
              >
                {variant.sizeMl}ml ({variant.type})
              </button>
            );
          })}
        </div>

        {/* Precio y Stock */}
        <div className="mt-4 flex items-center justify-between">
          <div>
            <p className="text-xl font-extrabold text-zinc-900">
              {formatCOP(selectedVariant.price)}
            </p>
            <p className="text-xs text-zinc-500">
              {selectedVariant.stock > 0
                ? `${selectedVariant.stock} disponibles`
                : 'Sin existencias'}
            </p>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={selectedVariant.stock === 0}
            className="flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-zinc-300"
          >
            <ShoppingBag className="h-4 w-4" />
            Agregar
          </button>
        </div>
      </div>
    </div>
  );
}