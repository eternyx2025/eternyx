import { productService } from '@/services/productService';
import { comboService } from '@/services/comboService';
import { discountService } from '@/services/discountService';
import richProducts from '@/data/products.json';

export interface CheckoutCartItemInput {
  id?: string;
  productId?: string;
  name: string;
  category?: string;
  price?: number;
  quantity: number;
  size?: string;
  bundleItems?: any[];
}

export async function computeServerOrderTotal(
  items: CheckoutCartItemInput[],
  discountCode?: string | null
): Promise<{ subtotal: number; discountAmount: number; total: number }> {
  const [dbProducts, dbCombos] = await Promise.all([
    productService.getAll(),
    comboService.getAll(),
  ]);

  let subtotal = 0;

  for (const item of items) {
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const itemName = String(item.name || '').trim().toLowerCase();
    const itemId = String(item.productId || item.id || '').trim().toLowerCase();

    const matchedCombo = dbCombos.find(
      (c) => c.name.toLowerCase() === itemName || c.id.toLowerCase() === itemId
    );
    if (matchedCombo) {
      subtotal += Number(matchedCombo.combo_price) * qty;
      continue;
    }

    const matchedProduct = dbProducts.find(
      (p) => p.name.toLowerCase() === itemName || p.id.toLowerCase() === itemId
    );
    if (matchedProduct) {
      subtotal += Number(matchedProduct.price) * qty;
      continue;
    }

    const matchedFallback = (richProducts as any[]).find(
      (p) => String(p.name || '').toLowerCase() === itemName
    );
    if (matchedFallback && Number(matchedFallback.price) > 0) {
      subtotal += Number(matchedFallback.price) * qty;
      continue;
    }

    throw new Error(`Product "${item.name}" is unavailable or invalid.`);
  }

  let discountAmount = 0;
  if (discountCode && discountCode.trim()) {
    const cleanCode = discountCode.trim().toUpperCase();
    const discount = await discountService.getByCode(cleanCode);
    if (discount && discount.active) {
      if (discount.type === 'Percentage') {
        discountAmount = subtotal * (Number(discount.value) / 100);
      } else if (discount.type === 'Fixed Amount') {
        discountAmount = Math.min(subtotal, Number(discount.value));
      }
    }
  }

  const total = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
  return { subtotal, discountAmount, total };
}
