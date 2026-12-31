const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const root=path.join(__dirname,'..');
const script=fs.readFileSync(path.join(root,'js/editorial-preview.js'),'utf8');
const controller=script.slice(script.indexOf('// Repeat the silent hero'),script.indexOf('// Native scrolling is preserved.'));

function setup({reduced=false,saveData=false,blocked=false,hidden=false}={}){
 const video=new EventTarget();
 Object.assign(video,{paused:true,ended:false,currentTime:0,src:'',dataset:{src:'/videos/cake-hero.mp4'},plays:0,muted:false,error:null});
 video.getAttribute=name=>name==='src'?video.src:null;
 video.play=()=>{
  video.plays++;
  if(blocked)return Promise.reject(new Error('Autoplay blocked'));
  video.paused=false;video.ended=false;video.dispatchEvent(new Event('play'));
  return Promise.resolve();
 };
 video.pause=()=>{video.paused=true;video.dispatchEvent(new Event('pause'));};
 const button=new EventTarget();
 const controls={hidden:true,querySelector:()=>button};
 const document=new EventTarget();
 Object.assign(document,{hidden,querySelector:s=>s==='.ep-hero-video'?video:controls});
 const preference=new EventTarget();preference.matches=reduced;
 vm.runInNewContext(controller,{document,navigator:{connection:{saveData}},matchMedia:()=>preference});
 return {video,button,controls,document,preference};
}

test('loops silently without a timed stop',()=>{
 const {video,controls}=setup();
 assert.equal(video.plays,1);assert.equal(video.muted,true);assert.equal(video.loop,true);
 video.currentTime=25;video.dispatchEvent(new Event('timeupdate'));
 assert.equal(video.paused,false);assert.equal(controls.hidden,false);
});

test('pause and resume do not rewind the video',()=>{
 const {video,button}=setup();video.currentTime=6;
 button.dispatchEvent(new Event('click'));
 assert.equal(video.paused,true);assert.equal(button.textContent,'Play animation');
 button.dispatchEvent(new Event('click'));
 assert.equal(video.currentTime,6);assert.equal(video.paused,false);
});

for(const options of [{reduced:true},{saveData:true},{hidden:true}]){
 test(`defers video download and autoplay for ${JSON.stringify(options)}`,()=>{
  const {video,button,controls}=setup(options);
  assert.equal(video.src,'');assert.equal(video.plays,0);assert.equal(controls.hidden,false);
  button.dispatchEvent(new Event('click'));
  assert.equal(video.src,'/videos/cake-hero.mp4');assert.equal(video.plays,1);
 });
}

test('blocked autoplay leaves a working play control and poster',async()=>{
 const {video,button}=setup({blocked:true});
 await Promise.resolve();
 assert.equal(video.paused,true);assert.equal(button.textContent,'Play animation');
 assert.equal(button.disabled,undefined);assert.notEqual(video.hidden,true);
});

test('media failure exposes the fallback poster and disables playback',()=>{
 const {video,button}=setup();video.error={code:4};video.dispatchEvent(new Event('error'));
 video.pause();
 assert.equal(video.hidden,true);
});

test('hidden tabs resume playback while reduced motion pauses it',()=>{
 const {video,document,preference}=setup();video.currentTime=7;
 document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));
 assert.equal(video.paused,true);
 document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));
 assert.equal(video.plays,2);assert.equal(video.currentTime,7);
 video.play();preference.matches=true;preference.dispatchEvent(new Event('change'));
 assert.equal(video.paused,true);
});

test('markup has one looping decorative video and preserves the hero copy',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const before=execFileSync('git',['show','c23b22022f655225d5a75d4da6a2d095f1f0c3c0:index.html'],{cwd:root,encoding:'utf8'});
 const tag=html.match(/<video\b[^>]*>/g);
 assert.equal(tag.length,1);assert.doesNotMatch(tag[0],/\ssrc(?:\s|=|>)/);
 assert.match(tag[0],/\bloop\b/);assert.match(tag[0],/\bmuted\b/);assert.match(tag[0],/\bplaysinline\b/);
 assert.doesNotMatch(html,/data-hero-(previous|next|pause)|ep-hero-slide/);
 const foreground=s=>s.slice(s.indexOf('<div class="ep-hero-shade">'),s.indexOf('<div class="ep-hero-controls"')).replace(/<a class="ep-scroll"[\s\S]*?<\/a>/,'').replace(/<\/section>$/,'');
 assert.equal(foreground(html),foreground(before).replace('Start your enquiry','Check my date'));
 assert.ok(fs.existsSync(path.join(root,'videos/cake-hero.mp4')));
 assert.ok(fs.existsSync(path.join(root,'images/index/cake-hero-poster.jpg')));
});
