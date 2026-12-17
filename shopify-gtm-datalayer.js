/* Shopify dataLayer by MD Niamul - mdniamul.com */
/* Free basic version. Paste it in Shopify Admin > Settings > Customer events >
   Add custom pixel. It loads your GTM container and pushes the GA4 ecommerce
   events (exact GA4 names) with clean items, value and currency:
   page_view, view_item_list, view_item, search, add_to_cart, remove_from_cart,
   view_cart, begin_checkout, add_shipping_info, add_payment_info, purchase.
   Purchase fires once per order, even on a thank-you page refresh.
   It never sends email, phone, address or other personal data. */

const GTM_ID = 'GTM-XXXXXXX';   // your GTM web container ID
const ITEM_ID = 'variant';      // 'variant' (Meta catalog), 'product' or 'sku'

window.dataLayer = window.dataLayer || [];
(function (w, d, s, l, i) { w[l] = w[l] || []; w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' }); var f = d.getElementsByTagName(s)[0], j = d.createElement(s); j.async = true; j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i; f.parentNode.insertBefore(j, f); })(window, document, 'script', 'dataLayer', GTM_ID);

function idOnly(gid) { return gid ? String(gid).split('/').pop() : ''; }
function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : Math.round(n * 100) / 100; }
function item(variant, qty, index) {
  variant = variant || {};
  var p = variant.product || {};
  var pid = idOnly(p.id), vid = idOnly(variant.id);
  return {
    item_id: ITEM_ID === 'product' ? pid : (ITEM_ID === 'sku' ? (variant.sku || vid) : vid),
    item_name: p.title || '', item_brand: p.vendor || '', item_category: p.type || '',
    item_variant: variant.title === 'Default Title' ? '' : (variant.title || ''),
    price: num(variant.price && variant.price.amount), quantity: Number(qty) || 1, index: index || 0
  };
}
function push(event, ecommerce, ev) {
  var loc = (ev && ev.context && ev.context.document && ev.context.document.location) || {};
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event: event, page_location: loc.href || '', page_path: loc.pathname || '', ecommerce: ecommerce });
}
function checkoutItems(co) {
  return (co.lineItems || []).map(function (li, i) { return item(li.variant, li.quantity, i); });
}
function checkoutBase(co) {
  return { currency: co.currencyCode || '', value: num(co.totalPrice && co.totalPrice.amount), items: checkoutItems(co) };
}

analytics.subscribe('page_viewed', function (ev) { push('page_view', undefined, ev); });
analytics.subscribe('collection_viewed', function (ev) {
  var c = ev.data.collection || {};
  push('view_item_list', { item_list_id: idOnly(c.id), item_list_name: c.title || '', items: (c.productVariants || []).map(function (v, i) { return item(v, 1, i); }) }, ev);
});
analytics.subscribe('product_viewed', function (ev) {
  var v = ev.data.productVariant || {};
  push('view_item', { currency: (v.price && v.price.currencyCode) || '', value: num(v.price && v.price.amount), items: [item(v, 1, 0)] }, ev);
});
analytics.subscribe('search_submitted', function (ev) {
  var r = ev.data.searchResult || {};
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event: 'search', search_term: r.query || '' });
});
analytics.subscribe('product_added_to_cart', function (ev) {
  var l = ev.data.cartLine || {};
  push('add_to_cart', { currency: (l.cost && l.cost.totalAmount && l.cost.totalAmount.currencyCode) || '', value: num(l.cost && l.cost.totalAmount && l.cost.totalAmount.amount), items: [item(l.merchandise, l.quantity, 0)] }, ev);
});
analytics.subscribe('product_removed_from_cart', function (ev) {
  var l = ev.data.cartLine || {};
  push('remove_from_cart', { currency: (l.cost && l.cost.totalAmount && l.cost.totalAmount.currencyCode) || '', value: num(l.cost && l.cost.totalAmount && l.cost.totalAmount.amount), items: [item(l.merchandise, l.quantity, 0)] }, ev);
});
analytics.subscribe('cart_viewed', function (ev) {
  var c = ev.data.cart;
  if (!c) return;
  push('view_cart', { currency: (c.cost && c.cost.totalAmount && c.cost.totalAmount.currencyCode) || '', value: num(c.cost && c.cost.totalAmount && c.cost.totalAmount.amount), items: (c.lines || []).map(function (l, i) { return item(l.merchandise, l.quantity, i); }) }, ev);
});
analytics.subscribe('checkout_started', function (ev) { push('begin_checkout', checkoutBase(ev.data.checkout || {}), ev); });
var shipSent = false, paySent = false;
analytics.subscribe('checkout_shipping_info_submitted', function (ev) {
  if (shipSent) return; shipSent = true;
  var co = ev.data.checkout || {}, e = checkoutBase(co);
  e.shipping_tier = (co.shippingLine && co.shippingLine.title) || '';
  push('add_shipping_info', e, ev);
});
analytics.subscribe('payment_info_submitted', function (ev) {
  if (paySent) return; paySent = true;
  push('add_payment_info', checkoutBase(ev.data.checkout || {}), ev);
});
analytics.subscribe('checkout_completed', async function (ev) {
  var co = ev.data.checkout || {};
  var orderId = idOnly(co.order && co.order.id) || co.token || '';
  var key = 'mdn_basic_purchase_' + orderId;
  try { if (await browser.localStorage.getItem(key)) return; await browser.localStorage.setItem(key, '1'); } catch (e) {}
  var e = checkoutBase(co);
  e.transaction_id = orderId;
  e.tax = num(co.totalTax && co.totalTax.amount);
  e.shipping = num(co.shippingLine && co.shippingLine.price && co.shippingLine.price.amount);
  e.coupon = (co.discountApplications || []).map(function (d) { return d.title; }).filter(Boolean).join(',');
  push('purchase', e, ev);
});
