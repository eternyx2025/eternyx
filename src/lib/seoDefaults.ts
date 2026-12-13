export interface SeoConfig {
  siteTitle: string;
  metaDescription: string;
  keywords: string;
  ogImageUrl: string;
  googleSiteVerification: string;
  canonicalDomain: string;
}

export const DEFAULT_SEO_CONFIG: SeoConfig = {
  siteTitle: 'ETERNYX | Silence is Luxury',
  metaDescription:
    'Discover ETERNYX luxury fragrances — high-concentration 25% Extrait de Parfum crafted with imported European and Oriental oils for 12H+ longevity.',
  keywords:
    'ETERNYX, luxury perfume, extrait de parfum, long lasting perfume India, unisex fragrance, niche perfume',
  ogImageUrl: '/images/hero.png',
  googleSiteVerification: '',
  canonicalDomain: 'https://eternyxfragrance.com',
};
