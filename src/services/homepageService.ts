import { settingsService } from '@/services/settingsService';
import {
  HomepageAnnouncement,
  HomepageCategoryPill,
  HomepagePopup,
  HomepagePressItem,
  HomepageBundleCard,
  HomepageNoteProfile,
  HomepageRetailPartner,
  HomepagePromise,
  HomepageInstagramPost,
  HomepageTitles,
} from '@/lib/types';
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_CATEGORY_PILLS,
  DEFAULT_POPUP,
  DEFAULT_PRESS,
  DEFAULT_BUNDLES,
  DEFAULT_NOTE_PROFILES,
  DEFAULT_RETAIL_PARTNERS,
  DEFAULT_PROMISES,
  DEFAULT_INSTAGRAM,
  DEFAULT_TITLES,
} from '@/lib/homepageDefaults';

export {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_CATEGORY_PILLS,
  DEFAULT_POPUP,
  DEFAULT_PRESS,
  DEFAULT_BUNDLES,
  DEFAULT_NOTE_PROFILES,
  DEFAULT_RETAIL_PARTNERS,
  DEFAULT_PROMISES,
  DEFAULT_INSTAGRAM,
  DEFAULT_TITLES,
};

export const homepageService = {
  getAnnouncements: () =>
    settingsService.get<HomepageAnnouncement[]>('homepage_announcements', DEFAULT_ANNOUNCEMENTS),
  setAnnouncements: (val: HomepageAnnouncement[]) =>
    settingsService.set('homepage_announcements', val),

  getCategoryPills: () =>
    settingsService.get<HomepageCategoryPill[]>('homepage_category_pills', DEFAULT_CATEGORY_PILLS),
  setCategoryPills: (val: HomepageCategoryPill[]) =>
    settingsService.set('homepage_category_pills', val),

  getPopup: () =>
    settingsService.get<HomepagePopup>('homepage_popup', DEFAULT_POPUP),
  setPopup: (val: HomepagePopup) =>
    settingsService.set('homepage_popup', val),

  getPress: () =>
    settingsService.get<HomepagePressItem[]>('homepage_press', DEFAULT_PRESS),
  setPress: (val: HomepagePressItem[]) =>
    settingsService.set('homepage_press', val),

  getBundles: () =>
    settingsService.get<HomepageBundleCard[]>('homepage_bundles', DEFAULT_BUNDLES),
  setBundles: (val: HomepageBundleCard[]) =>
    settingsService.set('homepage_bundles', val),

  getNoteProfiles: () =>
    settingsService.get<HomepageNoteProfile[]>('homepage_note_profiles', DEFAULT_NOTE_PROFILES),
  setNoteProfiles: (val: HomepageNoteProfile[]) =>
    settingsService.set('homepage_note_profiles', val),

  getRetailPartners: () =>
    settingsService.get<HomepageRetailPartner[]>('homepage_retail_partners', DEFAULT_RETAIL_PARTNERS),
  setRetailPartners: (val: HomepageRetailPartner[]) =>
    settingsService.set('homepage_retail_partners', val),

  getPromises: () =>
    settingsService.get<HomepagePromise[]>('homepage_promises', DEFAULT_PROMISES),
  setPromises: (val: HomepagePromise[]) =>
    settingsService.set('homepage_promises', val),

  getInstagram: () =>
    settingsService.get<HomepageInstagramPost[]>('homepage_instagram', DEFAULT_INSTAGRAM),
  setInstagram: (val: HomepageInstagramPost[]) =>
    settingsService.set('homepage_instagram', val),

  getTitles: () =>
    settingsService.get<HomepageTitles>('homepage_titles', DEFAULT_TITLES),
  setTitles: (val: HomepageTitles) =>
    settingsService.set('homepage_titles', val),

  getAll: async () => {
    const all = await settingsService.getAll();
    return {
      announcements: (all.homepage_announcements as HomepageAnnouncement[]) ?? DEFAULT_ANNOUNCEMENTS,
      categoryPills: (all.homepage_category_pills as HomepageCategoryPill[]) ?? DEFAULT_CATEGORY_PILLS,
      popup: (all.homepage_popup as HomepagePopup) ?? DEFAULT_POPUP,
      press: (all.homepage_press as HomepagePressItem[]) ?? DEFAULT_PRESS,
      bundles: (all.homepage_bundles as HomepageBundleCard[]) ?? DEFAULT_BUNDLES,
      noteProfiles: (all.homepage_note_profiles as HomepageNoteProfile[]) ?? DEFAULT_NOTE_PROFILES,
      retailPartners: (all.homepage_retail_partners as HomepageRetailPartner[]) ?? DEFAULT_RETAIL_PARTNERS,
      promises: (all.homepage_promises as HomepagePromise[]) ?? DEFAULT_PROMISES,
      instagram: (all.homepage_instagram as HomepageInstagramPost[]) ?? DEFAULT_INSTAGRAM,
      titles: (all.homepage_titles as HomepageTitles) ?? DEFAULT_TITLES,
    };
  },
};
