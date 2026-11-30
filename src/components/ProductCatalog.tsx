'use client';

import { useState, useMemo } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import ProductCard from './ProductCard';

export default function ProductCatalog({ products }: { products: any[] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGender, setSelectedGender] = useState('Todos');
  const [selectedFamily, setSelectedFamily] = useState('Todas');
  const [selectedType, setSelectedType] = useState('Todos');

  // Extrae automáticamente las familias olfativas únicas que existan en tu BD
  const olfactoryFamilies = useMemo(() => {
    const families = new Set(products.map((p) => p.olfactoryFamily).filter(Boolean));
    return ['Todas', ...Array.from(families)];
  }, [products]);

  // Filtra los productos al instante
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // 1. Búsqueda por texto (marca, nombre, descripción o notas)
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.description?.toLowerCase().includes(q) ||
        product.notesTop?.toLowerCase().includes(q) ||
        product.notesHeart?.toLowerCase().includes(q) ||
        product.notesBase?.toLowerCase().includes(q);

      // 2. Filtro por género
      const matchesGender =
        selectedGender === 'Todos' ||
        product.gender.toLowerCase() === selectedGender.toLowerCase();

      // 3. Filtro por familia olfativa
      const matchesFamily =
        selectedFamily === 'Todas' ||
        product.olfactoryFamily.toLowerCase() === selectedFamily.toLowerCase();

      // 4. Filtro por presentación disponible (Sellado, Tester, Decant)
      const matchesType =
        selectedType === 'Todos' ||
        product.variants.some(
          (v: any) => v.type.toLowerCase() === selectedType.toLowerCase()
        );

      return matchesSearch && matchesGender && matchesFamily && matchesType;
    });
  }, [products, searchQuery, selectedGender, selectedFamily, selectedType]);

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedGender !== 'Todos' ||
    selectedFamily !== 'Todas' ||
    selectedType !== 'Todos';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedGender('Todos');
    setSelectedFamily('Todas');
    setSelectedType('Todos');
  };

  return (
    <div>
      {/* Barra de Búsqueda y Filtros */}
      <div className="mb-8 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Input Buscador */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por marca, perfume o notas (ej. vainilla, oud, Sauvage)..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pr-10 pl-10 text-sm text-zinc-900 transition outline-none focus:border-zinc-900 focus:bg-white"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Selectores de Categoría */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Filtrar:</span>
            </div>

            {/* Filtro Género */}
            <select
              value={selectedGender}
              onChange={(e) => setSelectedGender(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 outline-none focus:border-zinc-900"
            >
              <option value="Todos">Género: Todos</option>
              <option value="Hombre">Hombre</option>
              <option value="Mujer">Mujer</option>
              <option value="Unisex">Unisex</option>
            </select>

            {/* Filtro Familia Olfativa */}
            <select
              value={selectedFamily}
              onChange={(e) => setSelectedFamily(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 outline-none focus:border-zinc-900"
            >
              {olfactoryFamilies.map((family) => (
                <option key={family} value={family}>
                  {family === 'Todas' ? 'Familia: Todas' : family}
                </option>
              ))}
            </select>

            {/* Filtro Presentación */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 outline-none focus:border-zinc-900"
            >
              <option value="Todos">Formato: Todos</option>
              <option value="Sellado">Sellado</option>
              <option value="Decant">Decant</option>
              <option value="Tester">Tester</option>
            </select>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 transition hover:bg-amber-100"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Botones rápidos de Género (Pills) */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-zinc-100 pt-3">
          {['Todos', 'Hombre', 'Mujer', 'Unisex'].map((gender) => (
            <button
              key={gender}
              onClick={() => setSelectedGender(gender)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                selectedGender === gender
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              {gender === 'Todos' ? 'Todas las fragancias' : `Para ${gender}`}
            </button>
          ))}
        </div>
      </div>

      {/* Contador de resultados */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-zinc-900 sm:text-2xl">
          {hasActiveFilters ? 'Resultados de búsqueda' : 'Catálogo Disponible'}
        </h2>
        <span className="text-sm text-zinc-500">
          {filteredProducts.length}{' '}
          {filteredProducts.length === 1 ? 'fragancia' : 'fragancias'}
        </span>
      </div>

      {/* Cuadrícula de Productos o Estado Vacío */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white py-16 text-center">
          <p className="text-base font-bold text-zinc-800">
            No encontramos fragancias con esos filtros
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Intenta buscar con otra palabra o limpia los filtros activos.
          </p>
          <button
            onClick={clearFilters}
            className="mt-4 rounded-xl bg-zinc-900 px-5 py-2 text-xs font-bold text-white hover:bg-zinc-800"
          >
            Ver todo el catálogo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}