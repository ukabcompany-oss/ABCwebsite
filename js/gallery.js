(() => {
  const categories = [...document.querySelectorAll('.ep-gallery-categories a')];
  const sections = [...document.querySelectorAll('.ep-gallery-section')];
  const selectCategory = () => {
    const selected = categories.find(link => link.hash === location.hash) || categories[0];
    sections.forEach(section => { section.hidden = '#' + section.id !== selected.hash; });
    categories.forEach(link => {
      if (link === selected) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };
  if (categories.length) {
    selectCategory();
    window.addEventListener('hashchange', selectCategory);
  }
  const dialog = document.querySelector('.ep-photo-dialog');
  if (!dialog || !dialog.showModal) return;
  const image = dialog.querySelector('img');
  document.querySelectorAll('[data-gallery-photo]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      dialog.showModal();
    });
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
})();
