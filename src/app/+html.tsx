/**
 * The HTML wrapper for every page of the website (web only).
 * Runs at build time during static export, not in the browser.
 */
import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

const SITE_URL = 'https://independentjourney.com';
/**
 * Google tag, loaded through Seth's Google Tag Manager container (15 Nov 2026).
 * Not a secret. Left out of deploy previews and local builds so test clicks
 * do not count. Page views, including moves between pages inside the site,
 * are handled by the Google Analytics tag configured in Tag Manager (GA4's
 * "page changes based on browser history events" is on by default).
 */
export const GTM_CONTAINER_ID = 'GTM-5JLGHV3C';
const ANALYTICS_ON = process.env.EXPO_PUBLIC_APP_ENV !== 'preview' && process.env.NODE_ENV === 'production';
const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Independent Journey',
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo-512.png`, width: 512, height: 512 },
      description:
        'An introduction platform for intended parents and gestational surrogates planning an independent, agency-free surrogacy journey in the United States.',
      areaServed: 'US',
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Independent Journey',
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: 'en-US',
    },
  ],
};

export default function Root({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();
  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="theme-color" content="#F8F5EF" />
        <ScrollViewStyleReset />
        <link rel="stylesheet" href="/landing.css" />
        <link rel="stylesheet" href="/site.css" />
        <style dangerouslySetInnerHTML={{ __html: 'body{background-color:#F8F5EF;}' }} />
        {/* Favicons: the SVG scales everywhere; the PNGs are what Google shows next to the site in search results (multiples of 48px). */}
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        {/* Tells search engines who runs the site and what it is (shown as a knowledge panel / sitelinks search box). */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }} />
        {/* Google tag via Tag Manager, exactly as Google provides it. */}
        {ANALYTICS_ON ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());`,
              }}
            />
          </>
        ) : null}
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
