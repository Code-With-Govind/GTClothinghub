import { useEffect } from 'react';

const BASE_URL = 'https://gt-clothinghub.vercel.app';
const DEFAULT_OG_IMAGE = 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=1200&auto=format&fit=crop&q=80';

const isHttpUrl = (value) => typeof value === 'string' && /^https?:\/\//i.test(value.trim());

export default function SEO({ title, description, keywords, image, path, schema }) {
  useEffect(() => {
    const defaultTitle = 'GT CLOTHING HUB | Modern Streetwear & Graphic T-Shirts';
    const defaultDesc = 'Discover premium 240 GSM heavyweight streetwear, graphic drop t-shirts, oversized boxy tees, and everyday staples. Crafted in India.';
    const resolvedImage = isHttpUrl(image) ? image.trim() : DEFAULT_OG_IMAGE;
    
    // Page Title
    const formattedTitle = title
      ? (title.includes('GT CLOTHING HUB') ? title : `${title} | GT CLOTHING HUB`)
      : defaultTitle;
    document.title = formattedTitle;

    // Canonical Link & Origin Resolution
    const origin = typeof window !== 'undefined' && window.location.origin ? window.location.origin : BASE_URL;
    const currentPath = path || (typeof window !== 'undefined' ? window.location.pathname : '');
    const canonicalUrl = `${origin}${currentPath}`;
    
    let canonicalTag = document.querySelector('link[rel="canonical"]');
    if (!canonicalTag) {
      canonicalTag = document.createElement('link');
      canonicalTag.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalTag);
    }
    canonicalTag.setAttribute('href', canonicalUrl);

    // Meta Helper Function
    const setMeta = (attrName, attrVal, contentVal) => {
      let element = document.querySelector(`meta[${attrName}="${attrVal}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attrName, attrVal);
        document.head.appendChild(element);
      }
      element.setAttribute('content', contentVal);
    };

    // Standard Meta
    setMeta('name', 'description', description || defaultDesc);
    if (keywords) setMeta('name', 'keywords', keywords);

    // OpenGraph Meta
    setMeta('property', 'og:site_name', 'GT CLOTHING HUB');
    setMeta('property', 'og:locale', 'en_IN');
    setMeta('property', 'og:title', formattedTitle);
    setMeta('property', 'og:description', description || defaultDesc);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:type', schema ? 'product' : 'website');
    setMeta('property', 'og:image', resolvedImage);
    setMeta('property', 'og:image:alt', formattedTitle);

    // Twitter Cards
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', formattedTitle);
    setMeta('name', 'twitter:description', description || defaultDesc);
    setMeta('name', 'twitter:image', resolvedImage);
    setMeta('name', 'twitter:image:alt', formattedTitle);

    // JSON-LD Structured Data
    let scriptTag = document.querySelector('script[type="application/ld+json"]');
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.setAttribute('type', 'application/ld+json');
      document.head.appendChild(scriptTag);
    }

    if (schema) {
      scriptTag.textContent = JSON.stringify(schema);
    } else {
      // Provide Organization default schema
      scriptTag.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'GT CLOTHING HUB',
        url: BASE_URL,
        image: DEFAULT_OG_IMAGE,
        sameAs: ['https://github.com/Code-With-Govind'],
      });
    }

  }, [title, description, keywords, image, path, schema]);

  return null;
}

