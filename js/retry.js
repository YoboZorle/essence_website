/* On a weak connection the site's script may fail to arrive. This asks for it again, waiting a little longer each time. */
function fetchAgain(script, wait = 1000) {
  setTimeout(() => {
    if (document.readyState === 'loading') return fetchAgain(script, wait);
    const next = document.createElement('script');
    next.src = `${script.src.split('?')[0]}?again=${Date.now()}`;
    next.onerror = () => fetchAgain(next, Math.min(wait * 2, 15000));
    document.head.append(next);
  }, wait);
}
