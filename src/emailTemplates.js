// Email templates for GeeLark Flows.
//
// Every message shares one light, table-based layout so the emails match the
// storefront (cream page, white card, teal brand) and render in Gmail, Outlook,
// and Apple Mail. Styles are inline because many clients strip <style> blocks;
// the small <style> block only adds dark-mode and narrow-screen refinements.
// Each renderer returns { html, text } so every message also has a plain-text part.

const SITE = 'https://geelarkflows.com';
const SUPPORT_EMAIL = 'support@geelarkflows.com';
const LOGO_URL = `${SITE}/email-logo.png`;

const COLOR = {
  page: '#F3F2EC',
  card: '#FFFFFF',
  border: '#E4E2D9',
  text: '#17201B',
  muted: '#5A665F',
  brand: '#0F6B5C',
  panel: '#F6F8F5',
  panelBorder: '#E1E7E0',
};

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace";

export function esc(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const usd = (amount) => `$${Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/* ---------- building blocks ---------- */

function paragraph(html, { muted = false, size = 15, after = 16 } = {}) {
  return `<p class="${muted ? 'muted' : 'txt'}" style="margin:0 0 ${after}px 0;font-size:${size}px;line-height:1.65;color:${muted ? COLOR.muted : COLOR.text};">${html}</p>`;
}

function heading(text) {
  return `<h1 class="txt" style="margin:0 0 14px 0;font-size:24px;line-height:1.25;font-weight:700;letter-spacing:-0.01em;color:${COLOR.text};">${esc(text)}</h1>`;
}

function subheading(text) {
  return `<h2 class="txt" style="margin:28px 0 8px 0;font-size:15px;line-height:1.4;font-weight:700;color:${COLOR.text};">${esc(text)}</h2>`;
}

function panel(innerHtml, { after = 20 } = {}) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 ${after}px 0;"><tr><td class="panel" style="background-color:${COLOR.panel};border:1px solid ${COLOR.panelBorder};border-radius:10px;padding:16px 18px;">${innerHtml}</td></tr></table>`;
}

function button(href, label, { secondary = false } = {}) {
  const bg = secondary ? COLOR.card : COLOR.brand;
  const fg = secondary ? COLOR.brand : '#FFFFFF';
  const border = `1px solid ${COLOR.brand}`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 12px 0;"><tr><td bgcolor="${bg}" style="border-radius:8px;border:${border};"><a href="${esc(href)}" style="display:inline-block;padding:12px 20px;font-family:${FONT};font-size:14px;font-weight:600;line-height:1.2;color:${fg};text-decoration:none;border-radius:8px;">${esc(label)}</a></td></tr></table>`;
}

// Label / value rows. Values are passed as ready-made HTML so callers can escape or style them.
function detailRows(rows) {
  const body = rows
    .filter((row) => row && row.value !== undefined && row.value !== null && row.value !== '')
    .map((row) => `<tr><td class="muted" valign="top" style="padding:5px 16px 5px 0;font-size:13px;line-height:1.5;color:${COLOR.muted};white-space:nowrap;">${esc(row.label)}</td><td class="txt" valign="top" align="right" style="padding:5px 0;font-size:13px;line-height:1.5;color:${COLOR.text};text-align:right;word-break:break-word;">${row.value}</td></tr>`)
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${body}</table>`;
}

function mono(value) {
  return `<span style="font-family:${MONO};font-size:12.5px;">${esc(value)}</span>`;
}

function link(href, label) {
  return `<a class="lnk" href="${esc(href)}" style="color:${COLOR.brand};text-decoration:underline;">${esc(label)}</a>`;
}

function codeBlock(label, code, note) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px 0;"><tr><td class="panel" align="center" style="background-color:${COLOR.panel};border:1px dashed ${COLOR.brand};border-radius:10px;padding:18px;">
    <div class="muted" style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:${COLOR.muted};margin-bottom:6px;">${esc(label)}</div>
    <div class="txt" style="font-family:${MONO};font-size:24px;font-weight:700;letter-spacing:0.04em;color:${COLOR.text};word-break:break-all;">${esc(code)}</div>
    ${note ? `<div class="muted" style="font-size:12px;color:${COLOR.muted};margin-top:6px;">${esc(note)}</div>` : ''}
  </td></tr></table>`;
}

function rule() {
  return `<div class="rule" style="border-top:1px solid ${COLOR.border};margin:24px 0;line-height:0;font-size:0;">&nbsp;</div>`;
}

/* ---------- shared layout ---------- */

function layout({ title, preheader = '', headerLabel = '', bodyHtml, footerNote = '', internal = false }) {
  const footerLinks = internal
    ? ''
    : `<div style="margin-top:8px;">${link(`${SITE}/terms`, 'Terms')} &nbsp;·&nbsp; ${link(`${SITE}/privacy`, 'Privacy')} &nbsp;·&nbsp; ${link(`${SITE}/refund-policy`, 'Refund policy')} &nbsp;·&nbsp; ${link(`mailto:${SUPPORT_EMAIL}`, SUPPORT_EMAIL)}</div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="color-scheme" content="light dark" />
<meta name="supported-color-schemes" content="light dark" />
<title>${esc(title)}</title>
<style>
  @media (prefers-color-scheme: dark) {
    .page { background-color: #0F1411 !important; }
    .card { background-color: #171D19 !important; border-color: #2A332D !important; }
    .panel { background-color: #1E2620 !important; border-color: #2A332D !important; }
    .txt { color: #EAEFEA !important; }
    .muted { color: #A5B0A8 !important; }
    .rule { border-color: #2A332D !important; }
    .bd { border-color: #2A332D !important; }
    .lnk { color: #5FD1B8 !important; }
  }
  @media only screen and (max-width: 620px) {
    .px { padding-left: 20px !important; padding-right: 20px !important; }
  }
</style>
</head>
<body class="page" style="margin:0;padding:0;background-color:${COLOR.page};font-family:${FONT};-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${esc(preheader)}</div>
<table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${COLOR.page};">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:${COLOR.card};border:1px solid ${COLOR.border};border-radius:12px;">
    <tr><td class="px bd" style="padding:22px 32px;border-bottom:1px solid ${COLOR.border};">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle" style="font-family:${FONT};">
          <img src="${LOGO_URL}" width="30" height="30" alt="" style="display:inline-block;vertical-align:middle;border:0;border-radius:7px;" />
          <span class="txt" style="display:inline-block;vertical-align:middle;margin-left:10px;font-size:17px;font-weight:700;letter-spacing:-0.01em;color:${COLOR.text};">GeeLark Flows</span>
        </td>
        <td valign="middle" align="right" class="muted" style="font-size:12px;color:${COLOR.muted};">${esc(headerLabel)}</td>
      </tr></table>
    </td></tr>
    <tr><td class="px" style="padding:30px 32px 28px 32px;font-family:${FONT};">
      ${bodyHtml}
    </td></tr>
    <tr><td class="px panel bd" style="padding:18px 32px;background-color:${COLOR.panel};border-top:1px solid ${COLOR.border};border-radius:0 0 12px 12px;font-family:${FONT};font-size:12px;line-height:1.6;color:${COLOR.muted};">
      ${footerNote ? `<div class="muted" style="margin-bottom:8px;color:${COLOR.muted};">${footerNote}</div>` : ''}
      <div class="muted" style="color:${COLOR.muted};">GeeLark Flows &nbsp;·&nbsp; ${link(SITE, 'geelarkflows.com')}</div>
      ${footerLinks}
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

/* ---------- 1. Support reply (admin inbox → customer) ---------- */

export function renderSupportReplyEmail({ customerName = '', adminMessage = '', orderId = null }) {
  const name = String(customerName || '').trim();
  const greeting = name ? `Hi ${esc(name)},` : 'Hello,';
  const messageHtml = esc(adminMessage).replace(/\r\n/g, '\n').replace(/\n/g, '<br />');

  const bodyHtml = [
    paragraph(greeting),
    paragraph(messageHtml, { after: 22 }),
    orderId
      ? panel(detailRows([{ label: 'Regarding order', value: mono(`#${orderId}`) }]), { after: 22 })
      : '',
    paragraph(`Kind regards,<br /><strong>GeeLark Flows Support</strong><br />${link(`mailto:${SUPPORT_EMAIL}`, SUPPORT_EMAIL)}`, { size: 14, after: 0 }),
  ].join('');

  const html = layout({
    title: 'GeeLark Flows Support',
    preheader: String(adminMessage).replace(/\s+/g, ' ').slice(0, 110),
    headerLabel: 'Support',
    bodyHtml,
    footerNote: 'Reply to this email to continue the conversation.',
  });

  const text = `${name ? `Hi ${name},` : 'Hello,'}

${adminMessage}

${orderId ? `Regarding order #${orderId}\n\n` : ''}Kind regards,
GeeLark Flows Support
${SUPPORT_EMAIL}
${SITE}

Reply to this email to continue the conversation.
`;
  return { html, text };
}

/* ---------- 2. Payment confirmation ---------- */

export function renderPaymentConfirmationEmail({
  orderId,
  customerEmail,
  networkLabel,
  items = [],
  deliveryMethod = 'download_package',
  workflowSubtotal = 0,
  setupFee = 0,
  couponCode = null,
  couponDiscount = 0,
  totalUsd = 0,
}) {
  const isSetup = deliveryMethod === 'geelark_setup';
  const deliveryLabel = isSetup ? 'GeeLark account setup' : 'Downloadable package';
  const setupFeeDisplay = isSetup ? (Number(setupFee) === 0 ? 'Free' : usd(setupFee)) : 'Included';
  const network = networkLabel || 'TRC-20';

  const nextSteps = isSetup
    ? 'Our team will contact you within 24 hours to coordinate the setup on your GeeLark account. You do not need to share your GeeLark credentials at checkout; any configuration details are collected separately in a one-to-one conversation.'
    : 'Your workflow package will be prepared and sent to this email address within 24 hours.';

  const itemRows = items.map((item) => `<tr>
      <td class="txt bd" valign="top" style="padding:9px 12px 9px 0;font-size:14px;line-height:1.45;color:${COLOR.text};border-bottom:1px solid ${COLOR.panelBorder};">${esc(item.title)}<div class="muted" style="font-size:12px;color:${COLOR.muted};">${esc(item.platform || 'GeeLark')}</div></td>
      <td class="txt bd" valign="top" align="right" style="padding:9px 0;font-size:14px;color:${COLOR.text};border-bottom:1px solid ${COLOR.panelBorder};white-space:nowrap;">${usd(item.price)}</td>
    </tr>`).join('');

  const totals = detailRows([
    { label: 'Workflow subtotal', value: usd(workflowSubtotal) },
    { label: 'Delivery / setup', value: esc(setupFeeDisplay) },
    couponCode && Number(couponDiscount) > 0
      ? { label: `Coupon ${couponCode}`, value: `&minus;${usd(couponDiscount)}` }
      : null,
  ]);

  const bodyHtml = [
    heading('Payment confirmed'),
    paragraph('Thank you for your order. Your USDT payment has been confirmed on the blockchain and your order is now being prepared.', { after: 22 }),
    panel(detailRows([
      { label: 'Order ID', value: mono(`#${orderId}`) },
      { label: 'Payment', value: `USDT (${esc(network)})` },
      { label: 'Delivery', value: esc(deliveryLabel) },
      { label: 'Email', value: esc(customerEmail) },
    ])),
    subheading('Your order'),
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 10px 0;">${itemRows}</table>`,
    totals,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="txt bd" style="padding:12px 0 0 0;font-size:15px;font-weight:700;color:${COLOR.text};border-top:1px solid ${COLOR.border};">Total paid</td><td class="txt bd" align="right" style="padding:12px 0 0 0;font-size:15px;font-weight:700;color:${COLOR.text};border-top:1px solid ${COLOR.border};">${usd(totalUsd)} USD</td></tr></table>`,
    subheading('What happens next'),
    paragraph(esc(nextSteps), { after: 8 }),
    rule(),
    paragraph(`Questions about this order? Reply to this email or write to ${link(`mailto:${SUPPORT_EMAIL}`, SUPPORT_EMAIL)} and include your order ID.`, { muted: true, size: 13, after: 0 }),
  ].join('');

  const html = layout({
    title: `Payment confirmed — Order #${orderId}`,
    preheader: `Your USDT payment for order #${orderId} is confirmed.`,
    headerLabel: 'Order receipt',
    bodyHtml,
  });

  const lines = items.map((item) => `  - ${item.title} (${item.platform || 'GeeLark'}): ${usd(item.price)}`).join('\n');
  const text = `Payment confirmed

Thank you for your order. Your USDT payment has been confirmed on the blockchain and your order is now being prepared.

Order ID: #${orderId}
Payment: USDT (${network})
Delivery: ${deliveryLabel}
Email: ${customerEmail}

Your order
${lines}

Workflow subtotal: ${usd(workflowSubtotal)}
Delivery / setup: ${setupFeeDisplay}
${couponCode && Number(couponDiscount) > 0 ? `Coupon ${couponCode}: -${usd(couponDiscount)}\n` : ''}Total paid: ${usd(totalUsd)} USD

What happens next
${nextSteps}

Questions about this order? Reply to this email or write to ${SUPPORT_EMAIL} and include your order ID.

GeeLark Flows - ${SITE}
`;
  return { html, text };
}

/* ---------- 3. Fulfillment (download links or setup onboarding) ---------- */

export function renderFulfillmentEmail({ orderId, networkLabel, items = [], downloadLinks = [], deliveryMethod = 'download_package' }) {
  const isSetup = deliveryMethod === 'geelark_setup';
  const network = networkLabel || 'TRC-20';
  const title = isSetup ? 'Your GeeLark setup has started' : 'Your flows are ready to download';
  const intro = isSetup
    ? 'Your setup request is now in progress. Our team will contact you with the secure onboarding steps.'
    : 'Your purchased flows are available through the private links below.';

  const itemList = items
    .map((item) => `<li class="txt" style="margin:0 0 6px 0;color:${COLOR.text};">${esc(item.title)} <span class="muted" style="color:${COLOR.muted};">(${esc(item.platform || 'GeeLark')})</span></li>`)
    .join('');

  const buttons = downloadLinks.map((entry) => button(entry.url, `Download ${entry.title}`)).join('');

  const bodyHtml = [
    heading(title),
    paragraph(esc(intro), { after: 22 }),
    panel(`${detailRows([
      { label: 'Order ID', value: mono(`#${orderId}`) },
      { label: 'Payment', value: `USDT (${esc(network)})` },
    ])}<ul style="margin:12px 0 0 0;padding-left:18px;font-size:14px;line-height:1.5;">${itemList}</ul>`),
    isSetup ? '' : buttons,
    isSetup
      ? ''
      : paragraph('These links are private and expire after seven days. The flows stay reusable after you download them, so keep the files somewhere safe.', { muted: true, size: 13, after: 0 }),
    rule(),
    paragraph(`Need help with setup or have a question? Reply to this email or write to ${link(`mailto:${SUPPORT_EMAIL}`, SUPPORT_EMAIL)}.`, { muted: true, size: 13, after: 0 }),
  ].join('');

  const html = layout({
    title,
    preheader: isSetup ? `We have started your setup for order #${orderId}.` : `Your private download links for order #${orderId}.`,
    headerLabel: 'Delivery',
    bodyHtml,
  });

  const linkLines = downloadLinks.map((entry) => `  ${entry.title}: ${entry.url}`).join('\n');
  const text = `${title}

${intro}

Order ID: #${orderId}
Payment: USDT (${network})
${items.map((item) => `  - ${item.title} (${item.platform || 'GeeLark'})`).join('\n')}

${isSetup ? '' : `Downloads\n${linkLines}\n\nThese links are private and expire after seven days. The flows stay reusable after you download them.\n\n`}Need help? Reply to this email or write to ${SUPPORT_EMAIL}.

GeeLark Flows - ${SITE}
`;
  return { html, text };
}

/* ---------- 4. Free preview + welcome code (lead magnet) ---------- */

export function renderLeadWelcomeEmail({
  product,
  couponCode,
  couponExpiresAt,
  shareUrl,
  unsubscribeUrl,
  marketingConsent,
}) {
  const previewTitle = product ? product.title : 'GeeLark Flow Starter Preview';
  const productUrl = product ? `${SITE}/flows/${encodeURIComponent(product.id)}/` : `${SITE}/#catalog`;
  const features = product?.features?.length
    ? product.features
    : ['Choose the correct workflow for your operation', 'Confirm required inputs before purchase', 'Understand delivery, reuse, and support'];
  const expiryDisplay = new Date(couponExpiresAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const demoSubject = encodeURIComponent(`Free demo call request — ${previewTitle}`);
  const demoBody = encodeURIComponent(`Hi GeeLark Flows,\n\nI reviewed the automatic preview for ${previewTitle} and would like a free demo call.\n\nMy platform/account volume: `);
  const demoHref = `mailto:${SUPPORT_EMAIL}?subject=${demoSubject}&body=${demoBody}`;

  const featureItems = features
    .map((feature) => `<li class="txt" style="margin:0 0 6px 0;color:${COLOR.text};">${esc(feature)}</li>`)
    .join('');

  const consentLine = marketingConsent
    ? 'You also opted into occasional GeeLark Flows product updates and offers.'
    : 'You requested this preview email; you were not added to optional marketing.';

  const bodyHtml = [
    `<div class="muted" style="margin:0 0 10px 0;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:${COLOR.muted};">This email is automatic</div>`,
    heading('Your free workflow preview'),
    paragraph(`You requested this automatic, no-cost preview of <strong>${esc(previewTitle)}</strong>. It gives you the useful scope first; it is not a personalized demo or sales call. No purchase is required.`, { after: 22 }),
    panel(`<div class="txt" style="font-size:14px;font-weight:700;margin-bottom:8px;color:${COLOR.text};">Preview scope</div><ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.5;">${featureItems}</ul>${product?.delivery ? `<p class="muted" style="margin:12px 0 0 0;font-size:13px;line-height:1.55;color:${COLOR.muted};"><strong>Delivery:</strong> ${esc(product.delivery)}</p>` : ''}`),
    codeBlock('Your personal 10% welcome code', couponCode, `One use on workflow prices. Expires ${expiryDisplay}.`),
    button(productUrl, product ? 'View this workflow' : 'Browse the catalog'),
    rule(),
    subheading('Request a free demo call'),
    paragraph('A real person can walk through the flow and answer fit questions. Nothing is booked automatically — reply only if you want the call.', { muted: true, size: 14, after: 14 }),
    button(demoHref, 'Reply to request a demo', { secondary: true }),
    rule(),
    subheading('Refer a friend, earn 10%'),
    paragraph('Share the link below. Your friend receives their own welcome code after requesting a preview. After their first order is confirmed, we email you a one-use 10% reward code. Rewards are discounts, not cash.', { muted: true, size: 14, after: 10 }),
    `<p style="margin:0 0 10px 0;font-size:12.5px;line-height:1.5;word-break:break-all;">${link(shareUrl, shareUrl)}</p>`,
    paragraph('If you recommend GeeLark Flows publicly, clearly state that you may earn a discount.', { muted: true, size: 12, after: 0 }),
  ].join('');

  const html = layout({
    title: `Your ${previewTitle} preview`,
    preheader: `Your free preview of ${previewTitle} and a personal 10% welcome code.`,
    headerLabel: 'Free preview',
    bodyHtml,
    footerNote: `${esc(consentLine)} ${link(unsubscribeUrl, 'Manage email preferences')}`,
  });

  const text = `THIS EMAIL IS AUTOMATIC

Your free workflow preview

You requested this automatic, no-cost preview of ${previewTitle}. It gives you the useful scope first; it is not a personalized demo or sales call. No purchase is required.

Preview scope
${features.map((feature) => `  - ${feature}`).join('\n')}
${product?.delivery ? `Delivery: ${product.delivery}\n` : ''}
Your personal 10% welcome code: ${couponCode}
One use on workflow prices. Expires ${expiryDisplay}.

${product ? 'View this workflow' : 'Browse the catalog'}: ${productUrl}

Request a free demo call
A real person can walk through the flow and answer fit questions. Nothing is booked automatically - reply only if you want the call: ${SUPPORT_EMAIL}

Refer a friend, earn 10%
Share this link: ${shareUrl}
Your friend receives their own welcome code after requesting a preview. After their first order is confirmed, we email you a one-use 10% reward code. Rewards are discounts, not cash. If you recommend GeeLark Flows publicly, clearly state that you may earn a discount.

${consentLine}
Manage email preferences: ${unsubscribeUrl}
`;
  return { html, text };
}

/* ---------- 5. Internal: new free-preview lead ---------- */

export function renderLeadInternalEmail({ email, interests = [], referredByCode, marketingConsent }) {
  const interest = interests.join(', ') || 'Help choosing a workflow';
  const bodyHtml = [
    heading('Free preview requested'),
    panel(detailRows([
      { label: 'Email', value: link(`mailto:${email}`, email) },
      { label: 'Interest', value: esc(interest) },
      { label: 'Marketing consent', value: marketingConsent ? 'Yes' : 'No' },
      { label: 'Referred by', value: esc(referredByCode || 'None') },
    ])),
    paragraph('This customer requested an automatic preview, not a call. Do not assume call interest or send a generic sales message. Respond personally only if they reply requesting the free demo call or asking a question. The preview, personal welcome code, and referral link were generated automatically.', { muted: true, size: 13, after: 0 }),
  ].join('');

  const html = layout({
    title: 'Free preview requested',
    preheader: `${email} requested a free preview.`,
    headerLabel: 'Internal · New lead',
    bodyHtml,
    internal: true,
  });
  const text = `Free preview requested

Email: ${email}
Interest: ${interest}
Marketing consent: ${marketingConsent ? 'Yes' : 'No'}
Referred by: ${referredByCode || 'None'}

This customer requested an automatic preview, not a call. Respond personally only if they reply requesting the free demo call or asking a question.
`;
  return { html, text };
}

/* ---------- 6. Referral reward ---------- */

export function renderReferralRewardEmail({ couponCode, expiresAt }) {
  const expiryDisplay = new Date(expiresAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const bodyHtml = [
    heading('You earned 10% off'),
    paragraph('A friend who used your referral link completed a confirmed order. Thank you for the introduction.', { after: 22 }),
    codeBlock('Your 10% reward code', couponCode, `One use on workflow prices. Expires ${expiryDisplay}. No cash value.`),
    button(`${SITE}/`, 'Browse workflows'),
  ].join('');

  const html = layout({
    title: 'Your referral reward',
    preheader: 'A friend you referred completed an order. Your 10% reward code is inside.',
    headerLabel: 'Referral reward',
    bodyHtml,
  });
  const text = `You earned 10% off

A friend who used your referral link completed a confirmed order. Thank you for the introduction.

Your 10% reward code: ${couponCode}
One use on workflow prices. Expires ${expiryDisplay}. No cash value.

Browse workflows: ${SITE}/

GeeLark Flows - ${SITE}
`;
  return { html, text };
}

/* ---------- 7. Internal: new custom request ---------- */

export function renderCustomRequestInternalEmail({ requestId, name, email, typeLabel, details }) {
  const bodyHtml = [
    heading(typeLabel),
    panel(detailRows([
      { label: 'Reference', value: mono(`#${requestId}`) },
      { label: 'Name', value: esc(name) },
      { label: 'Email', value: link(`mailto:${email}`, email) },
      { label: 'Service', value: esc(typeLabel) },
    ])),
    subheading('Project requirements'),
    `<div class="panel txt" style="background-color:${COLOR.panel};border:1px solid ${COLOR.panelBorder};border-radius:10px;padding:14px 16px;font-size:14px;line-height:1.65;color:${COLOR.text};white-space:pre-wrap;word-break:break-word;">${esc(details)}</div>`,
    `<div style="height:18px;line-height:18px;font-size:0;">&nbsp;</div>`,
    paragraph('Reply to this email to answer the client directly.', { muted: true, size: 13, after: 0 }),
  ].join('');

  const html = layout({
    title: `New custom request ${requestId}`,
    preheader: `${name} sent a ${typeLabel.toLowerCase()} request.`,
    headerLabel: 'Internal · Custom request',
    bodyHtml,
    internal: true,
  });
  const text = `New custom request - ${typeLabel}

Reference: #${requestId}
Name: ${name}
Email: ${email}

Project requirements
${details}

Reply to this email to answer the client directly.
`;
  return { html, text };
}
