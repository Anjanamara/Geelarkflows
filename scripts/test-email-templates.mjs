import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  renderSupportReplyEmail,
  renderPaymentConfirmationEmail,
  renderFulfillmentEmail,
  renderLeadWelcomeEmail,
  renderLeadInternalEmail,
  renderReferralRewardEmail,
  renderCustomRequestInternalEmail,
} from '../src/emailTemplates.js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

console.log('====================================================');
console.log('  EMAIL TEMPLATE TEST SUITE');
console.log('====================================================\n');

let passed = 0;
let total = 0;
function test(name, fn) {
  total++;
  try {
    fn();
    console.log(`[PASS] Scenario ${total}: ${name}`);
    passed++;
  } catch (error) {
    console.error(`[FAIL] Scenario ${total}: ${name}\n  ${error.message}`);
  }
}

const items = [{ title: 'Instagram Warmup', platform: 'Instagram', price: 250 }, { title: 'TikTok Account Creation', platform: 'TikTok', price: 1000 }];
const product = { id: 'instagram-warmup', title: 'Instagram Warmup', features: ['Progressive activity'], delivery: 'Delivered within 24 hours.' };
const expiry = new Date(Date.now() + 14 * 86400000).toISOString();

const rendered = {
  support: renderSupportReplyEmail({ customerName: 'Sam', adminMessage: 'Hello there', orderId: 'ord_abc' }),
  payment: renderPaymentConfirmationEmail({ orderId: 'ord_abc', customerEmail: 'a@example.com', networkLabel: 'TRC-20', items, workflowSubtotal: 1250, setupFee: 0, totalUsd: 1250 }),
  fulfilment: renderFulfillmentEmail({ orderId: 'ord_abc', networkLabel: 'TRC-20', items, downloadLinks: [{ title: 'Instagram Warmup', url: 'https://geelarkflows.com/api/downloads/t/instagram-warmup' }] }),
  lead: renderLeadWelcomeEmail({ product, couponCode: 'START10-AAAA', couponExpiresAt: expiry, shareUrl: 'https://geelarkflows.com/?ref=GF1', unsubscribeUrl: 'https://geelarkflows.com/unsubscribe?token=abc', marketingConsent: false }),
  leadInternal: renderLeadInternalEmail({ email: 'a@example.com', interests: ['Instagram Warmup'], referredByCode: '', marketingConsent: false }),
  reward: renderReferralRewardEmail({ couponCode: 'REFER10-AAAA', expiresAt: expiry }),
  custom: renderCustomRequestInternalEmail({ requestId: 'req_1', name: 'Sam', email: 'a@example.com', typeLabel: 'Custom Flow Creation', details: 'Need a flow' }),
};

test('every email returns both an HTML and a plain-text part', () => {
  for (const [name, mail] of Object.entries(rendered)) {
    assert(mail.html.startsWith('<!DOCTYPE html>'), `${name} html`);
    assert(mail.text && mail.text.length > 40, `${name} plain text`);
  }
});

test('every email uses the shared light brand layout, not the old dark neon palette', () => {
  for (const [name, mail] of Object.entries(rendered)) {
    assert(!/a7ff4f/i.test(mail.html), `${name} must not use the old neon green`);
    assert(!/#0b0e0c|#0c0f0d|#121714/i.test(mail.html), `${name} must not use the old near-black backgrounds`);
    assert(mail.html.includes('#0F6B5C'), `${name} must use the brand teal`);
    assert(mail.html.includes('https://geelarkflows.com/email-logo.png'), `${name} must show the real logo`);
    assert(!/[\u{1F300}-\u{1FAFF}]/u.test(mail.html), `${name} must not contain emoji`);
  }
});

test('every email carries a hidden preheader and dark-mode support', () => {
  for (const [name, mail] of Object.entries(rendered)) {
    assert(mail.html.includes('display:none;max-height:0'), `${name} preheader`);
    assert(mail.html.includes('prefers-color-scheme: dark'), `${name} dark mode`);
  }
});

test('customer-facing emails link the policies; internal emails stay minimal', () => {
  for (const name of ['support', 'payment', 'fulfilment', 'lead', 'reward']) {
    assert(rendered[name].html.includes('/refund-policy'), `${name} refund link`);
  }
  for (const name of ['leadInternal', 'custom']) {
    assert(!rendered[name].html.includes('/refund-policy'), `${name} should not carry customer footer links`);
  }
});

test('user-controlled text is HTML-escaped in every template', () => {
  const evil = '<img src=x onerror=alert(1)>';
  const mails = [
    renderSupportReplyEmail({ customerName: evil, adminMessage: evil, orderId: evil }),
    renderPaymentConfirmationEmail({ orderId: evil, customerEmail: evil, networkLabel: evil, items: [{ title: evil, platform: evil, price: 1 }], couponCode: evil, couponDiscount: 1, totalUsd: 1 }),
    renderFulfillmentEmail({ orderId: evil, networkLabel: evil, items: [{ title: evil, platform: evil, price: 1 }], downloadLinks: [{ title: evil, url: `https://x.test/"${evil}` }] }),
    renderLeadInternalEmail({ email: evil, interests: [evil], referredByCode: evil, marketingConsent: true }),
    renderCustomRequestInternalEmail({ requestId: evil, name: evil, email: evil, typeLabel: 'Custom Flow Creation', details: evil }),
  ];
  for (const mail of mails) {
    assert(!mail.html.includes(evil), 'raw markup must never appear in the HTML part');
  }
});

test('support reply greets by name, falls back politely, and shows the order reference only when present', () => {
  assert(rendered.support.html.includes('Hi Sam,'));
  assert(rendered.support.html.includes('#ord_abc'));
  const anonymous = renderSupportReplyEmail({ customerName: '', adminMessage: 'Hi', orderId: null });
  assert(anonymous.html.includes('Hello,') && !anonymous.html.includes('Hi there'));
  assert(!anonymous.html.includes('Regarding order'));
  assert(!/support reply/i.test(anonymous.html), 'no template badge such as "Support Reply"');
});

test('payment receipt shows formatted totals, the coupon line, and what happens next', () => {
  const mail = renderPaymentConfirmationEmail({ orderId: 'ord_abc', customerEmail: 'a@example.com', networkLabel: 'TRC-20', items, workflowSubtotal: 1250, setupFee: 0, couponCode: 'START10-AAAA', couponDiscount: 125, totalUsd: 1125 });
  assert(mail.html.includes('$1,250.00') && mail.html.includes('$1,125.00 USD'));
  assert(mail.html.includes('START10-AAAA'));
  assert(mail.html.includes('What happens next'));
  assert(mail.text.includes('Total paid: $1,125.00 USD'));
});

test('fulfilment email lists a button and a plain-text URL per download, and omits them for setup orders', () => {
  assert(rendered.fulfilment.html.includes('Download Instagram Warmup'));
  assert(rendered.fulfilment.text.includes('https://geelarkflows.com/api/downloads/t/instagram-warmup'));
  const setup = renderFulfillmentEmail({ orderId: 'ord_abc', networkLabel: 'TRC-20', items, downloadLinks: [], deliveryMethod: 'geelark_setup' });
  assert(setup.html.includes('Your GeeLark setup has started') && !setup.html.includes('Download '));
});

test('lead preview keeps its required disclosures and private preference link', () => {
  for (const phrase of ['This email is automatic', 'No purchase is required', 'Request a free demo call', 'Nothing is booked automatically', 'Rewards are discounts, not cash', 'you were not added to optional marketing', 'unsubscribe?token=abc', 'START10-AAAA']) {
    assert(rendered.lead.html.includes(phrase), `missing: ${phrase}`);
  }
  assert(rendered.lead.text.includes('START10-AAAA'));
});

test('the worker sends every email through the shared templates with a plain-text part', () => {
  const worker = fs.readFileSync(path.join(projectRoot, 'src', 'worker.js'), 'utf8');
  for (const fn of ['renderSupportReplyEmail', 'renderPaymentConfirmationEmail', 'renderFulfillmentEmail', 'renderLeadWelcomeEmail', 'renderLeadInternalEmail', 'renderReferralRewardEmail', 'renderCustomRequestInternalEmail']) {
    assert(worker.includes(fn), `worker must use ${fn}`);
  }
  assert(!/a7ff4f/i.test(worker), 'the worker must not embed the old neon palette');
  assert(fs.existsSync(path.join(projectRoot, 'public', 'email-logo.png')), 'the PNG logo must be published for email clients');
});

console.log('\n====================================================');
console.log(`  RESULT: ${passed}/${total} Scenarios Passed`);
console.log('====================================================\n');
if (passed !== total) process.exit(1);
