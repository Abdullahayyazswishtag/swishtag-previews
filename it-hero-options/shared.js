/* SwishTag IT-Development Header Interactions (Mega-Dropdown + Mobile Drawer) */
(function(){
  const solItem = document.querySelector('.nav-item[data-mega]');
  const solBtn = solItem && solItem.querySelector('.nav-trigger');
  let closeTimer = null;

  if (solItem && solBtn) {
    const open = () => { clearTimeout(closeTimer); solItem.classList.add('open'); solBtn.setAttribute('aria-expanded','true'); };
    const close = () => { solItem.classList.remove('open'); solBtn.setAttribute('aria-expanded','false'); };
    solBtn.addEventListener('click', (e) => {
      e.preventDefault();
      solItem.classList.contains('open') ? close() : open();
    });
    solItem.addEventListener('mouseenter', () => { if (window.innerWidth > 1060) open(); });
    solItem.addEventListener('mouseleave', () => {
      if (window.innerWidth > 1060) closeTimer = setTimeout(close, 160);
    });
    document.addEventListener('click', (e) => {
      if (!solItem.contains(e.target)) close();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  const burger = document.querySelector('.burger');
  const drawer = document.querySelector('.mob-drawer');
  if (burger && drawer) {
    burger.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(isOpen));
    });
  }
})();
