import { shippingMethodLabel } from "@/lib/shipping-label";
import { NextRequest, NextResponse } from 'next/server';
import { createPaidOrder, getOrderByPayPalId } from '@/lib/data-service';
import { getCheckoutItem } from '@/lib/checkout';
import { alertPaymentIssue, sendOrderConfirmation } from '@/lib/order-email';
import { getShippingQuote } from '@/lib/shipping';
import { formatShippingAddress } from '@/lib/order-address';

const PAYPAL_BASE_URL = process.env.PAYPAL_BASE_URL || 'https://api-m.paypal.com';

async function getAccessToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_SECRET;

  if (!clientId || !secret || clientId.startsWith('YOUR_') || secret.startsWith('YOUR_')) {
    throw new Error('PAYPAL_NOT_CONFIGURED');
  }

  const response = await fetch(`${PAYPAL_BASE_URL}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': 'Basic ' + Buffer.from(`${clientId}:${secret}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!response.ok) {
    console.error('PayPal access token request failed:', response.status);
    throw new Error('PAYPAL_AUTH_FAILED');
  }

  const data = await response.json();
  return data.access_token;
}

export async function POST(request: NextRequest) {
  let capturedOrderId: string | undefined;
  try {
    const body = await request.json();
    const { orderId, productId, quantity = 1 } = body;
    const countryCode = typeof body.countryCode === 'string' ? body.countryCode.trim().toUpperCase() : '';

    if (!orderId) {
      return NextResponse.json(
        { error: 'Missing required field: orderId' },
        { status: 400 }
      );
    }

    // A browser retry must return the original order instead of capturing twice.
    const existingOrder = await getOrderByPayPalId(orderId);
    if (existingOrder) {
      return NextResponse.json({
        success: true,
        status: 'COMPLETED',
        order: existingOrder,
        idempotent: true,
      });
    }

    // Check if PayPal is configured
    const clientId = process.env.PAYPAL_CLIENT_ID;
    const secret = process.env.PAYPAL_SECRET;
    if (!clientId || !secret || clientId.startsWith('YOUR_') || secret.startsWith('YOUR_')) {
      return NextResponse.json({
        configured: false,
        message: 'PayPal is not configured. Please set valid PAYPAL_CLIENT_ID and PAYPAL_SECRET in environment variables.',
      });
    }

    const accessToken = await getAccessToken();

    // Verify the approved order and shipping destination before money is captured.
    const approvedOrderResponse = await fetch(
      `${PAYPAL_BASE_URL}/v2/checkout/orders/${encodeURIComponent(orderId)}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        cache: 'no-store',
      }
    );
    if (!approvedOrderResponse.ok) {
      console.error('PayPal approved order lookup failed:', approvedOrderResponse.status);
      throw new Error('PAYPAL_ORDER_LOOKUP_FAILED');
    }
    const approvedOrder = await approvedOrderResponse.json();
    const approvedUnit = approvedOrder.purchase_units?.[0];
    let approvedMetadata: Record<string, unknown> = {};
    try {
      approvedMetadata = JSON.parse(approvedUnit?.custom_id || '{}') as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: 'Invalid PayPal order metadata' }, { status: 409 });
    }

    const item = await getCheckoutItem(productId, quantity);
    const shipping = await getShippingQuote(item.id, countryCode, item.quantity);
    if (shipping.mode !== 'automatic' || shipping.currency !== item.currency) {
      return NextResponse.json({ error: 'Automatic shipping is unavailable for this order' }, { status: 409 });
    }
    const expectedTotal = (Number(item.total) + shipping.shippingCost).toFixed(2);
    const approvedCountry = approvedUnit?.shipping?.address?.country_code;
    if (
      approvedOrder.status !== 'APPROVED'
      || approvedUnit?.reference_id !== item.id
      || approvedMetadata.productId !== item.id
      || Number(approvedMetadata.quantity) !== item.quantity
      || approvedMetadata.countryCode !== countryCode
      || approvedCountry !== countryCode
      || approvedUnit?.amount?.currency_code !== item.currency
      || approvedUnit?.amount?.value !== expectedTotal
    ) {
      return NextResponse.json(
        { error: 'Approved PayPal order does not match the quoted product or shipping destination' },
        { status: 409 }
      );
    }

    const captureResponse = await fetch(
      `${PAYPAL_BASE_URL}/v2/checkout/orders/${orderId}/capture`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!captureResponse.ok) {
      console.error('PayPal capture failed:', captureResponse.status);
      throw new Error('PAYPAL_CAPTURE_FAILED');
    }

    const captureData = await captureResponse.json();
    if (captureData.status === 'COMPLETED') capturedOrderId = String(approvedOrder.id || orderId);

    const purchaseUnit = captureData.purchase_units?.[0];
    const captured = purchaseUnit?.payments?.captures?.[0]?.amount;
    if (
      captureData.status !== 'COMPLETED' ||
      purchaseUnit?.reference_id !== item.id ||
      captured?.currency_code !== item.currency ||
      captured?.value !== expectedTotal
    ) {
      if (capturedOrderId) await alertPaymentIssue('paypal', capturedOrderId, 'Captured payment mismatch');
      return NextResponse.json({ error: 'Captured payment does not match the order' }, { status: 409 });
    }

    // Extract payer info
    const payer = captureData.payer || {};
    const payerEmail = payer.email_address || null;
    const payerName = payer.name
      ? `${payer.name.given_name || ''} ${payer.name.surname || ''}`.trim()
      : null;
    const delivery = purchaseUnit?.shipping || {};
    const deliveryAddress = delivery.address || {};
    const customerPhone = payer.phone?.phone_number?.national_number || null;
    const shippingAddress = formatShippingAddress({
      name: delivery.name?.full_name || payerName,
      phone: customerPhone,
      line1: deliveryAddress.address_line_1,
      line2: deliveryAddress.address_line_2,
      city: deliveryAddress.admin_area_2,
      state: deliveryAddress.admin_area_1,
      postalCode: deliveryAddress.postal_code,
      country: deliveryAddress.country_code,
    });

    if (!shippingAddress) {
      if (capturedOrderId) await alertPaymentIssue('paypal', capturedOrderId, 'Delivery address missing');
      return NextResponse.json({ error: 'PayPal did not return a delivery address' }, { status: 409 });
    }

    // Save order to database
    let orderRecord;
    let orderWasCreated = false;
    try {
      orderRecord = await createPaidOrder({
        order_id: `ORD-${Date.now()}`,
        product_id: item.id,
        product_name: item.name,
        quantity: item.quantity,
        amount: expectedTotal,
        currency: item.currency,
        payer_email: payerEmail,
        payer_name: payerName,
        paypal_order_id: orderId,
        airwallex_intent_id: null,
        payment_method: 'paypal',
        country: countryCode,
        customer_phone: customerPhone,
        shipping_address: shippingAddress,
        shipping_method: shippingMethodLabel(shipping),
        shipping_cost: shipping.shippingCost.toFixed(2),
        status: 'preparing',
      });
      orderWasCreated = true;
    } catch (writeError) {
      // With the unique PayPal order index, concurrent retries converge here.
      const concurrentOrder = await getOrderByPayPalId(orderId);
      if (!concurrentOrder) throw writeError;
      orderRecord = concurrentOrder;
    }

    capturedOrderId = undefined;
    if (orderWasCreated) {
      await sendOrderConfirmation({
        orderId: orderRecord.order_id,
        productName: item.name,
        quantity: item.quantity,
        amount: expectedTotal,
        currency: item.currency,
        customerEmail: payerEmail,
        paymentMethod: 'paypal',
        shippingMethod: shippingMethodLabel(shipping),
        shippingAddress,
      }).catch(() => alertPaymentIssue('paypal', String(orderId), 'Order saved but confirmation failed'));
    }

    return NextResponse.json({
      success: true,
      status: captureData.status,
      order: orderRecord,
      payer: {
        email: payerEmail,
        name: payerName,
      },
    });
  } catch (error) {
    if (capturedOrderId) await alertPaymentIssue('paypal', capturedOrderId, 'Captured payment not confirmed in orders');
    console.error('Capture order error:', error);
    const message = error instanceof Error ? error.message : 'Failed to capture order';
    if (message === 'PAYPAL_NOT_CONFIGURED') {
      return NextResponse.json(
        { error: 'PayPal is not configured. Please set valid PAYPAL_CLIENT_ID and PAYPAL_SECRET in environment variables.' },
        { status: 400 }
      );
    }
    if (message === 'PAYPAL_AUTH_FAILED') {
      return NextResponse.json(
        { error: 'PayPal is temporarily unavailable' },
        { status: 503 }
      );
    }
    if (message === 'PAYPAL_ORDER_LOOKUP_FAILED') {
      return NextResponse.json(
        { error: 'Unable to verify the approved PayPal order' },
        { status: 502 }
      );
    }
    if (message === 'PRODUCT_NOT_FOUND') {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    if (['PRODUCT_UNAVAILABLE', 'INVALID_CATALOG_PRICE'].includes(message)) {
      return NextResponse.json({ error: 'Product is unavailable' }, { status: 409 });
    }
    if (['INVALID_PRODUCT', 'INVALID_QUANTITY'].includes(message)) {
      return NextResponse.json({ error: 'Invalid checkout request' }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Unable to capture PayPal payment' },
      { status: 502 }
    );
  }
}
