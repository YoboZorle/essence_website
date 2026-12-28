/* Every button names what it does: <button data-do="addToCart" data-arg="restore">.
   Several actions can be listed with spaces. Each receives data-arg, the element and the click. */
const Actions = {};

document.addEventListener('click', (event) => {
  const element = event.target.closest('[data-do]');
  if (!element) return;
  for (const name of element.dataset.do.split(' ')) Actions[name]?.(element.dataset.arg, element, event);
});
