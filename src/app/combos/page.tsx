import { comboService } from '@/services/comboService';
import CombosPageClient from '@/components/fraganote/CombosPageClient';

export const dynamic = 'force-dynamic';

export default async function CombosPage() {
  const combos = await comboService.getActiveHydrated().catch(() => []);
  return <CombosPageClient initialCombos={combos} />;
}
