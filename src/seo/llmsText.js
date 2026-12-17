// Plain-text summaries for AI assistants and search crawlers (ChatGPT, Claude,
// Perplexity, Gemini and similar). They are generated from the product catalog
// at build time, so prices and descriptions can never drift from the site.
//
// Only state what the published pages and policies already say.

const USD = (value) => `$${Number(value).toLocaleString('en-US')}`;

const KEY_FACTS = [
  'GeeLark Flows is an independent business. It is not affiliated with, endorsed by, or sponsored by the owner of the GeeLark software or trademark.',
  'Each flow is a one-time purchase at a fixed price in USD and can be run as often as the buyer\'s operation needs.',
  'Flows run inside the buyer\'s own GeeLark cloud phone profile. A GeeLark subscription, proxies and phone numbers or email inboxes are not included.',
  'Payment is in USDT (TRC-20, ERC-20, BEP-20 or Solana) through NOWPayments. The full order total is shown before an invoice is created.',
  'Delivery is by private download links sent to the buyer\'s email within 24 hours of confirmed payment; links expire after seven days and the flows stay reusable. At checkout the buyer can instead choose GeeLark account setup, where the team coordinates the setup on the buyer\'s GeeLark account.',
  'If a platform changes its app and breaks a flow within 30 days of delivery, a fix is provided at no charge. This covers compatibility only, not bans, shadowbans or suspensions.',
  'Results depend on proxy quality, device fingerprint and current platform enforcement. No automation vendor can guarantee against bans or suspensions.',
  'Custom flows, account management and virtual assistants are available by request and are scoped by email before any price is agreed.',
];

function groupedByPlatform(products, platforms) {
  return platforms
    .map((platform) => ({ platform, items: products.filter((product) => product.platform === platform.id) }))
    .filter((group) => group.items.length > 0);
}

export function buildLlmsTxt({ products, platforms, siteUrl }) {
  const lines = [
    '# GeeLark Flows',
    '',
    '> Ready-made, reusable automation flows for GeeLark cloud phones, sold as one-time purchases at fixed prices. Flows cover account creation, warmup, profile editing and publishing for Instagram, TikTok, Snapchat, Reddit, Facebook, YouTube, Threads and dating apps. Custom builds, account management and virtual assistants are also offered.',
    '',
    '## Key facts',
    '',
    ...KEY_FACTS.map((fact) => `- ${fact}`),
    '',
  ];

  for (const { platform, items } of groupedByPlatform(products, platforms)) {
    lines.push(`## ${platform.label} flows`, '');
    for (const product of items) {
      lines.push(`- [${product.title}](${siteUrl}/flows/${product.id}/): ${product.details.description} ${USD(product.price)} one-time.`);
    }
    lines.push('');
  }

  lines.push(
    '## Policies and support',
    '',
    `- [Terms of Service](${siteUrl}/terms/): terms for purchase, licensing and use of the flows.`,
    `- [Privacy Policy](${siteUrl}/privacy/): what customer and order data is processed.`,
    `- [Refund and Cancellation Policy](${siteUrl}/refund-policy/): refunds, cancellations and what compatibility support covers.`,
    `- [Contact](${siteUrl}/contact/): orders, setup coordination and custom requests. Email support@geelarkflows.com.`,
    '',
    '## Optional',
    '',
    `- [Full catalog with steps and requirements](${siteUrl}/llms-full.txt): every flow with its features, how it works and what the buyer needs first.`,
    '- [Slipstream Guild](https://slipstreamguild.com/): the community GeeLark Flows belongs to, for cloud phone automation and multi-account management.',
    '',
  );

  return lines.join('\n');
}

export function buildLlmsFullTxt({ products, platforms, siteUrl }) {
  const lines = [
    '# GeeLark Flows: full catalog',
    '',
    '> Every flow in the GeeLark Flows catalog with its price, features, steps and requirements. Source of truth: the product pages at https://geelarkflows.com/flows/.',
    '',
    '## Key facts',
    '',
    ...KEY_FACTS.map((fact) => `- ${fact}`),
    '',
  ];

  for (const { platform, items } of groupedByPlatform(products, platforms)) {
    lines.push(`# ${platform.label}`, '');
    for (const product of items) {
      lines.push(
        `## ${product.title}`,
        '',
        `- URL: ${siteUrl}/flows/${product.id}/`,
        `- Price: ${USD(product.price)} USD, one-time, reusable`,
        `- Type: ${product.details.category}`,
        `- Delivery: ${product.details.delivery}`,
        '',
        product.details.description,
        '',
      );
      if (product.details.features?.length) {
        lines.push('What it handles:', ...product.details.features.map((feature) => `- ${feature}`), '');
      }
      if (product.details.howItWorks?.length) {
        lines.push('How it works:', ...product.details.howItWorks.map((step, index) => `${index + 1}. ${step}`), '');
      }
      if (product.details.requirements?.length) {
        lines.push('What you need before you buy:', ...product.details.requirements.map((item) => `- ${item}`), '');
      }
    }
  }

  return lines.join('\n');
}

// AI crawlers that fetch pages to answer questions or to learn about a site.
export const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
];

export function buildRobotsTxt({ siteUrl }) {
  // A crawler with its own group ignores the "*" group, so the private paths are repeated.
  const privatePaths = ['Disallow: /api/', 'Disallow: /admin'];
  return [
    'User-agent: *',
    'Allow: /',
    ...privatePaths,
    '',
    '# AI assistants and AI search crawlers are welcome on the public pages.',
    '# A plain-text summary is at /llms.txt and the full catalog at /llms-full.txt.',
    ...AI_CRAWLERS.map((agent) => `User-agent: ${agent}`),
    'Allow: /',
    ...privatePaths,
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
}
