import { NextResponse } from 'next/server';
import { createInquiry } from '@/lib/data-service';
import { sendEmail } from '@/lib/email';

function escapeHtml(value: string | undefined) {
  return String(value || '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] || character);
}

function sendInquiryNotification(inquiry: {
  name: string;
  email: string;
  company?: string;
  message: string;
  subject?: string;
  inquiry_type?: string;
}, attachment?: { filename: string; content: string }) {
  const toAddress = 'info@reachtronics.com';
  const now = new Date().toLocaleString('en-US', { timeZone: 'Asia/Shanghai' });

  const safe = {
    name: escapeHtml(inquiry.name),
    email: escapeHtml(inquiry.email),
    company: escapeHtml(inquiry.company),
    subject: escapeHtml(inquiry.subject),
    type: escapeHtml(inquiry.inquiry_type || 'general'),
    message: escapeHtml(inquiry.message),
  };
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0F172A; border-bottom: 2px solid #F97316; padding-bottom: 8px;">
        New Inquiry from ${safe.name}
      </h2>
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
        <tr>
          <td style="padding: 8px 12px; background: #f8fafc; font-weight: 600; width: 120px; border: 1px solid #e2e8f0;">Name</td>
          <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${safe.name}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; background: #f8fafc; font-weight: 600; border: 1px solid #e2e8f0;">Email</td>
          <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">
            <a href="mailto:${safe.email}" style="color: #F97316;">${safe.email}</a>
          </td>
        </tr>
        ${inquiry.company ? `
        <tr>
          <td style="padding: 8px 12px; background: #f8fafc; font-weight: 600; border: 1px solid #e2e8f0;">Company</td>
          <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${safe.company}</td>
        </tr>
        ` : ''}
        ${inquiry.subject ? `
        <tr>
          <td style="padding: 8px 12px; background: #f8fafc; font-weight: 600; border: 1px solid #e2e8f0;">Subject</td>
          <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${safe.subject}</td>
        </tr>
        ` : ''}
        <tr>
          <td style="padding: 8px 12px; background: #f8fafc; font-weight: 600; border: 1px solid #e2e8f0;">Type</td>
          <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${safe.type}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; background: #f8fafc; font-weight: 600; border: 1px solid #e2e8f0;">Time</td>
          <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${now}</td>
        </tr>
      </table>
      <div style="margin: 16px 0;">
        <h3 style="color: #0F172A; margin-bottom: 8px;">Message</h3>
        <div style="padding: 12px 16px; background: #f8fafc; border-left: 3px solid #F97316; border-radius: 4px; white-space: pre-wrap;">
${safe.message}
        </div>
      </div>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="font-size: 12px; color: #94a3b8; text-align: center;">
        Sent from REACH PROJECTOR Contact Form
      </p>
    </div>
  `;

  return sendEmail({
    to: toAddress,
    subject: `New Inquiry: ${inquiry.subject || inquiry.name}`,
    html,
    replyTo: inquiry.email,
    attachments: attachment ? [attachment] : undefined,
  });
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type') || '';
    let body: Record<string, unknown>;
    let attachment: { filename: string; content: string } | undefined;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file');
      body = Object.fromEntries(Array.from(formData.entries()).filter(([key]) => key !== 'file').map(([key, value]) => [key, typeof value === 'string' ? value : '']));
      if (file instanceof File && file.size > 0) {
        const allowedTypes = new Set(['application/pdf', 'image/png', 'image/jpeg']);
        if (!allowedTypes.has(file.type)) return NextResponse.json({ error: 'Only PDF, PNG or JPG files are accepted' }, { status: 400 });
        if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: 'File size exceeds 10MB limit' }, { status: 400 });
        attachment = { filename: file.name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 120), content: Buffer.from(await file.arrayBuffer()).toString('base64') };
      }
    } else {
      body = await request.json();
    }

    const { name, email, company, message, subject, inquiry_type, privacyConsent } = body as Record<string, string | undefined>;

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and message are required' },
        { status: 400 }
      );
    }
    if (inquiry_type === 'oem' && privacyConsent !== 'on') {
      return NextResponse.json({ error: 'Privacy consent is required for OEM inquiries' }, { status: 400 });
    }

    const inquiry = await createInquiry({
      name,
      email,
      company,
      message,
      subject,
      inquiry_type,
    });

    // Finish delivery before the serverless request ends; the inquiry is already stored.
    await sendInquiryNotification({ name, email, company, message, subject, inquiry_type }, attachment)
      .catch((err) => console.error('Email notification failed:', err));

    return NextResponse.json({ success: true, data: inquiry }, { status: 201 });
  } catch (error) {
    console.error('Error creating inquiry:', error);
    return NextResponse.json(
      { error: 'Failed to create inquiry' },
      { status: 500 }
    );
  }
}
