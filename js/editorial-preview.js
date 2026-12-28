"use strict";
const toggle=document.querySelector('.ep-menu-toggle');
const menu=document.querySelector('#ep-nav');
if(toggle&&menu){
 const closeMenu=()=>{toggle.setAttribute('aria-expanded','false');menu.classList.remove('ep-open');};
 toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));menu.classList.toggle('ep-open',open);});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){closeMenu();toggle.focus();}});
 menu.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
 document.addEventListener('click',event=>{if(!event.target.closest('.ep-header'))closeMenu();});
 document.querySelectorAll('#ep-nav a').forEach(a=>{if(a.pathname.replace(/\.html$/,'').replace(/\/$/,'')===location.pathname.replace(/\.html$/,'').replace(/\/$/,''))a.setAttribute('aria-current','page');});
}
function enlargeImage(img) {
  const overlay = document.getElementById("overlay");
  const enlargedContainer = document.getElementById("enlargedContainer");
  const enlargedImg = document.getElementById("enlargedImg");

  enlargedImg.src = img.src;

  enlargedImg.setAttribute("data-enlarged",img.getAttribute("data-index"))
  enlargedImg.setAttribute("data-grid",img.closest(".image_grid").id)
  overlay.style.display = "block";
  enlargedContainer.classList.add("active");
  document.body.style.overflow = "hidden"; // Disable scrolling
  
}

function closeEnlargedImage() {
  const overlay = document.getElementById("overlay");
  const enlargedContainer = document.getElementById("enlargedContainer");

  overlay.style.display = "none";
  enlargedContainer.classList.remove("active");
  document.body.style.overflow = "auto"; // Enable scrolling
}

// Play the silent hero once; native video retains its final frame.
(()=>{
 const video=document.querySelector('.ep-hero-video');
 const controls=document.querySelector('.ep-hero-controls');
 if(!video||!controls)return;
 const button=controls.querySelector('[data-hero-playback]');
 if(!button)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 video.muted=true;
 const sync=()=>{
  if(video.error)return;
  button.textContent=video.ended?'Replay video':video.paused?'Play video':'Pause video';
 };
 const play=()=>{
  if(video.error)return;
  if(!video.getAttribute('src'))video.src=video.dataset.src;
  if(video.ended)video.currentTime=0;
  video.play().catch(sync);
 };
 button.addEventListener('click',()=>{if(video.paused||video.ended)play();else video.pause();});
 ['play','pause','ended'].forEach(event=>video.addEventListener(event,sync));
 video.addEventListener('error',()=>{
  video.hidden=true;
  button.textContent='Video unavailable';
  button.disabled=true;
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();});
 reduced.addEventListener('change',()=>{if(reduced.matches)video.pause();});
 controls.hidden=false;
 sync();
 // Delay the source itself so reduced-motion/data-saving visitors only load the poster.
 if(!reduced.matches&&!navigator.connection?.saveData&&!document.hidden)play();
})();

// Native scrolling is preserved. Only reveal nearby sections; never trap scrolling.
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches||!('IntersectionObserver' in window))return;
 const targets=Array.from(document.querySelectorAll('.ep-story:not([data-story-parallax]) .ep-story-layout > div,.ep-section-head,.ep-cake-card,.ep-feature > div,.ep-process-grid article,.ep-quote .ep-wrap,.ep-enquire .ep-wrap'));
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('ep-is-visible');observer.unobserve(entry.target);}});
 },{threshold:.08,rootMargin:'0px 0px -24px 0px'});
 targets.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('ep-reveal-pending');observer.observe(el);}});
 reduced.addEventListener('change',()=>{if(reduced.matches){targets.forEach(el=>el.classList.add('ep-is-visible'));observer.disconnect();}});
})();

// A small background-only offset gives depth without changing native scrolling.
(()=>{
 const sections=Array.from(document.querySelectorAll('[data-scroll-backdrop]'));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!sections.length||reduced.matches||!('IntersectionObserver' in window))return;
 const visible=new Set();
 let frame=0;
 const update=()=>{
  frame=0;
  visible.forEach(section=>{
   const rect=section.getBoundingClientRect();
   const progress=(innerHeight-rect.top)/(innerHeight+rect.height);
   const story=section.hasAttribute('data-story-parallax');
   const offset=story?Math.max(-120,Math.min(120,(innerHeight/2-rect.top-rect.height/2)*.3)):Math.max(-32,Math.min(32,(progress-.5)*64));
   section.querySelector('.ep-scene').style.setProperty('--ep-parallax-y',`${offset.toFixed(2)}px`);
   if(story){
    const entry=(innerHeight-rect.top)/(Math.min(rect.height,innerHeight)*1.15);
    const stage=(start,duration)=>Math.max(0,Math.min(1,(entry-start)/duration)).toFixed(3);
    section.style.setProperty('--ep-story-image',stage(0,.85));
    section.style.setProperty('--ep-story-heading',stage(.08,.50));
    section.style.setProperty('--ep-story-first',stage(.20,.50));
    section.style.setProperty('--ep-story-second',stage(.32,.50));
    section.style.setProperty('--ep-story-link',stage(.44,.50));
   }
  });
 };
 const schedule=()=>{if(visible.size&&!frame&&!reduced.matches)frame=requestAnimationFrame(update);};
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
   if(isIntersecting){visible.add(target);target.classList.remove('ep-backdrop-pending');}
   else visible.delete(target);
  });
  schedule();
 },{rootMargin:'100px 0px'});
 sections.forEach(section=>{
  if(section.hasAttribute('data-story-parallax'))section.classList.add('ep-story-parallax-active');
  if(section.getBoundingClientRect().top>=innerHeight)section.classList.add('ep-backdrop-pending');
  observer.observe(section);
 });
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);
 reduced.addEventListener('change',()=>{
  if(!reduced.matches)return;
  observer.disconnect();
  cancelAnimationFrame(frame);
  window.removeEventListener('scroll',schedule);
  window.removeEventListener('resize',schedule);
  sections.forEach(section=>{
   section.classList.remove('ep-backdrop-pending');
   section.classList.remove('ep-story-parallax-active');
   section.querySelector('.ep-scene').style.removeProperty('--ep-parallax-y');
   ['image','heading','first','second','link'].forEach(name=>section.style.removeProperty(`--ep-story-${name}`));
  });
 });
})();
