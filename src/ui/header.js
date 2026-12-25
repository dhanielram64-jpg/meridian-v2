export function initHeader() {
  const html = document.documentElement;
  const onScroll = () => html.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
