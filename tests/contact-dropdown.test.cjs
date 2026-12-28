const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

test('Contact disclosure dismisses outside and on Escape, preserving keyboard focus',()=>{
 const listeners={};let focused=false;const attributes={};
 const summary={setAttribute:(k,v)=>{attributes[k]=v;},focus:()=>{focused=true;}};
 const menu={open:true,querySelector:()=>summary,contains:target=>target==='inside'};
 vm.runInNewContext(fs.readFileSync('js/contact-dropdown.js','utf8'),{location:{pathname:'/wedding-enquiry'},document:{querySelector:()=>menu,addEventListener:(event,fn)=>{listeners[event]=fn;}}});
 assert.equal(attributes['aria-current'],'page');
 listeners.click({target:'inside'});assert.equal(menu.open,true);
 listeners.click({target:'outside'});assert.equal(menu.open,false);
 menu.open=true;listeners.keydown({key:'Escape'});assert.equal(menu.open,false);assert.equal(focused,true);
});
test('every shared header has the three Contact dropdown destinations',()=>{
 for(const path of fs.readdirSync('.').filter(x=>x.endsWith('.html'))){
  const html=fs.readFileSync(path,'utf8');if(!html.includes('id="ep-nav"'))continue;
  const header=html.match(/<nav id="ep-nav"[^>]*>(.*?)<\/nav>/s)[1];
  assert.match(header,/<details class="ep-contact-menu"><summary>Contact /,path);
  for(const route of ['wedding-enquiry','general-enquiry','faqs'])assert.ok(header.includes(`href="/${route}"`),path);
  assert.ok(html.includes('/js/contact-dropdown.js'),path);
 }
});
