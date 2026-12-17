# Shopify dataLayer for GTM (Custom Pixel)

**Free Shopify dataLayer for Google Tag Manager.** Paste it into Shopify's **Customer events** as a custom pixel. It loads your GTM container and pushes every GA4 ecommerce event, from `view_item` to `purchase`, with clean items, value and currency. It works with the new Shopify checkout, where theme code can't see checkout or purchase anymore.

![Shopify dataLayer for GTM](docs/banner.png)

**Full guide, video and copy button:** https://mdniamul.com/gtm-event-listeners/shopify-gtm-datalayer/

---

## What it pushes

Exact GA4 event names: `page_view`, `view_item_list`, `view_item`, `search`, `add_to_cart`, `remove_from_cart`, `view_cart`, `begin_checkout`, `add_shipping_info`, `add_payment_info`, `purchase`.

```js
{
  event: 'purchase',
  page_location: 'https://yourstore.com/checkouts/c/abc/thank-you',
  ecommerce: {
    transaction_id: '5123456789',
    currency: 'USD',
    value: 128.00,
    tax: 0,
    shipping: 10.00,
    coupon: 'SAVE5',
    items: [
      { item_id: '44012345678', item_name: 'Classic Tee', item_brand: 'Your Brand',
        item_category: 'T-Shirts', item_variant: 'Black / M', price: 49.00, quantity: 2, index: 0 }
    ]
  }
}
```

Built-in safety:

- `purchase` fires once per order, also when the thank-you page is refreshed
- `add_shipping_info` and `add_payment_info` once per checkout
- A clear push (`ecommerce: null`) before each event, so items never mix
- Sends the real page URL from the store, not the sandbox URL
- Never sends email, phone, address or other personal data

## Install in 6 steps

1. **Shopify Admin → Settings → Customer events → Add custom pixel.** Name it "GTM dataLayer".
2. Permission: **Not required** (or Required with Marketing + Analytics if you have a cookie banner). Data sale: does not qualify.
3. Paste [`shopify-gtm-datalayer.js`](shopify-gtm-datalayer.js), set `GTM_ID`, then **Save** and **Connect**.
4. In GTM, add **Custom Event** triggers for the GA4 events you need (`view_item`, `add_to_cart`, `begin_checkout`, `purchase` ...).
5. Add a **GA4 Event** tag per event with "Send Ecommerce data" from the Data Layer. Fire Google Ads or Meta Purchase tags on `purchase`.
6. Place a test order and check **GA4 DebugView**: each step once, with items, value and currency.

Note: GTM Preview (Tag Assistant) can't connect to the custom pixel sandbox. Test with GA4 DebugView and your ad platforms' test tools. Never write a closing script tag anywhere in a custom pixel, not even in a comment.

## Files

| File | What it is |
|---|---|
| `shopify-gtm-datalayer.js` | Paste into Shopify Customer events as a custom pixel |
| `examples/sample-datalayer-output.json` | What the pushes look like |

## Need more? Advanced version

The **advanced dataLayer** is what I run on live Shopify stores with Stape server-side GTM. Purchase reaches a **Meta Event Match Quality of about 9.2 to 9.5**. It adds:

- Leads, sign up, login, phone / email / WhatsApp clicks, `select_item` and scroll depth
- Every product ID type (product, variant, SKU, GIDs, `shopify_CC_product_variant` for the Google & YouTube feed)
- Ready-made objects for Meta Pixel, Stape Meta CAPI (`x-fb-*` keys), Google Ads Enhanced Conversions and dynamic remarketing, TikTok, Snapchat and Pinterest
- SHA-256 hashed email, phone, name and address in Meta and Google formats, saved first-party so returning shoppers match again
- fbp, fbc, GA4 client and session IDs, every click ID, first + last touch UTMs, saved into the cart so orders keep attribution
- Stape custom loader, cookie banner (CMP) switch, GTM web + server container files and a PDF guide

Price on request:

- WhatsApp: https://api.whatsapp.com/send?phone=8801776485758
- Book a call: https://calendly.com/mdniamul
- Done for you: https://mdniamul.com/shopify-server-side-tracking-service/

## Troubleshooting

- **Nothing in the dataLayer:** the pixel is not Connected, or a closing script tag text is in the code.
- **Double purchases:** turn off conversion tracking in the Google & YouTube app and remove old gtag code from theme.liquid.
- **(not set) pages in GA4:** send `page_location` from the dataLayer in your GA4 tags.

## About

Built by **[MD Niamul](https://mdniamul.com)**, GoHighLevel & AI Agent Automation, Marketing Attribution and Server-Side Tracking Specialist. Founder of Digital Soldier Agency and official Stape partner.

[Website](https://mdniamul.com) · [Free GTM listeners](https://mdniamul.com/gtm-event-listeners/) · [Book a call](https://calendly.com/mdniamul) · [LinkedIn](https://linkedin.com/in/mdniamul)

## License

MIT. Free to use on your own and your clients' stores. See [LICENSE](LICENSE). Shopify is a trademark of Shopify Inc. This project is not made by Shopify.
