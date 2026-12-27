// Small helpers shared by the CIE replica nav, hero and footer links.

export function scrollToHash(href: string) {
  if (!href.startsWith('#')) return;
  const id = href.slice(1);
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
