import { NextResponse } from 'next/server';
import { MercadoPagoConfig, Preference } from 'mercadopago';
import { prisma } from '@/app/lib/prisma';

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN!,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { customer, items } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'El carrito está vacío' }, { status: 400 });
    }

    // 1. Validar variantes, precios y stock real en PostgreSQL
    const variantIds = items.map((i: any) => i.variantId);
    const dbVariants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: { product: true },
    });

    let totalAmount = 0;
    const orderItemsData: { variantId: string; quantity: number; unitPrice: number }[] = [];
    const mpItems: any[] = [];

    for (const item of items) {
      const dbVariant = dbVariants.find((v) => v.id === item.variantId);

      if (!dbVariant) {
        return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 });
      }
      if (dbVariant.stock < item.quantity) {
        return NextResponse.json(
          { error: `Stock insuficiente para ${dbVariant.product.name} (${dbVariant.sizeMl}ml)` },
          { status: 400 }
        );
      }

      totalAmount += dbVariant.price * item.quantity;

      orderItemsData.push({
        variantId: dbVariant.id,
        quantity: item.quantity,
        unitPrice: dbVariant.price,
      });

      mpItems.push({
        id: dbVariant.sku,
        title: `${dbVariant.product.brand} - ${dbVariant.product.name} (${dbVariant.sizeMl}ml ${dbVariant.type})`,
        quantity: item.quantity,
        unit_price: dbVariant.price,
        currency_id: 'COP',
      });
    }

    // 2. Crear la orden en BD en estado PENDING
    const reference = `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const order = await prisma.order.create({
      data: {
        reference,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        customerDoc: customer.doc,
        shippingAddress: customer.address,
        city: customer.city,
        department: customer.department,
        totalAmount,
        status: 'PENDING',
        paymentProvider: 'MERCADOPAGO',
        items: {
          create: orderItemsData,
        },
      },
    });

    // 3. Crear Preferencia en Mercado Pago Checkout Pro
    const preference = new Preference(client);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

    const mpResponse = await preference.create({
      body: {
        items: mpItems,
        payer: {
          name: customer.name,
          email: customer.email,
          identification: {
            type: 'CC',
            number: customer.doc,
          },
        },
        external_reference: order.reference,
        back_urls: {
          success: `${appUrl}/checkout/resultado?status=success&ref=${order.reference}`,
          failure: `${appUrl}/checkout/resultado?status=failure&ref=${order.reference}`,
          pending: `${appUrl}/checkout/resultado?status=pending&ref=${order.reference}`,
        },
        auto_return: 'approved',
        notification_url: `${appUrl}/api/webhooks/mercadopago`,
      },
    });

    return NextResponse.json({
      checkoutUrl: mpResponse.init_point,
      reference: order.reference,
    });
  } catch (error) {
    console.error('Error creando preferencia de Mercado Pago:', error);
    return NextResponse.json({ error: 'Error al iniciar el pago' }, { status: 500 });
  }
}