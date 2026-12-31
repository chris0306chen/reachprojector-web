import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/email';
import { orderRecipients } from '@/lib/order-email';

export async function POST() {
  try {
    const sentAt = new Date().toISOString();
    const result = await sendEmail({
      ...orderRecipients(),
      subject: 'REACH PROJECTOR email delivery test',
      html: `<h2>Order notification test</h2><p>Internal delivery check at ${sentAt}. No order was created. No action required.</p>`,
    });
    return NextResponse.json({ success: true, messageId: result.id, sentAt });
  } catch (error) {
    console.error('Email test failed:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Email test failed' },
      { status: 500 }
    );
  }
}
