'use client';

import Link from 'next/link';
import { Product } from '@/lib/types';
import { ProductPageConfig } from '@/lib/productPageDefaults';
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
  return (
    <div className="pps-page-shell">
      <div className="pps-page-inner">
        <nav className="pps-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/shop">Shop</Link>
          <span>/</span>
          <span className="pps-breadcrumb-curr">{product.name}</span>
        </nav>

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
