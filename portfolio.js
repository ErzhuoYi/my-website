(() => {
  const dialog = document.querySelector('.evidence-dialog');
  const image = document.getElementById('viewer-image');
  const caption = document.getElementById('viewer-caption');
  const zoom = document.getElementById('viewer-zoom');
  const canvas = document.querySelector('.viewer-canvas');
  let trigger;
  if (dialog && typeof dialog.showModal === 'function') {
    document.querySelectorAll('[data-evidence]').forEach(link => {
      link.addEventListener('click', event => {
        event.preventDefault(); trigger = link;
        const text = link.dataset.caption || link.querySelector('img').alt;
        image.src = link.href; image.alt = text; caption.textContent = text;
        document.getElementById('viewer-source').href = link.href;
        canvas.classList.remove('is-zoomed'); zoom.setAttribute('aria-pressed', 'false');
        zoom.textContent = '放大细读';
        dialog.showModal(); document.documentElement.classList.add('no-scroll');
        canvas.scrollTo(0, 0);
      });
    });
    document.getElementById('viewer-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('no-scroll');
      image.removeAttribute('src'); trigger?.focus({preventScroll: true});
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    zoom.addEventListener('click', () => {
      const active = canvas.classList.toggle('is-zoomed');
      zoom.setAttribute('aria-pressed', String(active)); zoom.textContent = active ? '适应窗口' : '放大细读';
    });
  }
  const links = [...document.querySelectorAll('.case-nav a')];
  if ('IntersectionObserver' in window && links.length) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        links.forEach(link => {
          if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }
    }, {rootMargin: '-10% 0px -65% 0px'});
    document.querySelectorAll('.case-section').forEach(section => observer.observe(section));
  }
})();
