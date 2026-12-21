import { query } from '@/lib/db';
import { Product } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

let productColumnsEnsured = false;

async function ensureProductColumns() {
  if (productColumnsEnsured) return;
  try {
    const cols = await query<any[]>('SHOW COLUMNS FROM products');
    const colNames = new Set(cols.map((c: any) => String(c.Field).toLowerCase()));
    const additions: [string, string][] = [
      ['compare_at_price', 'DECIMAL(10, 2) DEFAULT NULL'],
      ['gender', "VARCHAR(32) DEFAULT 'UNISEX'"],
      ['note_profile', 'VARCHAR(120) DEFAULT NULL'],
      ['review_count', 'INT DEFAULT 0'],
      ['is_trending', 'TINYINT(1) DEFAULT 0'],
      ['is_new_launch', 'TINYINT(1) DEFAULT 0'],
      ['is_bestseller', 'TINYINT(1) DEFAULT 0'],
      ['is_gifting', 'TINYINT(1) DEFAULT 0'],
      ['gifting_category', 'VARCHAR(120) DEFAULT NULL'],
      ['rating', 'DECIMAL(3, 2) DEFAULT 4.80'],
      ['hook', 'TEXT DEFAULT NULL'],
      ['check_pills', 'LONGTEXT DEFAULT NULL'],
      ['why_bullets', 'LONGTEXT DEFAULT NULL'],
      ['fragrance_journey', 'LONGTEXT DEFAULT NULL'],
      ['key_features', 'LONGTEXT DEFAULT NULL'],
      ['faqs', 'LONGTEXT DEFAULT NULL'],
      ['page_bg_color', 'VARCHAR(32) DEFAULT NULL'],
      ['page_text_color', 'VARCHAR(32) DEFAULT NULL'],
      ['seo_title', 'VARCHAR(255) DEFAULT NULL'],
      ['seo_description', 'TEXT DEFAULT NULL'],
      ['shopify_keywords', 'LONGTEXT DEFAULT NULL'],
    ];
    for (const [col, def] of additions) {
      if (!colNames.has(col)) {
        await query(`ALTER TABLE products ADD COLUMN ${col} ${def}`);
      }
    }
    productColumnsEnsured = true;
  } catch (e) {
    console.error('Failed to ensure product columns:', e);
  }
}

function safeJsonParse<T>(val: any, fallback: T): T {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val !== 'string') return val as T;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

function parseProduct(p: any): Product {
  return {
    ...p,
    visible: Boolean(p.visible),
    price: Number(p.price),
    compare_at_price: p.compare_at_price !== undefined && p.compare_at_price !== null ? Number(p.compare_at_price) : undefined,
    gender: p.gender || 'UNISEX',
    note_profile: p.note_profile || '',
    rating: p.rating ? Number(p.rating) : 4.8,
    review_count: p.review_count ? Number(p.review_count) : 0,
    is_trending: Boolean(p.is_trending),
    is_new_launch: Boolean(p.is_new_launch),
    is_bestseller: Boolean(p.is_bestseller),
    is_gifting: Boolean(p.is_gifting),
    gifting_category: p.gifting_category || '',
    hook: p.hook || undefined,
    check_pills: safeJsonParse(p.check_pills, undefined),
    why_bullets: safeJsonParse(p.why_bullets, undefined),
    fragrance_journey: safeJsonParse(p.fragrance_journey, undefined),
    key_features: safeJsonParse(p.key_features, undefined),
    faqs: safeJsonParse(p.faqs, undefined),
    page_bg_color: p.page_bg_color || null,
    page_text_color: p.page_text_color || null,
    seo_title: p.seo_title || undefined,
    seo_description: p.seo_description || undefined,
    shopify_keywords: safeJsonParse(p.shopify_keywords, undefined),
    top_notes: safeJsonParse(p.top_notes, []),
    heart_notes: safeJsonParse(p.heart_notes, []),
    base_notes: safeJsonParse(p.base_notes, []),
    sizes: safeJsonParse(p.sizes, []),
    additional_images: safeJsonParse(p.additional_images, []),
  };
}

const JSON_COLUMNS = new Set([
  'top_notes',
  'heart_notes',
  'base_notes',
  'sizes',
  'additional_images',
  'check_pills',
  'why_bullets',
  'fragrance_journey',
  'key_features',
  'faqs',
  'shopify_keywords',
]);

const BOOLEAN_COLUMNS = new Set([
  'visible',
  'is_trending',
  'is_new_launch',
  'is_bestseller',
  'is_gifting',
]);

const UPDATABLE_COLUMNS = new Set([
  'name',
  'description',
  'price',
  'compare_at_price',
  'rating',
  'review_count',
  'category',
  'gender',
  'note_profile',
  'volume',
  'image_url',
  'position',
  'visible',
  'badge',
  'is_trending',
  'is_new_launch',
  'is_bestseller',
  'is_gifting',
  'gifting_category',
  'top_notes',
  'heart_notes',
  'base_notes',
  'sizes',
  'additional_images',
  'hook',
  'check_pills',
  'why_bullets',
  'fragrance_journey',
  'key_features',
  'faqs',
  'page_bg_color',
  'page_text_color',
  'seo_title',
  'seo_description',
  'shopify_keywords',
]);

export const productService = {
  getAll: async (): Promise<Product[]> => {
    try {
      await ensureProductColumns();
      const products = await query<any[]>('SELECT * FROM products ORDER BY position ASC');
      return products.map(parseProduct);
    } catch (e) {
      console.error('Failed to get all products:', e);
      return [];
    }
  },

  getById: async (id: string): Promise<Product | null> => {
    try {
      await ensureProductColumns();
      const products = await query<any[]>('SELECT * FROM products WHERE id = ?', [id]);
      if (products.length === 0) return null;
      return parseProduct(products[0]);
    } catch (e) {
      console.error(`Failed to get product ${id}:`, e);
      return null;
    }
  },

  create: async (data: Omit<Product, 'id' | 'position' | 'created_at'>): Promise<Product | null> => {
    const id = uuidv4();
    try {
      await ensureProductColumns();
      const countRes = await query<any[]>('SELECT COUNT(*) as count FROM products');
      const position = countRes[0].count;

      await query(
        `INSERT INTO products (
          id, name, description, price, compare_at_price, rating, category, gender, note_profile, volume,
          image_url, position, visible, badge, is_bestseller, is_new_launch, is_trending, is_gifting,
          top_notes, heart_notes, base_notes, sizes, additional_images,
          hook, check_pills, why_bullets, fragrance_journey, key_features, faqs,
          page_bg_color, page_text_color,
          seo_title, seo_description, shopify_keywords
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.name,
          data.description || '',
          data.price,
          data.compare_at_price ?? null,
          data.rating ?? 4.8,
          data.category,
          data.gender || 'UNISEX',
          data.note_profile || null,
          data.volume || '100 ml',
          data.image_url,
          position,
          data.visible ? 1 : 0,
          data.badge || null,
          data.is_bestseller ? 1 : 0,
          data.is_new_launch ? 1 : 0,
          data.is_trending ? 1 : 0,
          data.is_gifting ? 1 : 0,
          JSON.stringify(data.top_notes || []),
          JSON.stringify(data.heart_notes || []),
          JSON.stringify(data.base_notes || []),
          JSON.stringify(data.sizes || []),
          JSON.stringify(data.additional_images || []),
          data.hook || null,
          data.check_pills ? JSON.stringify(data.check_pills) : null,
          data.why_bullets ? JSON.stringify(data.why_bullets) : null,
          data.fragrance_journey ? JSON.stringify(data.fragrance_journey) : null,
          data.key_features ? JSON.stringify(data.key_features) : null,
          data.faqs ? JSON.stringify(data.faqs) : null,
          data.page_bg_color || null,
          data.page_text_color || null,
          data.seo_title || null,
          data.seo_description || null,
          data.shopify_keywords ? JSON.stringify(data.shopify_keywords) : null,
        ]
      );
      return await productService.getById(id);
    } catch (e) {
      console.error('Failed to create product:', e);
      return null;
    }
  },

  update: async (id: string, data: Partial<Product>): Promise<Product | null> => {
    await ensureProductColumns();
    const fields: string[] = [];
    const values: any[] = [];

    for (const [key, rawValue] of Object.entries(data)) {
      if (UPDATABLE_COLUMNS.has(key) && rawValue !== undefined) {
        fields.push(`${key} = ?`);
        if (BOOLEAN_COLUMNS.has(key)) {
          values.push(rawValue ? 1 : 0);
        } else if (JSON_COLUMNS.has(key)) {
          if (rawValue === null) {
            values.push(null);
          } else if (typeof rawValue === 'string') {
            values.push(rawValue);
          } else {
            values.push(JSON.stringify(rawValue));
          }
        } else if (rawValue === '' && ['badge', 'description', 'volume', 'hook', 'note_profile', 'page_bg_color', 'page_text_color'].includes(key)) {
          values.push(null);
        } else {
          values.push(rawValue ?? null);
        }
      }
    }

    if (fields.length > 0) {
      values.push(id);
      try {
        await query(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, values);
      } catch (e) {
        console.error(`Failed to update product ${id}:`, e);
        return null;
      }
    }

    return await productService.getById(id);
  },

  delete: async (id: string): Promise<boolean> => {
    try {
      const result = await query<any>('DELETE FROM products WHERE id = ?', [id]);
      return result.affectedRows > 0;
    } catch (e) {
      console.error(`Failed to delete product ${id}:`, e);
      return false;
    }
  },

  reorder: async (updates: { id: string, position: number }[]): Promise<boolean> => {
    try {
      for (const update of updates) {
        await query('UPDATE products SET position = ? WHERE id = ?', [update.position, update.id]);
      }
      return true;
    } catch (e) {
      console.error('Failed to reorder products:', e);
      return false;
    }
  }
};
