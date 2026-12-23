// Helper para actualizar dinámicamente meta tags, canonical, hreflang y OpenGraph por ruta
const setMeta = (selector, attr, value) => {
  if (typeof document === 'undefined' || !value) return;
  const el = document.querySelector(selector);
  if (el) el.setAttribute(attr, value);
};

export function updatePageSeo({ title, description, path = '/', image }) {
  if (typeof document === 'undefined') return;
  const origin = 'https://www.rentungroup.com';
  const fullUrl = path.startsWith('http') ? path : `${origin}${path.startsWith('/') ? path : '/' + path}`;

  if (title) {
    document.title = title;
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="twitter:title"]', 'content', title);
  }
  if (description) {
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="twitter:description"]', 'content', description);
  }
  setMeta('link[rel="canonical"]', 'href', fullUrl);
  setMeta('link[rel="alternate"][hreflang="es"]', 'href', fullUrl);
  setMeta('link[rel="alternate"][hreflang="x-default"]', 'href', fullUrl);
  setMeta('meta[property="og:url"]', 'content', fullUrl);
  setMeta('meta[property="twitter:url"]', 'content', fullUrl);
  if (image) {
    const fullImg = image.startsWith('http') ? image : `${origin}${image.startsWith('/') ? image : '/' + image}`;
    setMeta('meta[property="og:image"]', 'content', fullImg);
    setMeta('meta[property="twitter:image"]', 'content', fullImg);
  }
}
