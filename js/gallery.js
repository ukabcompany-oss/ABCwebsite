(() => {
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
