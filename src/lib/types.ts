export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  volume: string;
  image_url: string;
  position: number;
  visible: boolean;
  badge: string | null;
  top_notes: string[];
  heart_notes: string[];
  base_notes: string[];
  sizes: { size: string; stock: number }[];
  additional_images?: string[];
  created_at?: string;
  hook?: string;
  check_pills?: string[];
  why_bullets?: { title: string; text: string }[];
  specs?: {
    longevity?: string;
    projection?: string;
    season?: string;
    occasion?: string;
    gender?: string;
    made_in?: string;
  };
  key_features?: Record<string, string>;
  fragrance_journey?: {
    opening: string;
    heart: string;
    dry_down: string;
  };
  perfect_for?: string[];
  faqs?: { question: string; answer: string }[];
  cross_sells?: string[];
  upsell?: string;
  amazon_bullets?: string[];
  emotional_points?: string[];
  objection_handling?: { question: string; answer: string }[];
  seo_title?: string;
  seo_description?: string;
  shopify_keywords?: string[];
  image_alt?: string[];
  product_tags?: string[];
  compare_at_price?: number;
  gender?: string;
  note_profile?: string;
  rating?: number;
  review_count?: number;
  is_trending?: boolean;
  is_new_launch?: boolean;
  is_bestseller?: boolean;
  is_gifting?: boolean;
  gifting_category?: string;
  page_bg_color?: string | null;
  page_text_color?: string | null;
}

export interface HomepageAnnouncement {
  text: string;
  code?: string;
  link?: string;
}

export interface HomepageCategoryPill {
  id: string;
  label: string;
  slug: string;
  active: boolean;
}

export interface HomepagePopup {
  enabled: boolean;
  title: string;
  subtitle: string;
  imageUrl: string;
  buttonText: string;
  buttonUrl: string;
  delaySeconds: number;
}

export interface HomepagePressItem {
  id: string;
  name: string;
  text?: string;
  logoUrl?: string;
  url?: string;
}

export interface HomepageBundleCard {
  id: string;
  title: string;
  subtitle: string;
  buttonText: string;
  buttonUrl: string;
  imageUrl: string;
}

export interface HomepageNoteProfile {
  id: string;
  name: string;
  tag: string;
  imageUrl: string;
  description: string;
}

export interface HomepageRetailPartner {
  id: string;
  name: string;
  text?: string;
  logoUrl?: string;
  url?: string;
}

export interface HomepagePromise {
  id: string;
  title: string;
  description?: string;
  iconUrl?: string;
}

export interface HomepageInstagramPost {
  id: string;
  imageUrl: string;
  caption: string;
  url: string;
}

export interface ShopMomentTabConfig {
  id: 'bestsellers' | 'new' | 'favorites' | 'men' | 'women' | 'unisex';
  label: string;
  active: boolean;
}

export interface HomepageTitles {
  shopMomentTitle: string;
  shopMomentTabs?: ShopMomentTabConfig[];
  genderTitle: string;
  hypeTitle: string;
  noteProfileTitle: string;
  giftingTitle: string;
  promisesTitle: string;
  customerCountTitle: string;
  instagramTitle: string;
  brandWordmark: string;
  brandTagline: string;
}

export interface ComboItemSelection {
  productId: string;
  size: string;
  quantity?: number;
}

export interface Combo {
  id: string;
  name: string;
  description: string;
  mode: 'fixed' | 'pick_any';
  items: ComboItemSelection[];
  pick_count: number;
  combo_price: number;
  compare_at_price: number;
  badge: string | null;
  image_url: string;
  active: boolean;
  position: number;
  created_at?: string;
}

export interface HydratedComboProduct {
  productId: string;
  name: string;
  price: number;
  image_url: string;
  volume: string;
  size: string;
  quantity: number;
  inStock: boolean;
  notes: string[];
}

export interface HydratedCombo extends Combo {
  resolvedItems: HydratedComboProduct[];
}

export interface OrderItem {
  id?: number;
  name: string;
  size: string;
  price: number;
  quantity: number;
  image: string;
  bundleItems?: { name: string; size: string; quantity?: number }[];
}

export interface Order {
  id: string;
  customer_id?: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  customer?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    spent?: number;
    orders?: number;
    lastActive?: string;
  };
  total: number;
  status: string;
  shipping_address: {
    street: string;
    city: string;
    zip: string;
    country: string;
    state?: string;
  };
  discount_code: string | null;
  items: OrderItem[];
  payment_status?: string;
  payment_method?: 'Prepaid' | 'COD' | string;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  razorpay_signature?: string | null;
  shipping_carrier?: string | null;
  shipping_tracking_id?: string | null;
  tracking_id?: string | null;
  carrier?: string | null;
  shipping_label_url?: string | null;
  shipping_cost?: number | null;
  created_at?: string;
  date?: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  inquiryType: string;
  message: string;
  status: string;
  created_at?: string;
  date?: string;
}

export interface Booking {
  id: string;
  name: string;
  email: string;
  location: string;
  message?: string;
  status: string;
  created_at?: string;
  date?: string;
}

export interface Discount {
  id: string;
  code: string;
  type: string;
  value: number;
  usage_count: number;
  active: boolean;
  created_at?: string;
}

export interface Review {
  id: string;
  product_id?: string | null;
  product_name: string;
  customer: string;
  rating: number;
  headline?: string;
  comment: string;
  image_url?: string;
  status: string;
  created_at?: string;
  date?: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  author: string;
  date: string;
  excerpt: string;
  content: string;
  category: string;
  status: string;
  created_at?: string;
}

export interface PhilosophyConfig {
  eyebrow: string;
  headlinePart1: string;
  headlinePart2: string;
  description: string;
  buttonText: string;
  buttonUrl: string;
  imageUrl: string;
}

export const DEFAULT_PHILOSOPHY: PhilosophyConfig = {
  eyebrow: 'Our Philosophy',
  headlinePart1: 'Silence',
  headlinePart2: 'Is Luxury.',
  description: 'We reject the noise of conventional fragrance. ETERNYX engineers scents that speak without words — complex, enduring, and impossibly refined. A sanctuary for those who know.',
  buttonText: 'About Us',
  buttonUrl: '/story',
  imageUrl: '/images/brand-statement.png'
};

export const DEFAULT_CATEGORIES: string[] = [
  'MENS',
  'UNISEX',
  'WOMEN',
  'BESTSELLER',
  'EAU DE PARFUM',
  'LUXURY BLEND',
  'LIMITED EDITION',
  'SIGNATURE SCENT'
];


