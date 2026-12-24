'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Product } from '@/lib/types';
import { ProductPageConfig } from '@/lib/productPageDefaults';
import { resolveProductTheme } from '@/lib/bottleTheme';
import ProductPurchaseShowcase from './ProductPurchaseShowcase';

interface ProductDetailClientProps {
  product: Product;
  richData?: any;
  config?: ProductPageConfig;
}

export default function ProductDetailClient({
  product,
  richData,
  config,
}: ProductDetailClientProps) {
  const router = useRouter();
  const theme = resolveProductTheme(
    product.name,
    product.page_bg_color,
    product.page_text_color
  );

  return (
    <div
      className={`pps-page-shell ${theme.isDark ? 'is-dark-theme' : ''}`}
      style={
        {
          '--pps-bg': theme.bg,
          '--pps-text': theme.text,
          background: theme.bg,
          color: theme.text,
        } as CSSProperties
      }
    >
      <div className="pps-page-inner">
        <div className="pps-top-bar">
          <button
            type="button"
            className="pps-back-pill"
            onClick={() => {
              if (typeof window !== 'undefined' && window.history.length > 1) {
                router.back();
              } else {
                router.push('/shop');
              }
            }}
            aria-label="Go back"
          >
            ← Back
          </button>
          <nav className="pps-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/shop">Shop</Link>
            <span>/</span>
            <span className="pps-breadcrumb-curr">{product.name}</span>
          </nav>
        </div>

        <div className="pps-xmas-banner" role="note">
          <span className="pps-xmas-icon" aria-hidden="true">❄</span>
          <span className="pps-xmas-text">
            <strong>Christmas Gifting Edition</strong> — Complimentary Festive Packaging &amp; Free Express Shipping Across India
          </span>
          <span className="pps-xmas-icon" aria-hidden="true">❄</span>
        </div>

        <ProductPurchaseShowcase
          product={product}
          richData={richData}
          config={config}
          mode="page"
        />
      </div>
    </div>
  );
}
