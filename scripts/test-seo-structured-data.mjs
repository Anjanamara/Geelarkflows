import assert from 'node:assert/strict';
import fs from 'node:fs';
import { products, platforms } from '../src/data/products.js';
import { buildCatalogStructuredData, buildMerchantProduct, PRODUCT_IMAGE_PATH } from '../src/seo/structuredData.js';

const siteUrl = 'https://geelarkflows.com';
const image = fs.readFileSync(`public${PRODUCT_IMAGE_PATH}`);
assert.equal(image.toString('ascii', 1, 4), 'PNG', 'The merchant product image must be a real PNG file.');
const imageWidth = image.readUInt32BE(16);
const imageHeight = image.readUInt32BE(20);
assert(imageWidth * imageHeight >= 50000, 'The merchant product image must exceed Google\'s 50,000-pixel minimum.');

for (const product of products) {
  const platform = platforms.find((item) => item.id === product.platform);
  const merchantProduct = buildMerchantProduct({ product, platform, siteUrl });
  assert.equal(merchantProduct['@type'], 'Product');
  assert.equal(merchantProduct.name, product.title);
  assert.deepEqual(merchantProduct.image, [`${siteUrl}/og.png`], `${product.id} must provide a crawlable image.`);
  assert.equal(merchantProduct.sku, product.id, `${product.id} must provide a stable merchant SKU.`);
  assert.equal(merchantProduct.offers['@type'], 'Offer');
  assert.equal(merchantProduct.offers.price, product.price);
  assert.equal(merchantProduct.offers.priceCurrency, 'USD');
  assert.equal(merchantProduct.offers.availability, 'https://schema.org/InStock');
  assert.equal(merchantProduct.offers.itemCondition, 'https://schema.org/NewCondition');
  assert.equal(merchantProduct.offers.seller.name, 'GeeLark Flows');
}

const catalog = buildCatalogStructuredData({ products, faqs: [], siteUrl });
const itemList = catalog['@graph'].find((item) => item['@type'] === 'ItemList');
assert(itemList, 'The homepage must retain its catalog ItemList.');
assert(itemList.itemListElement.every((item) => item['@type'] === 'ListItem' && !item.item), 'The catalog must link to product pages without embedding merchant Product offers on a list page.');

// AI-assistant summaries and crawler rules
const { buildLlmsTxt, buildLlmsFullTxt, buildRobotsTxt, AI_CRAWLERS } = await import('../src/seo/llmsText.js');
const llms = buildLlmsTxt({ products, platforms, siteUrl });
const llmsFull = buildLlmsFullTxt({ products, platforms, siteUrl });
assert(llms.startsWith('# GeeLark Flows\n\n> '), 'llms.txt must open with the site name and a summary.');
for (const product of products) {
  assert(llms.includes(`(${siteUrl}/flows/${product.id}/)`), `llms.txt must link ${product.id}.`);
  assert(llmsFull.includes(`## ${product.title}`) && llmsFull.includes(`$${product.price.toLocaleString('en-US')} USD`), `llms-full.txt must describe ${product.id} with its price.`);
}
for (const required of ['not affiliated with', 'one-time purchase', 'USDT', '30 days', 'bans', '/refund-policy/']) {
  assert(llms.includes(required), `llms.txt must state: ${required}`);
}
assert(!/undetectable|never banned|ban[- ]proof|100% safe|guaranteed (results|safe|to work)/i.test(llms + llmsFull), 'AI summaries must not make claims the policies disclaim.');

const robots = buildRobotsTxt({ siteUrl });
for (const agent of AI_CRAWLERS) assert(robots.includes(`User-agent: ${agent}`), `robots.txt must address ${agent}.`);
assert(robots.includes('Sitemap: https://geelarkflows.com/sitemap.xml'), 'robots.txt must list the sitemap.');
assert(robots.includes('Disallow: /api/') && robots.includes('Disallow: /admin'), 'robots.txt must keep private paths out of crawls.');
assert(!/Disallow:\s*\/\s*$/m.test(robots), 'robots.txt must not block the whole site.');

console.log(`SEO structured-data checks passed for ${products.length} merchant product pages.`);
