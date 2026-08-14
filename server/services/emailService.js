const { Resend } = require('resend');

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM = process.env.EMAIL_FROM || 'Northstar Support <support@northstar-demo.com>';

// Graceful no-op when Resend isn't configured
async function send(options) {
  if (!resend) {
    console.log(`[Email skipped — no RESEND_API_KEY] To: ${options.to} | Subject: ${options.subject}`);
    return { id: 'dev-noop', skipped: true };
  }
  try {
    const result = await resend.emails.send({ from: FROM, ...options });
    console.log(`[Email sent] id=${result.data?.id} to=${options.to}`);
    return result;
  } catch (err) {
    // Never crash the request because of email failure
    console.error('[Email error]', err.message);
    return { error: err.message };
  }
}

exports.sendReturnConfirmation = (order, returnRecord, refNumber) => send({
  to: order.customer_email,
  subject: `Return Request Confirmed — ${refNumber}`,
  html: `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1f2328">
      <div style="background:#173F5F;padding:24px 32px;border-radius:8px 8px 0 0">
        <h1 style="color:#fff;margin:0;font-size:20px">Northstar Retail Co.</h1>
        <p style="color:#93c5fd;margin:4px 0 0;font-size:13px">Support Center</p>
      </div>
      <div style="border:1px solid #e5e7eb;border-top:none;padding:32px;border-radius:0 0 8px 8px">
        <h2 style="margin-top:0;font-size:18px;color:#173F5F">Return Request Submitted ✓</h2>
        <p>Hi ${order.customer_name},</p>
        <p>We've received your return request. Here are the details:</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0">
          <tr style="background:#f7f9fc"><td style="padding:10px 12px;font-size:13px;color:#57606a;font-weight:600;width:40%">Reference</td><td style="padding:10px 12px;font-size:14px;font-weight:700;color:#173F5F">${refNumber}</td></tr>
          <tr><td style="padding:10px 12px;font-size:13px;color:#57606a;font-weight:600">Order</td><td style="padding:10px 12px;font-size:14px">${order.order_number}</td></tr>
          <tr style="background:#f7f9fc"><td style="padding:10px 12px;font-size:13px;color:#57606a;font-weight:600">Product</td><td style="padding:10px 12px;font-size:14px">${returnRecord.product_name}</td></tr>
          <tr><td style="padding:10px 12px;font-size:13px;color:#57606a;font-weight:600">Reason</td><td style="padding:10px 12px;font-size:14px">${returnRecord.reason}</td></tr>
        </table>
        <p style="font-size:14px;color:#57606a">We'll send further instructions, including a prepaid return label, within <strong>1 business day</strong>.</p>
        <p style="font-size:14px;color:#57606a">Once we receive your item, your refund will be processed within <strong>3–5 business days</strong>.</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0">
        <p style="font-size:12px;color:#8b949e">Questions? Reply to this email or visit <a href="https://northstar-demo.com/help" style="color:#20639B">our support center</a>.</p>
      </div>
    </div>
  `
});

exports.sendVerificationConfirmation = (order) => send({
  to: order.customer_email,
  subject: `Order ${order.order_number} — Identity Verified`,
  html: `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1f2328">
      <div style="background:#173F5F;padding:24px 32px;border-radius:8px 8px 0 0">
        <h1 style="color:#fff;margin:0;font-size:20px">Northstar Retail Co.</h1>
        <p style="color:#93c5fd;margin:4px 0 0;font-size:13px">Support Center</p>
      </div>
      <div style="border:1px solid #e5e7eb;border-top:none;padding:32px;border-radius:0 0 8px 8px">
        <h2 style="margin-top:0;font-size:18px;color:#173F5F">You've accessed your order ✓</h2>
        <p>Hi ${order.customer_name},</p>
        <p>Your identity was just verified to view order <strong>${order.order_number}</strong> on the Northstar Support Center.</p>
        <p style="font-size:14px;color:#57606a">If you did not do this, please <a href="https://northstar-demo.com/help" style="color:#20639B">contact our support team</a> immediately.</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0">
        <p style="font-size:12px;color:#8b949e">This is an automated security notification.</p>
      </div>
    </div>
  `
});
