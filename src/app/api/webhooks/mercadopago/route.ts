import { NextResponse } from 'next/server';
import { MercadoPagoConfig, Payment } from 'mercadopago';
import { prisma } from '@/app/lib/prisma';

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN!,
});

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const body = await req.json().catch(() => ({}));

    const topic = url.searchParams.get('topic') || url.searchParams.get('type') || body.type;
    const paymentId = url.searchParams.get('data.id') || url.searchParams.get('id') || body?.data?.id;

    if (topic === 'payment' && paymentId) {
      const paymentClient = new Payment(client);
      const paymentInfo = await paymentClient.get({ id: paymentId });

      const reference = paymentInfo.external_reference;
      const status = paymentInfo.status;

      if (status === 'approved' && reference) {
        const order = await prisma.order.findUnique({
          where: { reference },
          include: { items: true },
        });

        if (order && order.status === 'PENDING') {
          await prisma.$transaction(async (tx) => {
            await tx.order.update({
              where: { id: order.id },
              data: {
                status: 'PAID',
                transactionId: String(paymentId),
              },
            });

            for (const item of order.items) {
              await tx.productVariant.update({
                where: { id: item.variantId },
                data: {
                  stock: {
                    decrement: item.quantity,
                  },
                },
              });
            }
          });
        }
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('Error en webhook Mercado Pago:', error);
    return NextResponse.json({ error: 'Error procesando notificación' }, { status: 500 });
  }
}