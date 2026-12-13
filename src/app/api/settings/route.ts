import { settingsService } from '@/services/settingsService';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await settingsService.getAll();
    const publicSettings = {
      storeName: settings.storeName || 'Eternyx Luxury Fragrances',
      email: settings.email || 'support@eternyx.com',
      phone: settings.phone || '+91 92796 81063',
      currency: settings.currency || 'INR',
      primaryColor: settings.primaryColor || '#d4af37',
      codEnabled: settings.codEnabled !== false,
      reelAudioMuted: Boolean(settings.reelAudioMuted),
      tagline: settings.tagline || 'The Art of Invisible Luxury',
      footerConfig: settings.footerConfig || null,
      footerText: settings.footerText || '© 2026 ETERNYX. All rights reserved.',
      instagramUrl: settings.instagramUrl || '',
      facebookUrl: settings.facebookUrl || '',
      twitterUrl: settings.twitterUrl || '',
      linkedinUrl: settings.linkedinUrl || '',
      youtubeUrl: settings.youtubeUrl || '',
      philosophyConfig: settings.philosophyConfig || null,
      categories: settings.categories || null,
      seoConfig: settings.seoConfig || null
    };
    return Response.json(publicSettings);
  } catch (error) {
    console.error('Failed to get public settings:', error);
    return Response.json({ error: 'Failed to retrieve settings' }, { status: 500 });
  }
}
