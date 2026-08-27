(() => {
  const canHover = () => window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches;
  let ghost = null;
  let frame = 0;
  let x = -40;
  let y = -40;

  function ensureGhost() {
    if (!canHover()) return null;
    if (!ghost || !ghost.isConnected) {
      ghost = document.querySelector('.cursor-ghost-global');
      if (!ghost) {
        ghost = document.createElement('span');
        ghost.className = 'cursor-ghost cursor-ghost-global';
        ghost.setAttribute('aria-hidden', 'true');
        ghost.innerHTML = '<i></i><i></i>';
        document.body.appendChild(ghost);
      }
    }

    document.querySelectorAll('.cursor-ghost:not(.cursor-ghost-global)').forEach((element) => {
      element.style.display = 'none';
    });
    return ghost;
  }

  function render() {
    const element = ensureGhost();
    if (!element) {
      frame = 0;
      return;
    }
    element.style.transform = `translate3d(${x - 9}px, ${y - 10}px, 0)`;
    element.classList.add('is-visible');
    frame = 0;
  }

  function move(event) {
    if (event.pointerType === 'touch' || !canHover()) return;
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = window.requestAnimationFrame(render);
  }

  function hide() {
    if (ghost) ghost.classList.remove('is-visible');
  }

  function init() {
    ensureGhost();
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('mouseleave', hide);
    window.addEventListener('blur', hide);

    const observer = new MutationObserver(() => ensureGhost());
    observer.observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
