import type { Metadata } from 'next';
import Script from 'next/script';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { rootMetadata } from '@/lib/metadata';
import { siteConfig } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = rootMetadata;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    // A stable @id lets page-level WebPage/Service nodes reference this entity
    // instead of repeating an anonymous copy, which keeps the JSON-LD one graph.
    '@id': `${siteConfig.url}/#organization`,
    name: siteConfig.legalName,
    alternateName: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    // Raster logo (>=112px) is what Google's logo guidelines expect.
    logo: `${siteConfig.url}/og/apple-touch-icon.png`,
    email: siteConfig.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '1201 N Orange Street, Suite 700',
      addressLocality: 'Wilmington',
      addressRegion: 'DE',
      postalCode: '19801',
      addressCountry: 'US',
    },
    sameAs: [siteConfig.social.x, siteConfig.social.linkedin],
  };

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteConfig.url}/#website`,
    name: siteConfig.name,
    url: siteConfig.url,
    inLanguage: 'en-US',
    publisher: { '@id': `${siteConfig.url}/#organization` },
    // No SearchAction: the site has no on-site search endpoint, and declaring a
    // bogus target only produces invalid sitelinks-searchbox markup.
  };

  // Chrome and Edge translate whole pages by wrapping every text node in a
  // <font> element. React can no longer insert or remove nodes it owns once that
  // happens, so the next commit throws "Failed to execute 'insertBefore' on
  // 'Node'" and the page dies with "Application error: a client-side exception
  // has occurred" - typically right after Generate PDF swaps the filler for the
  // preview. Opt the document out of translation: the answers have to match the
  // statutory English wording on the PDF anyway.
  return (
    <html lang="en" translate="no" className="notranslate">
      <body>
        {/* Google Tag Manager: loads gtm.js async and seeds dataLayer/gtag.
            GA4 itself is loaded directly below, not through the container. */}
        <Script id="gtm-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${siteConfig.gtmId}');
          `}
        </Script>
        {/* GA4 via gtag.js. Enhanced measurement (on by default) also reports
            page_view on client-side history changes, covering App Router nav. */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${siteConfig.gaMeasurementId}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-config" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${siteConfig.gaMeasurementId}');
          `}
        </Script>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${siteConfig.gtmId}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </body>
    </html>
  );
}
