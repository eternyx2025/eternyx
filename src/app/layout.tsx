import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SmoothScroll from "@/components/SmoothScroll";
import { CartProvider } from "@/context/CartContext";
import { CustomerAuthProvider } from "@/context/CustomerAuthContext";
import AuthModal from "@/components/AuthModal";
import CartDrawer from "@/components/CartDrawer";
import FloatingCart from "@/components/FloatingCart";
import ChristmasThemeLayer from "@/components/ChristmasThemeLayer";
import StyledJsxRegistry from "./registry";
import Script from "next/script";
import StorefrontFooterWrapper from "@/components/StorefrontFooterWrapper";
import { settingsService } from "@/services/settingsService";
import { DEFAULT_SEO_CONFIG, SeoConfig } from "@/lib/seoDefaults";

export async function generateMetadata(): Promise<Metadata> {
  const saved = await settingsService.get<Partial<SeoConfig>>('seoConfig', {});
  const seo: SeoConfig = { ...DEFAULT_SEO_CONFIG, ...(saved || {}) };

  let metadataBase: URL;
  try {
    metadataBase = new URL(seo.canonicalDomain || 'https://eternyxfragrance.com');
  } catch {
    metadataBase = new URL('https://eternyxfragrance.com');
  }

  const keywordsList = (seo.keywords || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

  return {
    metadataBase,
    title: seo.siteTitle || DEFAULT_SEO_CONFIG.siteTitle,
    description: seo.metaDescription || DEFAULT_SEO_CONFIG.metaDescription,
    keywords: keywordsList.length > 0 ? keywordsList : undefined,
    openGraph: {
      title: seo.siteTitle || DEFAULT_SEO_CONFIG.siteTitle,
      description: seo.metaDescription || DEFAULT_SEO_CONFIG.metaDescription,
      type: 'website',
      url: metadataBase.toString(),
      images: seo.ogImageUrl ? [{ url: seo.ogImageUrl }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.siteTitle || DEFAULT_SEO_CONFIG.siteTitle,
      description: seo.metaDescription || DEFAULT_SEO_CONFIG.metaDescription,
      images: seo.ogImageUrl ? [seo.ogImageUrl] : undefined,
    },
    verification: seo.googleSiteVerification
      ? { google: seo.googleSiteVerification }
      : undefined,
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/icon.svg', type: 'image/svg+xml' },
        { url: '/icon.png', type: 'image/png' },
      ],
      apple: [
        { url: '/apple-icon.png' },
      ],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Meta Pixel Code */}
        <Script
          id="meta-pixel"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '1050641627454023');
              fbq('track', 'PageView');
            `,
          }}
        />
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1050641627454023&ev=PageView&noscript=1"
            alt="Meta Pixel"
          />
        </noscript>
        {/* End Meta Pixel Code */}
      </head>
      <body>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
        <StyledJsxRegistry>
          <CustomerAuthProvider>
            <CartProvider>
              <ChristmasThemeLayer />
              <Navbar />
              <CartDrawer />
              <FloatingCart />
              <SmoothScroll />
              {children}
              <StorefrontFooterWrapper />
              <AuthModal />
            </CartProvider>
          </CustomerAuthProvider>
        </StyledJsxRegistry>
      </body>
    </html>
  );
}
