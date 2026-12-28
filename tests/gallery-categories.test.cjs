const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('gallery defaults to weddings and follows category links and browser history', () => {
  const ids = ['wedding-cakes', 'dessert-table', 'celebration-cakes'];
  const links = ids.map(id => ({ hash: '#' + id, attributes: {}, setAttribute(k,v) { this.attributes[k]=v; }, removeAttribute(k) { delete this.attributes[k]; } }));
  const sections = ids.map(id => ({ id, hidden: false }));
  const location = { hash: '' };
  const listeners = {};
  vm.runInNewContext(fs.readFileSync('js/gallery.js','utf8'), {
    location, window: { addEventListener: (name,fn) => { listeners[name]=fn; } },
    document: { querySelectorAll: selector => selector.includes('categories') ? links : sections, querySelector: () => null }
  });
  const visible = () => sections.filter(s => !s.hidden).map(s=>s.id);
  assert.deepEqual(visible(), ['wedding-cakes']);
  for (const id of ['dessert-table','celebration-cakes','wedding-cakes']) {
    location.hash = '#' + id; listeners.hashchange();
    assert.deepEqual(visible(),[id]);
    assert.equal(links.filter(link=>link.attributes['aria-current']==='true').length,1);
  }
  location.hash='#unrecognised'; listeners.hashchange();
  assert.deepEqual(visible(),['wedding-cakes']);
});

test('uploaded wedding photographs are displayed in the supplied order', () => {
  const html=fs.readFileSync('gallery.html','utf8');
  assert.match(html, /class="ep-gallery-categories"/);
  const section=html.split('id="wedding-cakes"')[1].split('</section>')[0];
  const photos=[...section.matchAll(/<img src="\/images\/gallery\/weddings\/([^".]+)\.webp"/g)].map(m=>m[1]);
  assert.deepEqual(photos,['froyleparkstyledwedding-212-1','e01a3129-1','shoot-595','cake-2','cake-1','img-3718-1','8i6a7617','ruizrocksweddings-rownhhams-house-00049','w1-5125','shoot-569-1','reception6','nk-photography-art-deco-goth-25','botanical-celebration-cake-on-wooden-stool','elegant-goddards-wedding-cake','elegant-mint-and-gold-cascading-wedding-cake','sculptural-crimson-petal-cake','elegant-gold-and-green-flower-cake-1','elegant-gold-and-rose-wedding-cake-1','pastel-ruffled-rose-tier-cake-1']);
});
