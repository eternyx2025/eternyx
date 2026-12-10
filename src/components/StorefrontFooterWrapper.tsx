'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import FraganoteFooter, { FooterProps } from './fraganote/FraganoteFooter';

export default function StorefrontFooterWrapper() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');
  const [footerData, setFooterData] = useState<FooterProps>({
    phone: '+91 92796 81063',
    brandName: 'ETERNYX',
    tagline: 'Memories • Feelings • Notes • Fragrances',
    hours: 'Timing: 10:00am to 7:00pm, Monday to Friday',
    contactHeading: 'Contact us',
    subscribeEnabled: true,
    subscribeTitle: 'Subscribe',
    subscribeDesc: 'Enter your email below to be the first to know about new collections and product launches.',
    social: {},
  });

  useEffect(() => {
    if (isAdmin) return;
    let active = true;

    Promise.all([
      fetch('/api/settings').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/homepage').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]).then(([settingsRes, homepageRes]) => {
      if (!active || !settingsRes) return;
      const titles = homepageRes?.data?.titles;
      const fc = settingsRes.footerConfig || {};

      setFooterData({
        phone: settingsRes.phone || '+91 92796 81063',
        hours: fc.hours || 'Timing: 10:00am to 7:00pm, Monday to Friday',
        contactHeading: fc.contactHeading || 'Contact us',
        subscribeEnabled: fc.subscribeEnabled !== false,
        subscribeTitle: fc.subscribeTitle || 'Subscribe',
        subscribeDesc:
          fc.subscribeDesc ||
          'Enter your email below to be the first to know about new collections and product launches.',
        brandName: fc.brandWordmark || titles?.brandWordmark || settingsRes.storeName || 'ETERNYX',
        tagline: fc.brandTagline || titles?.brandTagline || 'Memories • Feelings • Notes • Fragrances',
        columns: Array.isArray(fc.columns) && fc.columns.length > 0 ? fc.columns : undefined,
        bottomLinks: Array.isArray(fc.bottomLinks) ? fc.bottomLinks : [],
        copyright: fc.copyright || settingsRes.footerText || '',
        disclaimer: fc.disclaimer || '',
        socialItems: Array.isArray(fc.socialItems) && fc.socialItems.length > 0 ? fc.socialItems : undefined,
        social: {
          instagram: settingsRes.instagramUrl || undefined,
          facebook: settingsRes.facebookUrl || undefined,
          linkedin: settingsRes.linkedinUrl || undefined,
          youtube: settingsRes.youtubeUrl || undefined,
          twitter: settingsRes.twitterUrl || undefined,
        },
      });
    });

    return () => {
      active = false;
    };
  }, [isAdmin]);

  if (isAdmin) return null;
  return <FraganoteFooter {...footerData} />;
}
