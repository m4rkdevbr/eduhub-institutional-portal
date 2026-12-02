import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article';
  keywords?: string[];
  noIndex?: boolean;
}

function definirMeta(nome: string, conteudo: string, property = false) {
  const attr = property ? 'property' : 'name';
  let el = document.querySelector(`meta[${attr}="${nome}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, nome);
    document.head.appendChild(el);
  }
  el.content = conteudo;
}

export function SeoHead({
  title,
  description,
  image,
  url,
  type = 'website',
  keywords,
  noIndex = false,
}: SeoHeadProps) {
  useEffect(() => {
    document.title = title;

    if (description) {
      definirMeta('description', description);
      definirMeta('og:description', description, true);
      definirMeta('twitter:description', description);
    }

    definirMeta('og:title', title, true);
    definirMeta('twitter:title', title);
    definirMeta('og:type', type, true);

    if (url) {
      definirMeta('og:url', url, true);
      definirMeta('twitter:url', url);
    }

    if (image) {
      definirMeta('og:image', image, true);
      definirMeta('twitter:card', 'summary_large_image');
      definirMeta('twitter:image', image);
    }

    if (keywords?.length) {
      definirMeta('keywords', keywords.join(', '));
    }

    definirMeta('robots', noIndex ? 'noindex,nofollow' : 'index,follow');
  }, [title, description, image, url, type, keywords, noIndex]);

  return null;
}
