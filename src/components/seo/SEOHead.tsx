import { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description: string;
  canonical?: string;
  noindex?: boolean;
  ogImage?: string;
  ogType?: string;
}

const SITE_NAME = 'RankPulse';

export function SEOHead({
  title,
  description,
  canonical,
  noindex = false,
  ogImage = 'https://rankpulse.io/og-image.jpg',
  ogType = 'website'
}: SEOHeadProps) {
  const fullTitle = title === SITE_NAME ? title : `${title} | ${SITE_NAME}`;
  const canonicalUrl = canonical || (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');

  useEffect(() => {
    document.title = fullTitle;

    const setMeta = (name: string, content: string, attr: string = 'name') => {
      let element = document.querySelector(`meta[${attr}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    const setLink = (rel: string, href: string) => {
      let element = document.querySelector(`link[rel="${rel}"]`);
      if (!element) {
        element = document.createElement('link');
        element.setAttribute('rel', rel);
        document.head.appendChild(element);
      }
      element.setAttribute('href', href);
    };

    setMeta('description', description);
    setMeta('og:title', fullTitle, 'property');
    setMeta('og:description', description, 'property');
    setMeta('og:type', ogType, 'property');
    setMeta('og:image', ogImage, 'property');
    setMeta('og:site_name', SITE_NAME, 'property');
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:site', '@rankpulse');
    setMeta('twitter:title', fullTitle);
    setMeta('twitter:description', description);
    setMeta('twitter:image', ogImage);

    if (canonicalUrl) {
      setLink('canonical', canonicalUrl);
      setMeta('og:url', canonicalUrl, 'property');
    }

    if (noindex) {
      setMeta('robots', 'noindex,nofollow');
    } else {
      const robotsEl = document.querySelector('meta[name="robots"]');
      if (robotsEl && robotsEl.getAttribute('content') === 'noindex,nofollow') {
        robotsEl.setAttribute('content', 'index,follow');
      }
    }

    return () => {
      // Clean up noindex tag on unmount to prevent it leaking to other pages
      const robotsEl = document.querySelector('meta[name="robots"]');
      if (robotsEl && robotsEl.getAttribute('content') === 'noindex,nofollow') {
        robotsEl.remove();
      }
      // Clean up canonical link on unmount to prevent stale canonical during SPA navigation
      const canonicalEl = document.querySelector('link[rel="canonical"]');
      if (canonicalEl) {
        canonicalEl.remove();
      }
    };
  }, [fullTitle, description, canonicalUrl, ogImage, ogType, noindex]);

  return null;
}
