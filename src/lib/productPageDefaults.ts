export interface ProductOfferTicket {
  id: string;
  title: string;
  subtitle: string;
  code: string;
  tag?: string;
  active: boolean;
}

export interface ProductWhyBullet {
  title: string;
  text: string;
}

export interface ProductSpecItem {
  label: string;
  value: string;
}

export interface ProductFaqItem {
  question: string;
  answer: string;
}

export interface ProductPageConfig {
  checkPills: string[];
  whyTitle: string;
  whyBullets: ProductWhyBullet[];
  quantityLabel: string;
  addToCartLabel: string;
  buyNowLabel: string;
  dispatchCutoffLabel: string;
  dispatchCutoffHour: number;
  dispatchTimeLabel: string;
  dispatchTimeValue: string;
  estDeliveryLabel: string;
  estDeliveryValue: string;
  shippingLinkText: string;
  shippingInfoContent: string;
  returnsLinkText: string;
  returnsPolicyContent: string;
  scentPyramidLabel: string;
  journeyAccordionTitle: string;
  specsAccordionTitle: string;
  offersHeading: string;
  offers: ProductOfferTicket[];
  reviewsSectionLabel: string;
  writeReviewBtnText: string;
  defaultJourney: {
    opening: string;
    heart: string;
    dry_down: string;
  };
  defaultSpecs: ProductSpecItem[];
  defaultFaqs: ProductFaqItem[];
}

export const DEFAULT_PRODUCT_PAGE_CONFIG: ProductPageConfig = {
  checkPills: [
    '12H+ Longevity',
    '25% Extrait Oil',
    'IFRA Certified',
    'Skin-Safe Formula',
  ],
  whyTitle: 'Why choose ETERNYX luxury fragrances?',
  whyBullets: [
    {
      title: 'High Extrait Concentration',
      text: 'Blended at 25% pure aromatic oil concentration for an unmistakable, all-day scent trail.',
    },
    {
      title: 'Imported European & Oriental Oils',
      text: 'Macerated in small batches with rare botanicals, ambergris accords, and aged woods.',
    },
    {
      title: 'Vegetable-Based Grain Alcohol',
      text: 'Gentle on skin, phthalate-free, paraben-free, and 100% cruelty-free.',
    },
    {
      title: 'Compliment-Magnet Projection',
      text: 'Engineered to evolve smoothly from bright opening notes to a sensual skin-clinging dry down.',
    },
  ],
  quantityLabel: 'Quantity :',
  addToCartLabel: 'Add to cart',
  buyNowLabel: 'Buy Now',
  dispatchCutoffLabel: 'Order within',
  dispatchCutoffHour: 18,
  dispatchTimeLabel: 'Dispatch',
  dispatchTimeValue: 'Tomorrow',
  estDeliveryLabel: 'Est. delivery',
  estDeliveryValue: '3–5 days',
  shippingLinkText: 'Shipping information',
  shippingInfoContent:
    'Orders placed before the daily dispatch cutoff ship the next business day from our atelier. Free insured express delivery across India in 3–5 business days with real-time tracking.',
  returnsLinkText: 'Returns policy',
  returnsPolicyContent:
    'If your bottle arrives damaged, leaking, or incorrect, we offer a 7-day hassle-free replacement or full refund. Unopened sealed boxes are also eligible for easy return.',
  scentPyramidLabel: 'Scent Pyramid',
  journeyAccordionTitle: 'Scent journey & longevity',
  specsAccordionTitle: 'Specifications & fragrance story',
  offersHeading: 'Available offers',
  offers: [
    {
      id: 'offer-prepaid',
      title: 'Get ₹100 OFF Instantly! ✨',
      subtitle: 'Applicable on all online / UPI & card prepaid orders',
      code: 'PREPAID100',
      tag: 'PREPAID',
      active: true,
    },
    {
      id: 'offer-welcome',
      title: 'Flat 15% OFF Your First Signature Bottle 🔥',
      subtitle: 'Exclusive welcome privilege on full-size Extraits',
      code: 'ETERNYX15',
      tag: 'OFFER',
      active: true,
    },
  ],
  reviewsSectionLabel: 'Client Impressions',
  writeReviewBtnText: '✦ Write a Review',
  defaultJourney: {
    opening: 'Crisp, radiant top notes awaken the senses with immediate luxury projection.',
    heart: 'Rich floral, aromatic, and spiced accords unfold as the fragrance warms on skin.',
    dry_down: 'Deep woods, amber, and skin musks anchor a long-lasting trail beyond 12 hours.',
  },
  defaultSpecs: [
    { label: 'Concentration', value: 'Extrait de Parfum (25% Oil)' },
    { label: 'Longevity', value: '10–14 Hours on Skin / 24H on Fabric' },
    { label: 'Safety Standard', value: 'IFRA Certified & Skin-Safe' },
    { label: 'Bottle & Atomizer', value: 'Heavy Flacon · Fine Mist French Atomizer' },
  ],
  defaultFaqs: [
    {
      question: 'How long does the fragrance last?',
      answer:
        'Each ETERNYX Extrait is formulated with high-concentration aromatic oils that stay vibrant for 10–14 hours on skin and up to 24+ hours on clothing.',
    },
    {
      question: 'How should I apply for maximum projection?',
      answer:
        'Mist lightly onto warm pulse points — wrists, neck collarbones, and behind the ears — from 6 inches away. Avoid rubbing wrists together to preserve delicate top notes.',
    },
  ],
};
