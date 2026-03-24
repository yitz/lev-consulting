/**
 * Contact Form API Endpoint
 *
 * Vercel serverless function.
 * Receives contact form submissions and forwards via Resend.
 *
 * Environment variables needed:
 * - RESEND_API_KEY: Resend API key for email delivery
 * - CONTACT_FORWARD_EMAIL: Email to forward leads to
 */

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const data = req.body;

    // Validate required fields
    if (!data.full_name || !data.email || !data.message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Sanitize inputs
    const sanitized = {
      full_name: String(data.full_name).slice(0, 100).trim(),
      email: String(data.email).slice(0, 100).trim(),
      phone: data.phone ? String(data.phone).slice(0, 20).trim() : '',
      facility_name: data.facility_name ? String(data.facility_name).slice(0, 100).trim() : '',
      num_facilities: data.num_facilities ? String(data.num_facilities).slice(0, 10).trim() : '',
      service_interest: data.service_interest ? String(data.service_interest).slice(0, 50).trim() : '',
      message: String(data.message).slice(0, 2000).trim(),
      timestamp: new Date().toISOString(),
    };

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(sanitized.email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    const resendKey = process.env.RESEND_API_KEY;
    const forwardEmail = process.env.CONTACT_FORWARD_EMAIL;

    if (!resendKey || !forwardEmail) {
      console.error('Missing RESEND_API_KEY or CONTACT_FORWARD_EMAIL');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    const serviceLabels = {
      'audit-review': 'Audit & Financial Review',
      'reporting': 'Reporting & Investor Presentations',
      'optimization': 'Cost & Revenue Optimization',
      'compliance': 'Bank Compliance & Loan Monitoring',
      'full-cfo': 'Full CFO Services',
      'not-sure': 'Not Sure Yet',
    };

    const serviceDisplay = serviceLabels[sanitized.service_interest] || sanitized.service_interest || 'Not specified';

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Lev Consulting <info@levconsultingllc.com>',
        to: forwardEmail,
        reply_to: sanitized.email,
        subject: `New Consultation Request: ${sanitized.full_name}${sanitized.facility_name ? ' — ' + sanitized.facility_name : ''}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px;">
            <h2 style="color: #0D1117; border-bottom: 2px solid #2FBF71; padding-bottom: 8px;">New Contact Form Submission</h2>
            <table style="border-collapse: collapse; width: 100%;">
              <tr><td style="padding: 10px; border: 1px solid #e0e0e0; font-weight: bold; width: 160px;">Name</td><td style="padding: 10px; border: 1px solid #e0e0e0;">${sanitized.full_name}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #e0e0e0; font-weight: bold;">Email</td><td style="padding: 10px; border: 1px solid #e0e0e0;"><a href="mailto:${sanitized.email}">${sanitized.email}</a></td></tr>
              <tr><td style="padding: 10px; border: 1px solid #e0e0e0; font-weight: bold;">Phone</td><td style="padding: 10px; border: 1px solid #e0e0e0;">${sanitized.phone ? '<a href="tel:' + sanitized.phone + '">' + sanitized.phone + '</a>' : 'Not provided'}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #e0e0e0; font-weight: bold;">Facility</td><td style="padding: 10px; border: 1px solid #e0e0e0;">${sanitized.facility_name || 'Not provided'}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #e0e0e0; font-weight: bold;"># Facilities</td><td style="padding: 10px; border: 1px solid #e0e0e0;">${sanitized.num_facilities || 'Not specified'}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #e0e0e0; font-weight: bold;">Service Interest</td><td style="padding: 10px; border: 1px solid #e0e0e0;">${serviceDisplay}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #e0e0e0; font-weight: bold;">Message</td><td style="padding: 10px; border: 1px solid #e0e0e0;">${sanitized.message.replace(/\n/g, '<br>')}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #e0e0e0; font-weight: bold;">Submitted</td><td style="padding: 10px; border: 1px solid #e0e0e0;">${sanitized.timestamp}</td></tr>
            </table>
            <p style="margin-top: 16px; color: #666; font-size: 13px;">Source: lev-consulting.vercel.app</p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Resend error:', error);
      return res.status(500).json({ error: 'Failed to send email' });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Contact form error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
