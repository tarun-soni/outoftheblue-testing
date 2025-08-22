export const SELECTORS = {
  product: {
    title: [
      'h1.product__title',
      'h1.product-title',
      "h1[itemprop='name']",
      '#productTitle',
    ].join(', '),
    price: [
      '.price-item--regular',
      '.product__price',
      "[itemprop='price']",
      '.price .money',
      '.a-price .a-offscreen',
      '#priceblock_ourprice',
      '#priceblock_dealprice',
    ].join(', '),
    description: [
      '#product-description',
      '.product__description',
      "[itemprop='description']",
      '.product-description',
      '#feature-bullets',
    ].join(', '),
    addToCart: [
      "button[name='add']",
      'button#AddToCart',
      'button.add-to-cart',
      '[data-add-to-cart]',
      'button#add-to-cart-button',
      'input#add-to-cart-button',
    ].join(', '),
    variantControl: [
      "select[name*='variant']",
      "select[name*='option']",
      "select[name*='attribute']",
      '[data-option="option1"]',

      '.product-form__input select',
      ".product-form__input input[type='radio']",
      ".swatch input[type='radio']",
      '#product-form__input',
      '#product-form__input select option[selected]',
    ].join(', '),
    availability: [
      '[data-product-available]',
      '.product__inventory',
      '.stock',
      '.availability',
      '.badge--soldout',
      "span:has-text('Sold out'), span:has-text('Out of stock')",
    ].join(', '),
  },
  meta: {
    description: "head > meta[name='description']",
  },
  cart: {
    count: [
      '#CartCount',
      '[data-cart-count]',
      '.cart-count-bubble',
      '.header__icon--cart .cart-count-bubble',
      'span.cart-count',
      '.cart-count',
      '.minicart-qty',
    ].join(', '),
  },
};

export const hasCurrencyLike = (text?: string) =>
  !!text && /[$€£₹]|(\bUSD\b|\bEUR\b|\bGBP\b|\bINR\b)/i.test(text);

export const nonEmpty = (s?: string | null) => !!s && s.trim().length > 0;

export const isDataUrl = (url: string) => url.startsWith('data:');
