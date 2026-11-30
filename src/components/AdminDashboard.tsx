'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
    Package,
    PlusCircle,
    Truck,
    Save,
    Plus,
    ImagePlus,
    Pencil,
    Trash2,
    X,
    LogOut,
    BarChart3,
    DollarSign,
    ShoppingBag,
    AlertTriangle,
    MapPin,
    Search,
    Copy,
    Check,
    MessageCircle,
    Calendar,
} from 'lucide-react';

export default function AdminDashboard({
    initialProducts,
    initialOrders,
}: {
    initialProducts: any[];
    initialOrders: any[];
}) {
    const router = useRouter();
    const [tab, setTab] = useState<'stats' | 'orders' | 'inventory' | 'new'>('stats');
    const [loading, setLoading] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);

    // Estados para agregar variante
    const [addingVariantTo, setAddingVariantTo] = useState<string | null>(null);
    const [variantImageUrl, setVariantImageUrl] = useState('');

    // Estados para editar producto y variante
    const [editingProductId, setEditingProductId] = useState<string | null>(null);
    const [editingVariantId, setEditingVariantId] = useState<string | null>(null);
    const [editVariantImageUrl, setEditVariantImageUrl] = useState('');

    // Estados para mejorar gestión de pedidos
    const [orderStatusFilter, setOrderStatusFilter] = useState<string>('ALL');
    const [orderSearch, setOrderSearch] = useState<string>('');
    const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);

    const [newProd, setNewProd] = useState({
        name: '',
        brand: '',
        description: '',
        olfactoryFamily: 'Amaderado',
        notesTop: '',
        notesHeart: '',
        notesBase: '',
        gender: 'Hombre',
        sizeMl: '100',
        type: 'Sellado',
        price: '',
        stock: '5',
        imageUrl: '',
    });

    const formatCOP = (value: number) =>
        new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            maximumFractionDigits: 0,
        }).format(value);

    const [statsPeriod, setStatsPeriod] = useState<'week' | 'month' | 'year' | 'all'>('month');

    // --- CÁLCULO DE ESTADÍSTICAS CON FILTRO TEMPORAL ---
    const stats = useMemo(() => {
        const now = new Date();
        const confirmedStatuses = ['PAID', 'SHIPPED', 'DELIVERED'];

        // Filtrar órdenes según el período seleccionado
        const ordersInPeriod = initialOrders.filter((o) => {
            const orderDate = new Date(o.createdAt);
            if (statsPeriod === 'week') {
                const sevenDaysAgo = new Date(now);
                sevenDaysAgo.setDate(now.getDate() - 7);
                return orderDate >= sevenDaysAgo;
            }
            if (statsPeriod === 'month') {
                return (
                    orderDate.getMonth() === now.getMonth() &&
                    orderDate.getFullYear() === now.getFullYear()
                );
            }
            if (statsPeriod === 'year') {
                return orderDate.getFullYear() === now.getFullYear();
            }
            return true; // 'all'
        });

        const confirmedOrders = ordersInPeriod.filter((o) =>
            confirmedStatuses.includes(o.status)
        );
        const pendingOrders = ordersInPeriod.filter((o) => o.status === 'PENDING');

        const totalRevenue = confirmedOrders.reduce((acc, o) => acc + o.totalAmount, 0);
        const pendingRevenue = pendingOrders.reduce((acc, o) => acc + o.totalAmount, 0);
        const averageTicket =
            confirmedOrders.length > 0 ? totalRevenue / confirmedOrders.length : 0;

        // --- SERIE TEMPORAL PARA GRÁFICO EVOLUTIVO ---
        let timelineData: { label: string; revenue: number; orders: number }[] = [];

        if (statsPeriod === 'week') {
            // Últimos 7 días
            for (let i = 6; i >= 0; i--) {
                const d = new Date(now);
                d.setDate(now.getDate() - i);
                const dayStr = d.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric' });
                const dayOrders = confirmedOrders.filter((o) => {
                    const od = new Date(o.createdAt);
                    return (
                        od.getDate() === d.getDate() &&
                        od.getMonth() === d.getMonth() &&
                        od.getFullYear() === d.getFullYear()
                    );
                });
                timelineData.push({
                    label: dayStr,
                    revenue: dayOrders.reduce((s, o) => s + o.totalAmount, 0),
                    orders: dayOrders.length,
                });
            }
        } else if (statsPeriod === 'month') {
            // Semanas del mes actual (Sem 1 a Sem 5)
            const weeks = [
                { label: 'Sem 1 (1-7)', min: 1, max: 7 },
                { label: 'Sem 2 (8-14)', min: 8, max: 14 },
                { label: 'Sem 3 (15-21)', min: 15, max: 21 },
                { label: 'Sem 4 (22-28)', min: 22, max: 28 },
                { label: 'Sem 5 (29-31)', min: 29, max: 31 },
            ];
            timelineData = weeks.map((w) => {
                const weekOrders = confirmedOrders.filter((o) => {
                    const day = new Date(o.createdAt).getDate();
                    return day >= w.min && day <= w.max;
                });
                return {
                    label: w.label,
                    revenue: weekOrders.reduce((s, o) => s + o.totalAmount, 0),
                    orders: weekOrders.length,
                };
            });
        } else if (statsPeriod === 'year') {
            // 12 meses del año actual
            const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
            timelineData = monthNames.map((mName, idx) => {
                const monthOrders = confirmedOrders.filter(
                    (o) => new Date(o.createdAt).getMonth() === idx
                );
                return {
                    label: mName,
                    revenue: monthOrders.reduce((s, o) => s + o.totalAmount, 0),
                    orders: monthOrders.length,
                };
            });
        } else {
            // Agrupado por Años (Histórico)
            const yearMap: Record<number, { revenue: number; orders: number }> = {};
            confirmedOrders.forEach((o) => {
                const y = new Date(o.createdAt).getFullYear();
                if (!yearMap[y]) yearMap[y] = { revenue: 0, orders: 0 };
                yearMap[y].revenue += o.totalAmount;
                yearMap[y].orders += 1;
            });
            const years = Object.keys(yearMap)
                .map(Number)
                .sort((a, b) => a - b);
            if (years.length === 0) years.push(now.getFullYear());
            timelineData = years.map((y) => ({
                label: String(y),
                revenue: yearMap[y]?.revenue || 0,
                orders: yearMap[y]?.orders || 0,
            }));
        }

        // Ranking de productos más vendidos en el período
        const productMap: Record<string, { name: string; units: number; revenue: number }> = {};
        const formatMap: Record<string, { units: number; revenue: number }> = {};
        const cityMap: Record<string, { orders: number; revenue: number }> = {};

        confirmedOrders.forEach((order) => {
            const cityKey = `${order.city}, ${order.department}`;
            if (!cityMap[cityKey]) cityMap[cityKey] = { orders: 0, revenue: 0 };
            cityMap[cityKey].orders += 1;
            cityMap[cityKey].revenue += order.totalAmount;

            order.items.forEach((item: any) => {
                const prodName = `${item.variant.product.brand} ${item.variant.product.name}`;
                const itemRevenue = item.quantity * item.unitPrice;

                if (!productMap[prodName]) {
                    productMap[prodName] = { name: prodName, units: 0, revenue: 0 };
                }
                productMap[prodName].units += item.quantity;
                productMap[prodName].revenue += itemRevenue;

                const formatType = item.variant.type || 'Otro';
                if (!formatMap[formatType]) {
                    formatMap[formatType] = { units: 0, revenue: 0 };
                }
                formatMap[formatType].units += item.quantity;
                formatMap[formatType].revenue += itemRevenue;
            });
        });

        const topProducts = Object.values(productMap)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);

        const formatBreakdown = Object.entries(formatMap)
            .map(([type, data]) => ({ type, ...data }))
            .sort((a, b) => b.revenue - a.revenue);

        const topCities = Object.entries(cityMap)
            .map(([city, data]) => ({ city, ...data }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);

        // Alertas de stock bajo (siempre en tiempo real)
        const lowStockVariants: any[] = [];
        initialProducts.forEach((p) => {
            p.variants.forEach((v: any) => {
                if (v.stock <= 2) {
                    lowStockVariants.push({
                        id: v.id,
                        productName: `${p.brand} ${p.name}`,
                        label: `${v.sizeMl}ml • ${v.type}`,
                        stock: v.stock,
                    });
                }
            });
        });

        return {
            totalRevenue,
            pendingRevenue,
            confirmedCount: confirmedOrders.length,
            pendingCount: pendingOrders.length,
            averageTicket,
            timelineData,
            topProducts,
            formatBreakdown,
            topCities,
            lowStockVariants,
        };
    }, [initialOrders, initialProducts, statsPeriod]);

    const uploadToCloudinary = async (file: File): Promise<string | null> => {
        const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
        const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

        if (!cloudName || !uploadPreset) {
            alert('Faltan las variables de Cloudinary en el archivo .env');
            return null;
        }

        setUploadingImage(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);

        try {
            const res = await fetch(
                `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
                {
                    method: 'POST',
                    body: formData,
                }
            );
            const data = await res.json();
            if (data.secure_url) {
                return data.secure_url;
            } else {
                alert('Error de Cloudinary: ' + (data.error?.message || 'No se pudo subir'));
                return null;
            }
        } catch {
            alert('Error de red al subir la imagen');
            return null;
        } finally {
            setUploadingImage(false);
        }
    };

    const handleNewProductImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = await uploadToCloudinary(file);
        if (url) setNewProd((prev) => ({ ...prev, imageUrl: url }));
    };

    const handleVariantImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = await uploadToCloudinary(file);
        if (url) setVariantImageUrl(url);
    };

    const handleEditVariantImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = await uploadToCloudinary(file);
        if (url) setEditVariantImageUrl(url);
    };

    const handleStockUpdate = async (variantId: string, newStock: number) => {
        setLoading(true);
        await fetch('/api/admin/manage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'UPDATE_STOCK', variantId, newStock }),
        });
        setLoading(false);
        router.refresh();
    };

    const handleOrderUpdate = async (
        orderId: string,
        status: string,
        trackingNumber: string
    ) => {
        setLoading(true);
        await fetch('/api/admin/manage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'UPDATE_ORDER', orderId, status, trackingNumber }),
        });
        setLoading(false);
        alert('Pedido actualizado correctamente');
        router.refresh();
    };

    const handleCreateProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const res = await fetch('/api/admin/manage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'CREATE_PRODUCT',
                ...newProd,
                variant: {
                    sizeMl: newProd.sizeMl,
                    type: newProd.type,
                    price: newProd.price,
                    stock: newProd.stock,
                    imageUrl: newProd.imageUrl,
                },
            }),
        });
        setLoading(false);
        if (res.ok) {
            alert('Perfume publicado en la tienda');
            setNewProd({
                name: '',
                brand: '',
                description: '',
                olfactoryFamily: 'Amaderado',
                notesTop: '',
                notesHeart: '',
                notesBase: '',
                gender: 'Hombre',
                sizeMl: '100',
                type: 'Sellado',
                price: '',
                stock: '5',
                imageUrl: '',
            });
            setTab('inventory');
            router.refresh();
        }
    };

    const handleAddVariant = async (
        e: React.FormEvent<HTMLFormElement>,
        productId: string,
        defaultImage: string
    ) => {
        e.preventDefault();
        setLoading(true);
        const fd = new FormData(e.currentTarget);
        const res = await fetch('/api/admin/manage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'ADD_VARIANT',
                productId,
                sizeMl: fd.get('sizeMl'),
                type: fd.get('type'),
                price: fd.get('price'),
                stock: fd.get('stock'),
                imageUrl: variantImageUrl || defaultImage,
            }),
        });
        setLoading(false);
        if (res.ok) {
            setAddingVariantTo(null);
            setVariantImageUrl('');
            router.refresh();
        }
    };

    const handleUpdateProduct = async (
        e: React.FormEvent<HTMLFormElement>,
        productId: string
    ) => {
        e.preventDefault();
        setLoading(true);
        const fd = new FormData(e.currentTarget);
        const res = await fetch('/api/admin/manage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'UPDATE_PRODUCT',
                productId,
                brand: fd.get('brand'),
                name: fd.get('name'),
                description: fd.get('description'),
                olfactoryFamily: fd.get('olfactoryFamily'),
                notesTop: fd.get('notesTop'),
                notesHeart: fd.get('notesHeart'),
                notesBase: fd.get('notesBase'),
                gender: fd.get('gender'),
            }),
        });
        setLoading(false);
        if (res.ok) {
            setEditingProductId(null);
            router.refresh();
        }
    };

    const handleUpdateVariant = async (
        e: React.FormEvent<HTMLFormElement>,
        variantId: string
    ) => {
        e.preventDefault();
        setLoading(true);
        const fd = new FormData(e.currentTarget);
        const res = await fetch('/api/admin/manage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'UPDATE_VARIANT',
                variantId,
                sizeMl: fd.get('sizeMl'),
                type: fd.get('type'),
                price: fd.get('price'),
                stock: fd.get('stock'),
                imageUrl: editVariantImageUrl || undefined,
            }),
        });
        setLoading(false);
        if (res.ok) {
            setEditingVariantId(null);
            setEditVariantImageUrl('');
            router.refresh();
        }
    };

    const handleDeleteProduct = async (productId: string, productName: string) => {
        if (!confirm(`¿Seguro que deseas eliminar "${productName}" y todas sus presentaciones?`)) {
            return;
        }
        setLoading(true);
        const res = await fetch('/api/admin/manage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'DELETE_PRODUCT', productId }),
        });
        setLoading(false);
        if (res.ok) {
            router.refresh();
        } else {
            const data = await res.json();
            alert(data.error || 'No se pudo eliminar el producto');
        }
    };

    const handleDeleteVariant = async (variantId: string, label: string) => {
        if (!confirm(`¿Eliminar la presentación ${label}?`)) {
            return;
        }
        setLoading(true);
        const res = await fetch('/api/admin/manage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'DELETE_VARIANT', variantId }),
        });
        setLoading(false);
        if (res.ok) {
            router.refresh();
        } else {
            const data = await res.json();
            alert(data.error || 'No se pudo eliminar la presentación');
        }
    };

    const handleLogout = async () => {
        setLoading(true);
        await fetch('/api/admin/logout', { method: 'POST' });
        router.refresh();
    };

    const filteredOrders = useMemo(() => {
        return initialOrders.filter((order) => {
            const matchesStatus =
                orderStatusFilter === 'ALL' || order.status === orderStatusFilter;
            const q = orderSearch.toLowerCase().trim();
            const matchesQuery =
                !q ||
                order.reference?.toLowerCase().includes(q) ||
                order.customerName?.toLowerCase().includes(q) ||
                order.customerDoc?.toLowerCase().includes(q) ||
                order.city?.toLowerCase().includes(q) ||
                order.trackingNumber?.toLowerCase().includes(q);
            return matchesStatus && matchesQuery;
        });
    }, [initialOrders, orderStatusFilter, orderSearch]);

    const copyShippingInfo = (order: any) => {
        const text = `Destinatario: ${order.customerName}\nCC: ${order.customerDoc}\nTel: ${order.customerPhone}\nCiudad: ${order.city}, ${order.department}\nDirección: ${order.shippingAddress}\nRef: ${order.reference}`;
        navigator.clipboard.writeText(text);
        setCopiedOrderId(order.id);
        setTimeout(() => setCopiedOrderId(null), 2000);
    };

    const getWhatsAppUrl = (order: any) => {
        const cleanPhone = order.customerPhone.replace(/\D/g, '');
        const phoneWithCountry = cleanPhone.startsWith('57')
            ? cleanPhone
            : `57${cleanPhone}`;

        let message = `Hola ${order.customerName}, te escribimos de *ESSENZA CO* respecto a tu pedido *${order.reference}*.`;
        if (order.trackingNumber) {
            message += ` Tu paquete ya fue despachado con el número de guía: *${order.trackingNumber}*. ¡Gracias por tu compra!`;
        } else if (order.status === 'PAID') {
            message += ` Confirmamos tu pago y estamos alistando tu fragancia para despacho.`;
        }

        return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(message)}`;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-CO', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="mx-auto max-w-6xl px-6 py-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-zinc-900">Panel de Administración</h1>
                    <p className="text-sm text-zinc-500">
                        Métricas, pedidos, envíos e inventario de perfumes
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => setTab('stats')}
                        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === 'stats'
                            ? 'bg-zinc-900 text-white'
                            : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                            }`}
                    >
                        <BarChart3 className="h-4 w-4" /> Estadísticas
                    </button>
                    <button
                        onClick={() => setTab('orders')}
                        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === 'orders'
                            ? 'bg-zinc-900 text-white'
                            : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                            }`}
                    >
                        <Truck className="h-4 w-4" /> Pedidos ({initialOrders.length})
                    </button>
                    <button
                        onClick={() => setTab('inventory')}
                        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === 'inventory'
                            ? 'bg-zinc-900 text-white'
                            : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                            }`}
                    >
                        <Package className="h-4 w-4" /> Inventario ({initialProducts.length})
                    </button>
                    <button
                        onClick={() => setTab('new')}
                        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === 'new'
                            ? 'bg-amber-600 text-white'
                            : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                            }`}
                    >
                        <PlusCircle className="h-4 w-4" /> Nuevo Perfume
                    </button>
                    <button
                        onClick={handleLogout}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                    >
                        <LogOut className="h-4 w-4" /> Salir
                    </button>
                </div>
            </div>

            {/* TAB 0: ESTADÍSTICAS */}
            {tab === 'stats' && (
                <div className="space-y-6">
                    {/* Selector de Rango de Tiempo */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs">
                        <div>
                            <h2 className="text-sm font-bold text-zinc-900">Período de Análisis</h2>
                            <p className="text-xs text-zinc-500">
                                Filtra ingresos, productos y ciudades por rango de fecha
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {[
                                { id: 'week', label: 'Últimos 7 días' },
                                { id: 'month', label: 'Este Mes' },
                                { id: 'year', label: 'Este Año' },
                                { id: 'all', label: 'Histórico (Años)' },
                            ].map((period) => (
                                <button
                                    key={period.id}
                                    onClick={() => setStatsPeriod(period.id as any)}
                                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${statsPeriod === period.id
                                            ? 'bg-zinc-900 text-white'
                                            : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                                        }`}
                                >
                                    {period.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tarjetas KPI */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
                            <div className="flex items-center justify-between text-zinc-500">
                                <span className="text-xs font-semibold uppercase">Ingresos Confirmados</span>
                                <DollarSign className="h-4 w-4 text-emerald-600" />
                            </div>
                            <p className="mt-2 text-2xl font-extrabold text-zinc-900">
                                {formatCOP(stats.totalRevenue)}
                            </p>
                            <p className="mt-1 text-xs text-emerald-600">
                                {stats.confirmedCount} pedidos pagados/enviados
                            </p>
                        </div>

                        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
                            <div className="flex items-center justify-between text-zinc-500">
                                <span className="text-xs font-semibold uppercase">Ticket Promedio</span>
                                <ShoppingBag className="h-4 w-4 text-amber-600" />
                            </div>
                            <p className="mt-2 text-2xl font-extrabold text-zinc-900">
                                {formatCOP(stats.averageTicket)}
                            </p>
                            <p className="mt-1 text-xs text-zinc-500">Por compra en el período</p>
                        </div>

                        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
                            <div className="flex items-center justify-between text-zinc-500">
                                <span className="text-xs font-semibold uppercase">Por Confirmar (Pending)</span>
                                <Truck className="h-4 w-4 text-sky-600" />
                            </div>
                            <p className="mt-2 text-2xl font-extrabold text-zinc-900">
                                {formatCOP(stats.pendingRevenue)}
                            </p>
                            <p className="mt-1 text-xs text-zinc-500">
                                {stats.pendingCount} órdenes pendientes
                            </p>
                        </div>

                        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
                            <div className="flex items-center justify-between text-zinc-500">
                                <span className="text-xs font-semibold uppercase">Alertas de Stock</span>
                                <AlertTriangle className="h-4 w-4 text-red-500" />
                            </div>
                            <p className="mt-2 text-2xl font-extrabold text-zinc-900">
                                {stats.lowStockVariants.length}
                            </p>
                            <p className="mt-1 text-xs text-zinc-500">
                                Presentaciones con ≤ 2 unidades
                            </p>
                        </div>
                    </div>

                    {/* Gráfico Evolutivo de Ventas (Por Día / Semana / Mes / Año) */}
                    <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-base font-bold text-zinc-900">
                                    {statsPeriod === 'week'
                                        ? 'Ventas Diarias (Últimos 7 días)'
                                        : statsPeriod === 'month'
                                            ? 'Ventas por Semana (Mes Actual)'
                                            : statsPeriod === 'year'
                                                ? 'Ventas Mensuales (Año Actual)'
                                                : 'Evolución Anual de Ventas'}
                                </h2>
                                <p className="text-xs text-zinc-500">
                                    Pasa el cursor sobre cada barra para ver el monto exacto y pedidos
                                </p>
                            </div>
                        </div>

                        {(() => {
                            const maxRevenue = Math.max(
                                ...stats.timelineData.map((d) => d.revenue),
                                1
                            );
                            return (
                                <div className="flex h-52 items-end gap-2 border-b border-zinc-100 pt-6 pb-2 sm:gap-4">
                                    {stats.timelineData.map((bar) => {
                                        const heightPct = Math.round((bar.revenue / maxRevenue) * 100);
                                        return (
                                            <div
                                                key={bar.label}
                                                className="group relative flex h-full flex-1 flex-col items-center justify-end"
                                            >
                                                {/* Tooltip flotante al pasar el mouse */}
                                                <div className="pointer-events-none absolute -top-9 z-10 hidden whitespace-nowrap rounded-lg bg-zinc-900 px-2.5 py-1 text-[11px] font-bold text-white shadow-md group-hover:block">
                                                    {formatCOP(bar.revenue)} ({bar.orders} ped.)
                                                </div>

                                                {/* Barra */}
                                                <div className="flex w-full max-w-[44px] flex-1 items-end justify-center">
                                                    <div
                                                        style={{ height: `${Math.max(heightPct, bar.revenue > 0 ? 6 : 2)}%` }}
                                                        className={`w-full rounded-t-lg transition-all duration-300 ${bar.revenue > 0
                                                                ? 'bg-amber-500 group-hover:bg-amber-600'
                                                                : 'bg-zinc-100'
                                                            }`}
                                                    />
                                                </div>

                                                {/* Etiqueta eje X */}
                                                <span className="mt-2 text-center text-[10px] font-semibold text-zinc-500 sm:text-xs">
                                                    {bar.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            );
                        })()}
                    </div>

                    {/* Gráficos y Rankings */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {/* Top Perfumes Más Vendidos */}
                        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                            <h2 className="text-base font-bold text-zinc-900">
                                Top Fragancias Más Vendidas
                            </h2>
                            <p className="text-xs text-zinc-500">En el período seleccionado</p>

                            {stats.topProducts.length === 0 ? (
                                <p className="mt-6 text-center text-xs text-zinc-400">
                                    Aún no hay ventas confirmadas en este período.
                                </p>
                            ) : (
                                <div className="mt-4 space-y-4">
                                    {stats.topProducts.map((item, idx) => {
                                        const maxRev = stats.topProducts[0].revenue || 1;
                                        const percentage = Math.round((item.revenue / maxRev) * 100);
                                        return (
                                            <div key={item.name}>
                                                <div className="flex items-center justify-between text-xs font-semibold text-zinc-800">
                                                    <span>
                                                        {idx + 1}. {item.name} ({item.units} uds)
                                                    </span>
                                                    <span>{formatCOP(item.revenue)}</span>
                                                </div>
                                                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                                                    <div
                                                        className="h-full rounded-full bg-amber-500"
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Ventas por Tipo de Presentación */}
                        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                            <h2 className="text-base font-bold text-zinc-900">
                                Rendimiento por Presentación
                            </h2>
                            <p className="text-xs text-zinc-500">Sellados vs. Decants vs. Testers</p>

                            {stats.formatBreakdown.length === 0 ? (
                                <p className="mt-6 text-center text-xs text-zinc-400">
                                    Sin datos de formatos vendidos en este período.
                                </p>
                            ) : (
                                <div className="mt-4 space-y-4">
                                    {stats.formatBreakdown.map((f) => {
                                        const share =
                                            stats.totalRevenue > 0
                                                ? Math.round((f.revenue / stats.totalRevenue) * 100)
                                                : 0;
                                        return (
                                            <div key={f.type}>
                                                <div className="flex items-center justify-between text-xs font-semibold text-zinc-800">
                                                    <span>
                                                        {f.type} ({f.units} unidades)
                                                    </span>
                                                    <span>
                                                        {formatCOP(f.revenue)} ({share}%)
                                                    </span>
                                                </div>
                                                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                                                    <div
                                                        className="h-full rounded-full bg-zinc-900"
                                                        style={{ width: `${share}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Fila Inferior: Ciudades y Alerta de Stock Bajo */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {/* Ventas por Ciudad */}
                        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                            <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-zinc-700" />
                                <h2 className="text-base font-bold text-zinc-900">
                                    Principales Ciudades de Envío
                                </h2>
                            </div>

                            {stats.topCities.length === 0 ? (
                                <p className="mt-6 text-center text-xs text-zinc-400">
                                    Aún no hay envíos confirmados en este período.
                                </p>
                            ) : (
                                <div className="mt-4 divide-y divide-zinc-100">
                                    {stats.topCities.map((c) => (
                                        <div
                                            key={c.city}
                                            className="flex items-center justify-between py-2.5 text-xs"
                                        >
                                            <span className="font-semibold text-zinc-800">
                                                {c.city} ({c.orders} {c.orders === 1 ? 'pedido' : 'pedidos'})
                                            </span>
                                            <span className="font-bold text-zinc-900">
                                                {formatCOP(c.revenue)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Reposición de Inventario */}
                        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                            <div className="flex items-center justify-between">
                                <h2 className="text-base font-bold text-zinc-900">
                                    Reposición Urgente de Stock
                                </h2>
                                <button
                                    onClick={() => setTab('inventory')}
                                    className="text-xs font-semibold text-amber-600 hover:underline"
                                >
                                    Ir a inventario →
                                </button>
                            </div>

                            {stats.lowStockVariants.length === 0 ? (
                                <p className="mt-6 text-center text-xs text-emerald-600">
                                    Todo el inventario tiene buen nivel de existencias.
                                </p>
                            ) : (
                                <div className="mt-4 divide-y divide-zinc-100">
                                    {stats.lowStockVariants.map((v) => (
                                        <div
                                            key={v.id}
                                            className="flex items-center justify-between py-2.5 text-xs"
                                        >
                                            <div>
                                                <p className="font-bold text-zinc-800">{v.productName}</p>
                                                <p className="text-zinc-500">{v.label}</p>
                                            </div>
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 font-bold ${v.stock === 0
                                                        ? 'bg-red-100 text-red-700'
                                                        : 'bg-amber-100 text-amber-700'
                                                    }`}
                                            >
                                                {v.stock === 0 ? 'Agotado' : `${v.stock} disp.`}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 1: PEDIDOS */}
            {tab === 'orders' && (
                <div className="space-y-5">
                    {/* Barra de filtros y buscador de pedidos */}
                    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs">
                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            {/* Pills de estado */}
                            <div className="flex flex-wrap gap-1.5">
                                {[
                                    { id: 'ALL', label: `Todos (${initialOrders.length})` },
                                    {
                                        id: 'PAID',
                                        label: `Por Despachar (${initialOrders.filter((o) => o.status === 'PAID').length})`,
                                    },
                                    {
                                        id: 'PENDING',
                                        label: `Pendientes (${initialOrders.filter((o) => o.status === 'PENDING').length})`,
                                    },
                                    {
                                        id: 'SHIPPED',
                                        label: `Enviados (${initialOrders.filter((o) => o.status === 'SHIPPED').length})`,
                                    },
                                    {
                                        id: 'DELIVERED',
                                        label: `Entregados (${initialOrders.filter((o) => o.status === 'DELIVERED').length})`,
                                    },
                                ].map((st) => (
                                    <button
                                        key={st.id}
                                        onClick={() => setOrderStatusFilter(st.id)}
                                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${orderStatusFilter === st.id
                                            ? 'bg-zinc-900 text-white'
                                            : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                                            }`}
                                    >
                                        {st.label}
                                    </button>
                                ))}
                            </div>

                            {/* Buscador de órdenes */}
                            <div className="relative w-full md:w-72">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                                <input
                                    type="text"
                                    value={orderSearch}
                                    onChange={(e) => setOrderSearch(e.target.value)}
                                    placeholder="Buscar cliente, cédula, guía o ref..."
                                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-1.5 pr-3 pl-8 text-xs text-zinc-900 outline-none focus:border-zinc-900 focus:bg-white"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Lista de Tarjetas de Pedido */}
                    {filteredOrders.length === 0 ? (
                        <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center">
                            <p className="text-sm font-semibold text-zinc-700">
                                No hay pedidos que coincidan con este filtro
                            </p>
                            <p className="mt-1 text-xs text-zinc-400">
                                Prueba seleccionando "Todos" o limpiando el buscador.
                            </p>
                        </div>
                    ) : (
                        filteredOrders.map((order) => (
                            <div
                                key={order.id}
                                className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs transition hover:border-zinc-300"
                            >
                                {/* Encabezado del pedido */}
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 bg-zinc-50/70 px-6 py-3.5">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className="rounded-lg bg-zinc-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                                            {order.reference}
                                        </span>
                                        <span className="flex items-center gap-1 text-xs text-zinc-500">
                                            <Calendar className="h-3.5 w-3.5" />
                                            {formatDate(order.createdAt)}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <span className="text-base font-extrabold text-zinc-900">
                                            {formatCOP(order.totalAmount)}
                                        </span>
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-bold ${order.status === 'PAID'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : order.status === 'SHIPPED'
                                                    ? 'bg-sky-100 text-sky-700'
                                                    : order.status === 'DELIVERED'
                                                        ? 'bg-zinc-200 text-zinc-800'
                                                        : 'bg-amber-100 text-amber-700'
                                                }`}
                                        >
                                            {order.status === 'PAID'
                                                ? 'PAGADO • LISTO ENVÍO'
                                                : order.status === 'SHIPPED'
                                                    ? 'ENVIADO'
                                                    : order.status === 'DELIVERED'
                                                        ? 'ENTREGADO'
                                                        : 'PENDIENTE PAGO'}
                                        </span>
                                    </div>
                                </div>

                                {/* Cuerpo: Datos de envío + Productos */}
                                <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12">
                                    {/* Columna Izquierda: Datos del Cliente y Acciones Rápidas */}
                                    <div className="space-y-2 lg:col-span-6">
                                        <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                                            Datos de Envío
                                        </p>
                                        <h3 className="text-base font-bold text-zinc-900">
                                            {order.customerName}
                                        </h3>
                                        <div className="space-y-1 text-xs text-zinc-600">
                                            <p>
                                                <strong className="text-zinc-800">Cédula:</strong> {order.customerDoc} •{' '}
                                                <strong className="text-zinc-800">Tel:</strong> {order.customerPhone}
                                            </p>
                                            <p>
                                                <strong className="text-zinc-800">Destino:</strong> {order.city},{' '}
                                                {order.department}
                                            </p>
                                            <p>
                                                <strong className="text-zinc-800">Dirección:</strong>{' '}
                                                {order.shippingAddress}
                                            </p>
                                            <p>
                                                <strong className="text-zinc-800">Correo:</strong> {order.customerEmail}
                                            </p>
                                        </div>

                                        {/* Botones rápidos de operación */}
                                        <div className="flex flex-wrap gap-2 pt-2">
                                            <button
                                                type="button"
                                                onClick={() => copyShippingInfo(order)}
                                                className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100"
                                            >
                                                {copiedOrderId === order.id ? (
                                                    <>
                                                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                                                        <span className="text-emerald-600">¡Datos copiados!</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="h-3.5 w-3.5" /> Copiar guía envío
                                                    </>
                                                )}
                                            </button>

                                            <a
                                                href={getWhatsAppUrl(order)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                                            >
                                                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Cliente
                                            </a>
                                        </div>
                                    </div>

                                    {/* Columna Derecha: Artículos comprados */}
                                    <div className="space-y-2 lg:col-span-6">
                                        <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                                            Productos ({order.items.reduce((acc: number, i: any) => acc + i.quantity, 0)})
                                        </p>
                                        <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-100 bg-zinc-50/50 px-3.5 py-1">
                                            {order.items.map((item: any) => (
                                                <div
                                                    key={item.id}
                                                    className="flex items-center justify-between py-2 text-xs"
                                                >
                                                    <div className="flex items-center gap-2.5">
                                                        <img
                                                            src={item.variant.imageUrl}
                                                            alt={item.variant.product.name}
                                                            className="h-9 w-9 rounded-lg border border-zinc-200 object-cover"
                                                        />
                                                        <div>
                                                            <p className="font-bold text-zinc-800">
                                                                {item.quantity}x {item.variant.product.brand}{' '}
                                                                {item.variant.product.name}
                                                            </p>
                                                            <p className="text-zinc-500">
                                                                {item.variant.sizeMl}ml • {item.variant.type}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <span className="font-semibold text-zinc-800">
                                                        {formatCOP(item.unitPrice * item.quantity)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Pie de tarjeta: Gestión de Guía y Estado */}
                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 bg-zinc-50 px-6 py-3">
                                    <span className="text-xs font-medium text-zinc-500">
                                        Actualización de despacho:
                                    </span>

                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            const formData = new FormData(e.currentTarget);
                                            handleOrderUpdate(
                                                order.id,
                                                String(formData.get('status')),
                                                String(formData.get('tracking'))
                                            );
                                        }}
                                        className="flex flex-wrap items-center gap-2"
                                    >
                                        <input
                                            name="tracking"
                                            defaultValue={order.trackingNumber || ''}
                                            placeholder="Ej: Servientrega #2184920"
                                            className="w-52 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900 outline-none focus:border-zinc-900"
                                        />
                                        <select
                                            name="status"
                                            defaultValue={order.status}
                                            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 outline-none focus:border-zinc-900"
                                        >
                                            <option value="PENDING">PENDING (Pendiente)</option>
                                            <option value="PAID">PAID (Pagado)</option>
                                            <option value="SHIPPED">SHIPPED (Enviado)</option>
                                            <option value="DELIVERED">DELIVERED (Entregado)</option>
                                        </select>
                                        <button
                                            disabled={loading}
                                            type="submit"
                                            className="flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-zinc-800 disabled:opacity-50"
                                        >
                                            <Save className="h-3.5 w-3.5" /> Guardar
                                        </button>
                                    </form>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* TAB 2: INVENTARIO */}
            {tab === 'inventory' && (
                <div className="space-y-4">
                    {initialProducts.map((prod) => (
                        <div key={prod.id} className="rounded-2xl border border-zinc-200 bg-white p-6">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-base font-bold text-zinc-900">
                                        {prod.brand} — {prod.name}
                                    </h3>
                                    <p className="text-xs text-zinc-500">
                                        {prod.gender} • {prod.olfactoryFamily}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        onClick={() => {
                                            setAddingVariantTo(addingVariantTo === prod.id ? null : prod.id);
                                            setVariantImageUrl('');
                                        }}
                                        className="flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                                    >
                                        <Plus className="h-3.5 w-3.5" /> Presentación
                                    </button>
                                    <button
                                        onClick={() =>
                                            setEditingProductId(editingProductId === prod.id ? null : prod.id)
                                        }
                                        className="flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                                    >
                                        <Pencil className="h-3.5 w-3.5" /> Editar
                                    </button>
                                    <button
                                        onClick={() => handleDeleteProduct(prod.id, `${prod.brand} ${prod.name}`)}
                                        disabled={loading}
                                        className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" /> Eliminar
                                    </button>
                                </div>
                            </div>

                            {editingProductId === prod.id && (
                                <form
                                    onSubmit={(e) => handleUpdateProduct(e, prod.id)}
                                    className="mt-4 space-y-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-zinc-800">
                                            Editando información del perfume
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setEditingProductId(null)}
                                            className="text-zinc-500 hover:text-zinc-800"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                        <input
                                            name="brand"
                                            required
                                            defaultValue={prod.brand}
                                            placeholder="Marca"
                                            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900"
                                        />
                                        <input
                                            name="name"
                                            required
                                            defaultValue={prod.name}
                                            placeholder="Nombre"
                                            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900"
                                        />
                                        <select
                                            name="gender"
                                            defaultValue={prod.gender}
                                            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900"
                                        >
                                            <option value="Hombre">Hombre</option>
                                            <option value="Mujer">Mujer</option>
                                            <option value="Unisex">Unisex</option>
                                        </select>
                                    </div>
                                    <textarea
                                        name="description"
                                        required
                                        defaultValue={prod.description}
                                        placeholder="Descripción"
                                        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900"
                                    />
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                                        <input
                                            name="olfactoryFamily"
                                            required
                                            defaultValue={prod.olfactoryFamily}
                                            placeholder="Familia"
                                            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900"
                                        />
                                        <input
                                            name="notesTop"
                                            required
                                            defaultValue={prod.notesTop}
                                            placeholder="Notas Salida"
                                            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900"
                                        />
                                        <input
                                            name="notesHeart"
                                            required
                                            defaultValue={prod.notesHeart}
                                            placeholder="Notas Corazón"
                                            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900"
                                        />
                                        <input
                                            name="notesBase"
                                            required
                                            defaultValue={prod.notesBase}
                                            placeholder="Notas Fondo"
                                            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="rounded-lg bg-zinc-900 px-4 py-1.5 text-xs font-bold text-white hover:bg-zinc-800"
                                    >
                                        Guardar cambios del perfume
                                    </button>
                                </form>
                            )}

                            {addingVariantTo === prod.id && (
                                <form
                                    onSubmit={(e) =>
                                        handleAddVariant(e, prod.id, prod.variants[0]?.imageUrl || '')
                                    }
                                    className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-zinc-50 p-3"
                                >
                                    <input
                                        name="sizeMl"
                                        type="number"
                                        required
                                        placeholder="ml (ej. 10)"
                                        className="w-24 rounded-lg border border-zinc-300 px-2.5 py-1 text-xs text-zinc-900"
                                    />
                                    <select
                                        name="type"
                                        className="rounded-lg border border-zinc-300 px-2.5 py-1 text-xs text-zinc-900"
                                    >
                                        <option value="Sellado">Sellado</option>
                                        <option value="Decant">Decant</option>
                                        <option value="Tester">Tester</option>
                                    </select>
                                    <input
                                        name="price"
                                        type="number"
                                        required
                                        placeholder="Precio COP"
                                        className="w-32 rounded-lg border border-zinc-300 px-2.5 py-1 text-xs text-zinc-900"
                                    />
                                    <input
                                        name="stock"
                                        type="number"
                                        required
                                        placeholder="Stock"
                                        className="w-20 rounded-lg border border-zinc-300 px-2.5 py-1 text-xs text-zinc-900"
                                    />
                                    <label className="flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100">
                                        <ImagePlus className="h-3.5 w-3.5" />
                                        {uploadingImage
                                            ? 'Subiendo...'
                                            : variantImageUrl
                                                ? 'Foto lista ✓'
                                                : 'Foto (opcional)'}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleVariantImage}
                                            className="hidden"
                                        />
                                    </label>
                                    <button
                                        type="submit"
                                        disabled={loading || uploadingImage}
                                        className="rounded-lg bg-amber-600 px-3 py-1 text-xs font-bold text-white disabled:opacity-50"
                                    >
                                        Añadir
                                    </button>
                                </form>
                            )}

                            <div className="mt-3 divide-y divide-zinc-100">
                                {prod.variants.map((v: any) => (
                                    <div key={v.id} className="py-2.5">
                                        {editingVariantId === v.id ? (
                                            <form
                                                onSubmit={(e) => handleUpdateVariant(e, v.id)}
                                                className="flex flex-wrap items-center gap-2 rounded-xl bg-zinc-50 p-2.5"
                                            >
                                                <input
                                                    name="sizeMl"
                                                    type="number"
                                                    required
                                                    defaultValue={v.sizeMl}
                                                    className="w-20 rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-900"
                                                />
                                                <select
                                                    name="type"
                                                    defaultValue={v.type}
                                                    className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-900"
                                                >
                                                    <option value="Sellado">Sellado</option>
                                                    <option value="Decant">Decant</option>
                                                    <option value="Tester">Tester</option>
                                                </select>
                                                <input
                                                    name="price"
                                                    type="number"
                                                    required
                                                    defaultValue={v.price}
                                                    className="w-28 rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-900"
                                                />
                                                <input
                                                    name="stock"
                                                    type="number"
                                                    required
                                                    defaultValue={v.stock}
                                                    className="w-16 rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-900"
                                                />
                                                <label className="flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100">
                                                    <ImagePlus className="h-3.5 w-3.5" />
                                                    {uploadingImage
                                                        ? 'Subiendo...'
                                                        : editVariantImageUrl
                                                            ? 'Nueva foto ✓'
                                                            : 'Cambiar foto'}
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleEditVariantImage}
                                                        className="hidden"
                                                    />
                                                </label>
                                                <button
                                                    type="submit"
                                                    disabled={loading || uploadingImage}
                                                    className="rounded-lg bg-zinc-900 px-3 py-1 text-xs font-bold text-white"
                                                >
                                                    Guardar
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingVariantId(null);
                                                        setEditVariantImageUrl('');
                                                    }}
                                                    className="rounded-lg px-2 py-1 text-xs text-zinc-500 hover:text-zinc-800"
                                                >
                                                    Cancelar
                                                </button>
                                            </form>
                                        ) : (
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-800">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={v.imageUrl}
                                                        alt={v.type}
                                                        className="h-9 w-9 rounded-lg border border-zinc-200 object-cover"
                                                    />
                                                    <span>
                                                        {v.sizeMl}ml • {v.type} ({formatCOP(v.price)})
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs text-zinc-500">Stock:</span>
                                                    <input
                                                        type="number"
                                                        defaultValue={v.stock}
                                                        onBlur={(e) => handleStockUpdate(v.id, Number(e.target.value))}
                                                        className="w-16 rounded-lg border border-zinc-300 px-2 py-1 text-center text-xs font-bold text-zinc-900"
                                                    />
                                                    <button
                                                        onClick={() => {
                                                            setEditingVariantId(v.id);
                                                            setEditVariantImageUrl('');
                                                        }}
                                                        title="Editar presentación"
                                                        className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            handleDeleteVariant(v.id, `${v.sizeMl}ml ${v.type}`)
                                                        }
                                                        title="Eliminar presentación"
                                                        className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* TAB 3: CREAR NUEVO PERFUME */}
            {tab === 'new' && (
                <form
                    onSubmit={handleCreateProduct}
                    className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6"
                >
                    <h2 className="text-lg font-bold text-zinc-900">Agregar Nueva Loción al Catálogo</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <input
                            required
                            placeholder="Marca (Ej: Carolina Herrera)"
                            value={newProd.brand}
                            onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                            className="rounded-xl border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900"
                        />
                        <input
                            required
                            placeholder="Nombre (Ej: 212 VIP Black)"
                            value={newProd.name}
                            onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                            className="rounded-xl border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900"
                        />
                    </div>
                    <textarea
                        required
                        placeholder="Descripción corta del aroma..."
                        value={newProd.description}
                        onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                        className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900"
                    />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                        <input
                            required
                            placeholder="Familia (Ej: Amaderado)"
                            value={newProd.olfactoryFamily}
                            onChange={(e) => setNewProd({ ...newProd, olfactoryFamily: e.target.value })}
                            className="rounded-xl border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900"
                        />
                        <input
                            required
                            placeholder="Notas de Salida"
                            value={newProd.notesTop}
                            onChange={(e) => setNewProd({ ...newProd, notesTop: e.target.value })}
                            className="rounded-xl border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900"
                        />
                        <input
                            required
                            placeholder="Notas de Corazón"
                            value={newProd.notesHeart}
                            onChange={(e) => setNewProd({ ...newProd, notesHeart: e.target.value })}
                            className="rounded-xl border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900"
                        />
                        <input
                            required
                            placeholder="Notas de Fondo"
                            value={newProd.notesBase}
                            onChange={(e) => setNewProd({ ...newProd, notesBase: e.target.value })}
                            className="rounded-xl border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <select
                            value={newProd.gender}
                            onChange={(e) => setNewProd({ ...newProd, gender: e.target.value })}
                            className="rounded-xl border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900"
                        >
                            <option value="Hombre">Hombre</option>
                            <option value="Mujer">Mujer</option>
                            <option value="Unisex">Unisex</option>
                        </select>
                        <input
                            required
                            type="number"
                            placeholder="Mililitros (Ej: 100)"
                            value={newProd.sizeMl}
                            onChange={(e) => setNewProd({ ...newProd, sizeMl: e.target.value })}
                            className="rounded-xl border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900"
                        />
                        <select
                            value={newProd.type}
                            onChange={(e) => setNewProd({ ...newProd, type: e.target.value })}
                            className="rounded-xl border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900"
                        >
                            <option value="Sellado">Sellado</option>
                            <option value="Tester">Tester</option>
                            <option value="Decant">Decant</option>
                        </select>
                        <input
                            required
                            type="number"
                            placeholder="Precio COP (Ej: 380000)"
                            value={newProd.price}
                            onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                            className="rounded-xl border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-zinc-700">
                                Stock inicial (unidades)
                            </label>
                            <input
                                required
                                type="number"
                                placeholder="Stock inicial"
                                value={newProd.stock}
                                onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-zinc-700">
                                Foto del perfume (subir archivo)
                            </label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleNewProductImage}
                                    disabled={uploadingImage}
                                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-1.5 text-sm text-zinc-900 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-900 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white hover:file:bg-zinc-800"
                                />
                                {newProd.imageUrl && (
                                    <img
                                        src={newProd.imageUrl}
                                        alt="Vista previa"
                                        className="h-12 w-12 shrink-0 rounded-lg border border-zinc-200 object-cover"
                                    />
                                )}
                            </div>
                            {uploadingImage && (
                                <p className="mt-1 text-xs font-medium text-amber-600">
                                    Subiendo imagen a Cloudinary...
                                </p>
                            )}
                        </div>
                    </div>

                    <button
                        disabled={loading || uploadingImage}
                        type="submit"
                        className="rounded-xl bg-amber-600 px-6 py-3 text-sm font-bold text-white hover:bg-amber-700 disabled:opacity-50"
                    >
                        {uploadingImage ? 'Esperando imagen...' : 'Publicar Loción'}
                    </button>
                </form>
            )}
        </div>
    );
}