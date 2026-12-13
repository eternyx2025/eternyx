'use client';

import { useState, useEffect, Suspense } from 'react';
import ProductModal, { Product as ModalProduct } from '@/components/ProductModal';
import FraganoteProductCard from '@/components/fraganote/FraganoteProductCard';
import { useSearchParams, useRouter } from 'next/navigation';
import { DEFAULT_CATEGORIES } from '@/lib/types';
import './shop.css';

interface ShopProduct {
  id: string;
  name: string;
  category: string;
  price: number | string;
  compare_at_price?: number;
  description?: string;
  volume?: string;
  image_url: string;
  additional_images?: string[];
  badge?: string | null;
  gender?: string;
  note_profile?: string;
  top_notes?: string[];
  heart_notes?: string[];
  base_notes?: string[];
  hook?: string;
  check_pills?: string[];
  why_bullets?: { title: string; text: string }[];
  fragrance_journey?: { opening: string; heart: string; dry_down: string };
  key_features?: Record<string, string>;
  faqs?: { question: string; answer: string }[];
  page_bg_color?: string | null;
  page_text_color?: string | null;
  rating?: number;
  review_count?: number;
  sizes?: { size: string; stock: number }[];
  is_trending?: boolean;
  is_new_launch?: boolean;
  is_bestseller?: boolean;
}

function ShopContent() {
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [categories, setCategories] = useState<string[]>(['All', ...DEFAULT_CATEGORIES]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<ShopProduct | null>(null);

  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || '';

  useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [prodRes, catRes] = await Promise.allSettled([
          fetch('/api/products'),
          fetch('/api/categories'),
        ]);

        let mappedProducts: ShopProduct[] = [];
        if (prodRes.status === 'fulfilled' && prodRes.value.ok) {
          const data = await prodRes.value.json();
          if (Array.isArray(data)) {
            mappedProducts = data.map((p: any) => ({
              id: String(p.id || p.name),
              name: p.name,
              category: p.category || 'Eau de Parfum',
              price: typeof p.price === 'number' ? p.price : Number(String(p.price).replace(/[^0-9.]/g, '')) || 599,
              compare_at_price: p.compare_at_price ? Number(p.compare_at_price) : undefined,
              description: p.description,
              volume: p.volume || '100ml',
              image_url: p.image_url || '',
              badge: p.badge || null,
              gender: p.gender || 'Unisex',
              note_profile: p.note_profile || (p.top_notes && p.top_notes[0]) || 'Luxury Blend',
              top_notes: p.top_notes || [],
              heart_notes: p.heart_notes || [],
              base_notes: p.base_notes || [],
              hook: p.hook,
              check_pills: p.check_pills,
              why_bullets: p.why_bullets,
              fragrance_journey: p.fragrance_journey,
              key_features: p.key_features,
              faqs: p.faqs,
              page_bg_color: p.page_bg_color,
              page_text_color: p.page_text_color,
              sizes: p.sizes || [{ size: '100ml', stock: 50 }],
              additional_images: p.additional_images || [],
              rating: p.rating || 4.8,
              review_count: p.review_count || 128,
              is_trending: Boolean(p.is_trending),
              is_new_launch: Boolean(p.is_new_launch),
              is_bestseller: Boolean(p.is_bestseller),
            }));
            setProducts(mappedProducts);
          }
        }

        let loadedCats: string[] = [];
        if (catRes.status === 'fulfilled' && catRes.value.ok) {
          const catData = await catRes.value.json();
          if (Array.isArray(catData) && catData.length > 0) {
            loadedCats = catData;
          }
        }
        if (loadedCats.length === 0) {
          loadedCats = [...DEFAULT_CATEGORIES];
        }

        const prodCats = Array.from(new Set(mappedProducts.map((p) => p.category).filter(Boolean)));
        const mergedCats = Array.from(new Set([...loadedCats, ...prodCats]));
        setCategories(['All', ...mergedCats]);
      } catch (err) {
        console.error('Failed to fetch shop data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredProducts = products.filter((product) => {
    const categoryMatch =
      selectedCategory === 'All' ||
      product.category.toLowerCase() === selectedCategory.toLowerCase();

    const searchMatch =
      !query ||
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      product.category.toLowerCase().includes(query.toLowerCase());

    return categoryMatch && searchMatch;
  });

  // Convert selected ShopProduct into ModalProduct
  const modalProduct: ModalProduct | null = selectedProduct
    ? {
        id: selectedProduct.id,
        name: selectedProduct.name,
        category: selectedProduct.category,
        price: typeof selectedProduct.price === 'number' ? `₹${selectedProduct.price}` : String(selectedProduct.price),
        compare_at_price: selectedProduct.compare_at_price,
        rating: selectedProduct.rating,
        volume: selectedProduct.volume,
        image: selectedProduct.image_url,
        image_url: selectedProduct.image_url,
        badge: selectedProduct.badge,
        description: selectedProduct.description,
        hook: selectedProduct.hook,
        check_pills: selectedProduct.check_pills,
        why_bullets: selectedProduct.why_bullets,
        fragrance_journey: selectedProduct.fragrance_journey,
        key_features: selectedProduct.key_features,
        faqs: selectedProduct.faqs,
        page_bg_color: selectedProduct.page_bg_color,
        page_text_color: selectedProduct.page_text_color,
        top_notes: selectedProduct.top_notes,
        heart_notes: selectedProduct.heart_notes,
        base_notes: selectedProduct.base_notes,
        sizes: selectedProduct.sizes,
        additional_images: selectedProduct.additional_images,
      }
    : null;

  return (
    <>
      <main className="shop-page-wrapper">
        <div className="shop-container">
          {/* Luxury Hero Header */}
          <section className="shop-header">
            <p className="shop-eyebrow">✦ THE OLFACTORY EDITIONS ✦</p>
            <h1 className="shop-title">Silence is Luxury</h1>
            {query ? (
              <p className="shop-subtitle">
                Showing results for &ldquo;
                <span style={{ color: '#D99458', fontWeight: 600 }}>{query}</span>
                &rdquo;
                <button onClick={() => router.push('/shop')} className="clear-search-btn">
                  Clear Search
                </button>
              </p>
            ) : (
              <p className="shop-subtitle">
                A curated archive of complex, enduring olfactory statements crafted with imported luxury oils.
              </p>
            )}
          </section>

          {/* Category Capsule Pills Navigation */}
          <section className="shop-filters-section">
            <div className="shop-filters">
              {categories.map((category) => {
                const isActive = selectedCategory.toLowerCase() === category.toLowerCase();
                return (
                  <button
                    key={category}
                    className={`filter-capsule ${isActive ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
            <div className="shop-count-bar">
              <span>Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'fragrance' : 'fragrances'}</span>
            </div>
          </section>

          {/* Product Grid */}
          <section className="shop-grid-section">
            {loading ? (
              <div className="shop-skeleton-grid">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div key={n} className="skeleton-card">
                    <div className="skeleton-image" />
                    <div className="skeleton-info">
                      <div className="skeleton-text skeleton-category" />
                      <div className="skeleton-text skeleton-name" />
                      <div className="skeleton-text skeleton-price" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="no-products">
                <p className="no-products-text">No creations found matching your request.</p>
                <button
                  className="reset-filter-btn"
                  onClick={() => {
                    setSelectedCategory('All');
                    if (query) router.push('/shop');
                  }}
                >
                  View All Fragrances
                </button>
              </div>
            ) : (
              <div className="shop-grid">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="shop-card-wrapper">
                    <FraganoteProductCard
                      product={product}
                      onQuickView={(p) => {
                        const target = products.find((item) => item.name === p.name || item.id === p.id);
                        if (target) setSelectedProduct(target);
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Product Detail Quick View Modal */}
      <ProductModal product={modalProduct} onClose={() => setSelectedProduct(null)} />
    </>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <main className="shop-page-wrapper">
          <div className="shop-container">
            <section className="shop-header">
              <p className="shop-eyebrow">✦ THE OLFACTORY EDITIONS ✦</p>
              <h1 className="shop-title">Silence is Luxury</h1>
              <p className="shop-subtitle">
                A curated archive of complex, enduring olfactory statements crafted with imported luxury oils.
              </p>
            </section>
            <section className="shop-grid-section">
              <div className="shop-skeleton-grid">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div key={n} className="skeleton-card">
                    <div className="skeleton-image" />
                    <div className="skeleton-info">
                      <div className="skeleton-text skeleton-category" />
                      <div className="skeleton-text skeleton-name" />
                      <div className="skeleton-text skeleton-price" />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
