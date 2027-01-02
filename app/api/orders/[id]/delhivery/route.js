import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import Order from '@/models/Order';
import Settings from '@/models/Settings';
import { requireAdmin } from '@/lib/apiAuth';
import { resolveDeliveryPartner, DELHIVERY_B2B_DOCS_URL } from '@/lib/deliveryPartner';
import { getDelhiveryConfig, createDelhiveryB2BManifest } from '@/lib/delhivery';

// GET /api/orders/[id]/delhivery -> checks configuration + eligibility for this order
export const GET = requireAdmin(async (req, { params }) => {
  await dbConnect();
  const { id } = await params;
  const [order, settings] = await Promise.all([
    Order.findById(id).select('shippingAddress courier').lean(),
    Settings.findOne({ key: 'global' }).lean(),
  ]);
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

  const partner = resolveDeliveryPartner(order.shippingAddress?.state, order.shippingAddress?.country, settings);
  const cfg = getDelhiveryConfig();

  return NextResponse.json({
    partner,
    configured: cfg.configured,
    eligible: Boolean(partner?.isDelhivery),
    docsUrl: settings?.deliveryPartners?.otherStatesDocsUrl || DELHIVERY_B2B_DOCS_URL,
  });
});

// POST /api/orders/[id]/delhivery -> creates a Delhivery B2B manifest shipment
export const POST = requireAdmin(async (req, { params }) => {
  await dbConnect();
  const { id } = await params;
  const [order, settings] = await Promise.all([
    Order.findById(id),
    Settings.findOne({ key: 'global' }).lean(),
  ]);
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

  const partner = resolveDeliveryPartner(order.shippingAddress?.state, order.shippingAddress?.country, settings);
  if (!partner?.isDelhivery) {
    return NextResponse.json(
      { error: `This order is assigned to ${partner?.partner || 'ST Courier'} (${order.shippingAddress?.state || 'Tamil Nadu'}).` },
      { status: 400 }
    );
  }

  try {
    const result = await createDelhiveryB2BManifest(order);
    order.courier = {
      partner: partner.partner || 'Delhivery B2B',
      awbNumber: result.awbNumber || order.courier?.awbNumber || '',
      trackingId: result.trackingUrl || order.courier?.trackingId || '',
    };
    await order.save();
    return NextResponse.json({ ok: true, order, shipment: result });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Delhivery B2B request failed' }, { status: 400 });
  }
});
