const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const script=fs.readFileSync(path.join(root,'js/editorial-preview.js'),'utf8');
const controller=script.slice(script.indexOf('// A small background-only offset'));

function setup({reduced=false,supported=true,story=false}={}){
 const style=new Map(),storyStyle=new Map(),classes=new Set();
 const scene={style:{setProperty:(k,v)=>style.set(k,v),removeProperty:k=>style.delete(k)}};
 const section={top:800,hasAttribute:name=>story&&name==='data-story-parallax',style:{setProperty:(k,v)=>storyStyle.set(k,v),removeProperty:k=>storyStyle.delete(k)},getBoundingClientRect(){return {top:this.top,height:600};},querySelector:()=>scene,classList:{add:v=>classes.add(v),remove:v=>classes.delete(v)}};
 const window=new EventTarget(),preference=new EventTarget();preference.matches=reduced;
 const frames=new Map();let id=0,observer;
 class Observer{
  constructor(callback){this.callback=callback;observer=this;}
  observe(){}
  disconnect(){this.disconnected=true;}
 }
 if(supported)window.IntersectionObserver=Observer;
 vm.runInNewContext(controller,{document:{querySelectorAll:()=>[section]},window,matchMedia:()=>preference,innerHeight:800,IntersectionObserver:Observer,requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:id=>frames.delete(id)});
 return {section,style,storyStyle,classes,window,preference,frames,get observer(){return observer;},flush(){for(const [id,fn] of [...frames]){frames.delete(id);fn();}}};
}

test('reveals approaching backgrounds and clamps movement to the available image bleed',()=>{
 const s=setup();assert.ok(s.classes.has('ep-backdrop-pending'));
 s.observer.callback([{target:s.section,isIntersecting:true}]);s.flush();
 assert.equal(s.classes.has('ep-backdrop-pending'),false);
 assert.equal(s.style.get('--ep-parallax-y'),'-32.00px');
 s.section.top=100;s.window.dispatchEvent(new Event('scroll'));s.flush();
 assert.equal(s.style.get('--ep-parallax-y'),'0.00px');
 s.section.top=-2000;s.window.dispatchEvent(new Event('scroll'));s.flush();
 assert.equal(s.style.get('--ep-parallax-y'),'32.00px');
});

test('batches scroll work and stops updating sections outside the viewport',()=>{
 const s=setup();s.observer.callback([{target:s.section,isIntersecting:true}]);
 s.window.dispatchEvent(new Event('scroll'));s.window.dispatchEvent(new Event('scroll'));
 assert.equal(s.frames.size,1);s.flush();
 const previous=s.style.get('--ep-parallax-y');
 s.observer.callback([{target:s.section,isIntersecting:false}]);
 s.section.top=100;s.window.dispatchEvent(new Event('scroll'));s.flush();
 assert.equal(s.style.get('--ep-parallax-y'),previous);assert.equal(s.frames.size,0);
});

for(const options of [{reduced:true},{supported:false}]){
 test(`static backgrounds remain available with ${JSON.stringify(options)}`,()=>{
  const s=setup(options);assert.equal(s.observer,undefined);
  assert.equal(s.classes.size,0);assert.equal(s.style.size,0);
  s.window.dispatchEvent(new Event('scroll'));assert.equal(s.frames.size,0);
 });
}

test('changing to reduced motion cancels work and restores static imagery',()=>{
 const s=setup({story:true});s.observer.callback([{target:s.section,isIntersecting:true}]);s.flush();
 s.window.dispatchEvent(new Event('scroll'));s.preference.matches=true;s.preference.dispatchEvent(new Event('change'));
 assert.equal(s.observer.disconnected,true);assert.equal(s.frames.size,0);
 assert.equal(s.style.size,0);assert.equal(s.storyStyle.size,0);assert.equal(s.classes.size,0);
 s.window.dispatchEvent(new Event('scroll'));assert.equal(s.frames.size,0);
});

test('story images and text reveal in stages as scrolling advances and reverse when scrolling back',()=>{
 const s=setup({story:true});assert.ok(s.classes.has('ep-story-parallax-active'));
 s.observer.callback([{target:s.section,isIntersecting:true}]);s.flush();
 assert.equal(s.storyStyle.get('--ep-story-image'),'0.000');
 assert.equal(s.style.get('--ep-parallax-y'),'-120.00px');
 s.section.top=600;s.window.dispatchEvent(new Event('scroll'));s.flush();
 const image=+s.storyStyle.get('--ep-story-image');
 assert.ok(image>0&&image<1);
 assert.ok(+s.storyStyle.get('--ep-story-heading')>+s.storyStyle.get('--ep-story-first'));
 assert.ok(+s.storyStyle.get('--ep-story-first')>+s.storyStyle.get('--ep-story-second'));
 assert.equal(s.storyStyle.get('--ep-story-link'),'0.000');
 s.section.top=100;s.window.dispatchEvent(new Event('scroll'));s.flush();
 assert.ok([...s.storyStyle.values()].every(v=>v==='1.000'));
 s.section.top=600;s.window.dispatchEvent(new Event('scroll'));s.flush();
 assert.equal(+s.storyStyle.get('--ep-story-image'),image);
 s.section.top=-2000;s.window.dispatchEvent(new Event('scroll'));s.flush();
 assert.equal(s.style.get('--ep-parallax-y'),'120.00px');
});

test('reduced motion leaves story text and images fully visible without scroll enhancement',()=>{
 const s=setup({story:true,reduced:true});
 assert.equal(s.classes.size,0);assert.equal(s.storyStyle.size,0);
});

test('uses the selected images and preserves remaining content after collection removal',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const before=execFileSync('git',['show','cea76e70df1af3adde18ada5c3ea73b448afb019:index.html'],{cwd:root,encoding:'utf8'})
  .replace(/<section class="ep-collection ep-wrap">[\s\S]*?<\/section>\n/,'');
 const expected=['story-left.webp','story-right.webp','packages-backdrop.webp','enquiry-backdrop.webp'];
 for(const name of expected){assert.equal(html.split('/images/index/'+name).length-1,1);assert.ok(fs.existsSync(path.join(root,'images/index',name)));}
 assert.equal((html.match(/data-scroll-backdrop/g)||[]).length,3);
 const text=s=>s.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
 assert.equal(text(html),text(before));
 const links=s=>[...s.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(links(html),links(before));
 const hero=s=>s.slice(s.indexOf('<section class="ep-hero"'),s.indexOf('<section class="ep-story'));
 assert.equal(hero(html),hero(before));
});
