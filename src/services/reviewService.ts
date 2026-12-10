import { query } from '@/lib/db';
import { Review } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

let columnsEnsured = false;

async function ensureReviewColumns() {
  if (columnsEnsured) return;
  try {
    const cols = await query<any[]>('SHOW COLUMNS FROM reviews');
    const colNames = new Set(cols.map((c: any) => String(c.Field).toLowerCase()));
    if (!colNames.has('headline')) {
      await query('ALTER TABLE reviews ADD COLUMN headline VARCHAR(255) DEFAULT NULL');
    }
    if (!colNames.has('image_url')) {
      await query('ALTER TABLE reviews ADD COLUMN image_url TEXT DEFAULT NULL');
    }
    columnsEnsured = true;
  } catch (e) {
    console.error('Failed to ensure review columns:', e);
  }
}

function mapReviewRow(r: any): Review {
  return {
    id: r.id,
    product_id: r.product_id,
    product_name: r.product_name,
    customer: r.customer,
    rating: Number(r.rating),
    headline: r.headline || '',
    comment: r.comment || '',
    image_url: r.image_url || '',
    status: r.status,
    created_at: r.created_at,
    date: r.date,
  };
}

export const reviewService = {
  getAll: async (): Promise<Review[]> => {
    try {
      await ensureReviewColumns();
      const reviews = await query<any[]>('SELECT * FROM reviews ORDER BY created_at DESC');
      return reviews.map(mapReviewRow);
    } catch (e) {
      console.error('Failed to get reviews:', e);
      return [];
    }
  },

  getById: async (id: string): Promise<Review | null> => {
    try {
      await ensureReviewColumns();
      const results = await query<any[]>('SELECT * FROM reviews WHERE id = ?', [id]);
      if (results.length === 0) return null;
      return mapReviewRow(results[0]);
    } catch (e) {
      console.error(`Failed to get review ${id}:`, e);
      return null;
    }
  },

  getByProduct: async (productName: string): Promise<Review[]> => {
    try {
      await ensureReviewColumns();
      const reviews = await query<any[]>('SELECT * FROM reviews WHERE product_name = ? AND status = "Published" ORDER BY created_at DESC', [productName]);
      return reviews.map(mapReviewRow);
    } catch (e) {
      console.error(`Failed to get reviews for product ${productName}:`, e);
      return [];
    }
  },

  create: async (data: Omit<Review, 'id' | 'status' | 'created_at' | 'date'> & { status?: string }): Promise<Review | null> => {
    await ensureReviewColumns();
    const id = `REV-${uuidv4().slice(0, 8).toUpperCase()}`;
    const now = new Date().toISOString();
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    try {
      await query(
        `INSERT INTO reviews (id, product_id, product_name, customer, rating, headline, comment, image_url, status, created_at, date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.product_id || null,
          data.product_name,
          data.customer,
          data.rating || 5,
          data.headline || null,
          data.comment || '',
          data.image_url || null,
          data.status || 'Pending',
          now,
          dateStr
        ]
      );
      return await reviewService.getById(id);
    } catch (e) {
      console.error('Failed to create review:', e);
      return null;
    }
  },

  update: async (id: string, data: Partial<Review>): Promise<Review | null> => {
    await ensureReviewColumns();
    const allowedColumns = new Set([
      'product_id',
      'product_name',
      'customer',
      'rating',
      'headline',
      'comment',
      'image_url',
      'status',
      'date',
    ]);
    const fields: string[] = [];
    const values: any[] = [];

    for (const [key, value] of Object.entries(data)) {
      const dbKey = key === 'productName' ? 'product_name' : key;
      if (allowedColumns.has(dbKey) && value !== undefined) {
        fields.push(`${dbKey} = ?`);
        values.push(value);
      }
    }

    if (fields.length > 0) {
      values.push(id);
      try {
        await query(`UPDATE reviews SET ${fields.join(', ')} WHERE id = ?`, values);
      } catch (e) {
        console.error(`Failed to update review ${id}:`, e);
        return null;
      }
    }

    return await reviewService.getById(id);
  },

  delete: async (id: string): Promise<boolean> => {
    try {
      const res = await query<any>('DELETE FROM reviews WHERE id = ?', [id]);
      return res.affectedRows > 0;
    } catch (e) {
      console.error(`Failed to delete review ${id}:`, e);
      return false;
    }
  }
};
