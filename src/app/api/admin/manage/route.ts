import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/app/lib/prisma';

async function isAuthenticated() {
  const cookieStore = await cookies();
  return cookieStore.get('admin_session')?.value === 'authenticated';
}

export async function POST(req: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { action } = body;

    // 1. Actualizar stock rápido de una variante
    if (action === 'UPDATE_STOCK') {
      const { variantId, newStock } = body;
      await prisma.productVariant.update({
        where: { id: variantId },
        data: { stock: Number(newStock) },
      });
      return NextResponse.json({ ok: true });
    }

    // 2. Actualizar estado de pedido y número de guía
    if (action === 'UPDATE_ORDER') {
      const { orderId, status, trackingNumber } = body;
      await prisma.order.update({
        where: { id: orderId },
        data: { status, trackingNumber },
      });
      return NextResponse.json({ ok: true });
    }

    // 3. Crear nuevo perfume con su primera presentación
    if (action === 'CREATE_PRODUCT') {
      const {
        name,
        brand,
        description,
        olfactoryFamily,
        notesTop,
        notesHeart,
        notesBase,
        gender,
        variant,
      } = body;

      const slug = `${brand}-${name}-${Date.now()}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');

      await prisma.product.create({
        data: {
          name,
          brand,
          slug,
          description,
          olfactoryFamily,
          notesTop,
          notesHeart,
          notesBase,
          gender,
          variants: {
            create: {
              sizeMl: Number(variant.sizeMl),
              type: variant.type,
              price: Number(variant.price),
              stock: Number(variant.stock),
              sku: `SKU-${Date.now()}`,
              imageUrl:
                variant.imageUrl ||
                'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80',
            },
          },
        },
      });
      return NextResponse.json({ ok: true });
    }

    // 4. Agregar una nueva presentación a un perfume existente
    if (action === 'ADD_VARIANT') {
      const { productId, sizeMl, type, price, stock, imageUrl } = body;
      await prisma.productVariant.create({
        data: {
          productId,
          sizeMl: Number(sizeMl),
          type,
          price: Number(price),
          stock: Number(stock),
          sku: `SKU-${Date.now()}`,
          imageUrl:
            imageUrl ||
            'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80',
        },
      });
      return NextResponse.json({ ok: true });
    }

    // 5. Editar datos generales de un perfume
    if (action === 'UPDATE_PRODUCT') {
      const {
        productId,
        name,
        brand,
        description,
        olfactoryFamily,
        notesTop,
        notesHeart,
        notesBase,
        gender,
      } = body;

      await prisma.product.update({
        where: { id: productId },
        data: {
          name,
          brand,
          description,
          olfactoryFamily,
          notesTop,
          notesHeart,
          notesBase,
          gender,
        },
      });
      return NextResponse.json({ ok: true });
    }

    // 6. Editar una presentación específica (ml, tipo, precio, stock o foto)
    if (action === 'UPDATE_VARIANT') {
      const { variantId, sizeMl, type, price, stock, imageUrl } = body;
      await prisma.productVariant.update({
        where: { id: variantId },
        data: {
          sizeMl: Number(sizeMl),
          type,
          price: Number(price),
          stock: Number(stock),
          ...(imageUrl ? { imageUrl } : {}),
        },
      });
      return NextResponse.json({ ok: true });
    }

    // 7. Eliminar una presentación específica
    if (action === 'DELETE_VARIANT') {
      const { variantId } = body;
      const hasOrders = await prisma.orderItem.findFirst({
        where: { variantId },
      });

      if (hasOrders) {
        return NextResponse.json(
          { error: 'No se puede eliminar esta presentación porque ya tiene pedidos asociados. Puedes poner su stock en 0.' },
          { status: 400 }
        );
      }

      await prisma.productVariant.delete({
        where: { id: variantId },
      });
      return NextResponse.json({ ok: true });
    }

    // 8. Eliminar un perfume completo (o desactivarlo si tiene ventas históricas)
    if (action === 'DELETE_PRODUCT') {
      const { productId } = body;
      const variants = await prisma.productVariant.findMany({
        where: { productId },
        select: { id: true },
      });
      const variantIds = variants.map((v) => v.id);

      const hasOrders = await prisma.orderItem.findFirst({
        where: { variantId: { in: variantIds } },
      });

      if (hasOrders) {
        // Ocultar de la tienda sin dañar el historial de pedidos
        await prisma.product.update({
          where: { id: productId },
          data: { isActive: false },
        });
        return NextResponse.json({ ok: true, softDeleted: true });
      }

      await prisma.productVariant.deleteMany({
        where: { productId },
      });
      await prisma.product.delete({
        where: { id: productId },
      });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 });
  } catch (error) {
    console.error('Error en admin manage:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}