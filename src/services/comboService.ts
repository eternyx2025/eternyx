import { query } from '@/lib/db';
import { Combo, ComboItemSelection, HydratedCombo, HydratedComboProduct } from '@/lib/types';
import { productService } from '@/services/productService';
import { v4 as uuidv4 } from 'uuid';

let tableInitialized = false;

async function ensureCombosTable() {
  if (tableInitialized) return;
  await query(`
    CREATE TABLE IF NOT EXISTS combos (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      mode VARCHAR(32) NOT NULL DEFAULT 'fixed',
      items LONGTEXT NOT NULL,
      pick_count INT NOT NULL DEFAULT 2,
      combo_price DECIMAL(10, 2) NOT NULL DEFAULT 0,
      compare_at_price DECIMAL(10, 2) NOT NULL DEFAULT 0,
      badge VARCHAR(120) DEFAULT NULL,
      image_url TEXT,
      active TINYINT(1) NOT NULL DEFAULT 1,
      position INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  tableInitialized = true;
}

function parseComboRow(row: any): Combo {
  let items: ComboItemSelection[] = [];
  if (typeof row.items === 'string') {
    try {
      items = JSON.parse(row.items);
    } catch {
      items = [];
    }
  } else if (Array.isArray(row.items)) {
    items = row.items;
  }

  return {
    id: String(row.id),
    name: String(row.name || ''),
    description: String(row.description || ''),
    mode: row.mode === 'pick_any' ? 'pick_any' : 'fixed',
    items,
    pick_count: Math.max(1, Number(row.pick_count) || 2),
    combo_price: Number(row.combo_price) || 0,
    compare_at_price: Number(row.compare_at_price) || 0,
    badge: row.badge || null,
    image_url: String(row.image_url || ''),
    active: Boolean(row.active),
    position: Number(row.position) || 0,
    created_at: row.created_at ? new Date(row.created_at).toISOString() : undefined,
  };
}

export const comboService = {
  getAll: async (): Promise<Combo[]> => {
    try {
      await ensureCombosTable();
      const rows = await query<any[]>('SELECT * FROM combos ORDER BY position ASC, created_at DESC');
      return rows.map(parseComboRow);
    } catch (err) {
      console.error('Failed to get combos:', err);
      return [];
    }
  },

  getActiveHydrated: async (): Promise<HydratedCombo[]> => {
    try {
      const [combos, products] = await Promise.all([
        comboService.getAll(),
        productService.getAll(),
      ]);

      const productMap = new Map(products.map((p) => [String(p.id), p]));

      return combos
        .filter((c) => c.active)
        .map((combo) => {
          const resolvedItems: HydratedComboProduct[] = [];

          for (const sel of combo.items || []) {
            const p = productMap.get(String(sel.productId));
            if (!p) continue;

            const requestedSize = sel.size || p.volume || p.sizes?.[0]?.size || '100ml';
            const sizeEntry = Array.isArray(p.sizes)
              ? p.sizes.find(
                  (s) => s.size.trim().toLowerCase() === requestedSize.trim().toLowerCase()
                )
              : undefined;
            const inStock = sizeEntry
              ? Number(sizeEntry.stock) > 0
              : !Array.isArray(p.sizes) || p.sizes.length === 0 || p.sizes.some((s) => Number(s.stock) > 0);

            const notes: string[] = [];
            if (p.note_profile) notes.push(p.note_profile);
            if (Array.isArray(p.top_notes)) {
              p.top_notes.slice(0, 2).forEach((n) => {
                if (n && !notes.includes(n)) notes.push(n);
              });
            }

            resolvedItems.push({
              productId: String(p.id),
              name: p.name,
              price: Number(p.price) || 0,
              image_url: p.image_url || '',
              volume: p.volume || requestedSize,
              size: requestedSize,
              quantity: Math.max(1, Number(sel.quantity) || 1),
              inStock,
              notes,
            });
          }

          return {
            ...combo,
            resolvedItems,
          };
        });
    } catch (err) {
      console.error('Failed to get hydrated active combos:', err);
      return [];
    }
  },

  getById: async (id: string): Promise<Combo | null> => {
    try {
      await ensureCombosTable();
      const rows = await query<any[]>('SELECT * FROM combos WHERE id = ?', [id]);
      if (rows.length === 0) return null;
      return parseComboRow(rows[0]);
    } catch (err) {
      console.error(`Failed to get combo ${id}:`, err);
      return null;
    }
  },

  create: async (data: Omit<Combo, 'id' | 'position' | 'created_at'>): Promise<Combo | null> => {
    const id = uuidv4();
    try {
      await ensureCombosTable();
      const countRes = await query<any[]>('SELECT COUNT(*) as count FROM combos');
      const position = Number(countRes[0]?.count) || 0;

      await query(
        `INSERT INTO combos (id, name, description, mode, items, pick_count, combo_price, compare_at_price, badge, image_url, active, position)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          (data.name || '').trim(),
          data.description || '',
          data.mode === 'pick_any' ? 'pick_any' : 'fixed',
          JSON.stringify(data.items || []),
          Math.max(1, Number(data.pick_count) || 2),
          Number(data.combo_price) || 0,
          Number(data.compare_at_price) || 0,
          data.badge ? data.badge.trim() : null,
          data.image_url || '',
          data.active === false ? 0 : 1,
          position,
        ]
      );

      return await comboService.getById(id);
    } catch (err) {
      console.error('Failed to create combo:', err);
      return null;
    }
  },

  update: async (id: string, data: Partial<Combo>): Promise<Combo | null> => {
    try {
      await ensureCombosTable();
      const fields: string[] = [];
      const values: any[] = [];

      if (data.name !== undefined) {
        fields.push('name = ?');
        values.push(data.name.trim());
      }
      if (data.description !== undefined) {
        fields.push('description = ?');
        values.push(data.description);
      }
      if (data.mode !== undefined) {
        fields.push('mode = ?');
        values.push(data.mode === 'pick_any' ? 'pick_any' : 'fixed');
      }
      if (data.items !== undefined) {
        fields.push('items = ?');
        values.push(JSON.stringify(data.items));
      }
      if (data.pick_count !== undefined) {
        fields.push('pick_count = ?');
        values.push(Math.max(1, Number(data.pick_count) || 2));
      }
      if (data.combo_price !== undefined) {
        fields.push('combo_price = ?');
        values.push(Number(data.combo_price) || 0);
      }
      if (data.compare_at_price !== undefined) {
        fields.push('compare_at_price = ?');
        values.push(Number(data.compare_at_price) || 0);
      }
      if (data.badge !== undefined) {
        fields.push('badge = ?');
        values.push(data.badge ? data.badge.trim() : null);
      }
      if (data.image_url !== undefined) {
        fields.push('image_url = ?');
        values.push(data.image_url);
      }
      if (data.active !== undefined) {
        fields.push('active = ?');
        values.push(data.active ? 1 : 0);
      }
      if (data.position !== undefined) {
        fields.push('position = ?');
        values.push(Number(data.position) || 0);
      }

      if (fields.length > 0) {
        values.push(id);
        await query(`UPDATE combos SET ${fields.join(', ')} WHERE id = ?`, values);
      }

      return await comboService.getById(id);
    } catch (err) {
      console.error(`Failed to update combo ${id}:`, err);
      return null;
    }
  },

  delete: async (id: string): Promise<boolean> => {
    try {
      await ensureCombosTable();
      const res = await query<any>('DELETE FROM combos WHERE id = ?', [id]);
      return res.affectedRows > 0;
    } catch (err) {
      console.error(`Failed to delete combo ${id}:`, err);
      return false;
    }
  },

  reorder: async (updates: { id: string; position: number }[]): Promise<boolean> => {
    try {
      await ensureCombosTable();
      for (const u of updates) {
        await query('UPDATE combos SET position = ? WHERE id = ?', [u.position, u.id]);
      }
      return true;
    } catch (err) {
      console.error('Failed to reorder combos:', err);
      return false;
    }
  },
};
