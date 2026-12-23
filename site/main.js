// Highlight the current section in the navigation.
const links = new Map([...document.querySelectorAll('.top li a')].map(a => [a.hash.slice(1), a]));
const seen = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    links.forEach(a => a.removeAttribute('aria-current'));
    links.get(e.target.id)?.setAttribute('aria-current', 'true');
  }
}, { rootMargin: '-25% 0px -70%' });
document.querySelectorAll('section[id]').forEach(s => seen.observe(s));

// Open certificates and board images in a dialog. Without JavaScript the links open the image itself.
const box = document.querySelector('dialog');
document.addEventListener('click', e => {
  const a = e.target.closest('.certs a, a.zoom');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const title = a.dataset.title || 'Certificate: ' + a.querySelector('span').textContent;
  box.querySelector('p').textContent = title;
  const img = box.querySelector('img');
  img.src = a.href;
  img.alt = title;
  box.showModal();
});
box.addEventListener('click', e => { if (e.target === box) box.close(); });

// Load the 3D inspector only when someone asks for it.
document.querySelectorAll('.inspector').forEach(root => {
  const b = root.querySelector('.load');
  b.addEventListener('click', async () => {
    const label = b.innerHTML;
    b.disabled = true;
    b.textContent = 'Loading…';
    try {
      const { open } = await import('./inspector.js');
      root.api = await open(root);
      root.querySelector('.tools button').focus({ preventScroll: true });
    } catch (e) {
      console.error(e);
      b.disabled = false;
      b.innerHTML = label;
      root.querySelector('.part-info').textContent = 'The 3D view could not start in this browser.';
    }
  });
});
