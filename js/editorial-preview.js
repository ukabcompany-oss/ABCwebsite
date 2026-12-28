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
 const targets=Array.from(document.querySelectorAll('.ep-story-layout > div,.ep-section-head,.ep-cake-card,.ep-feature > div,.ep-process-grid article,.ep-quote .ep-wrap,.ep-enquire .ep-wrap'));
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('ep-is-visible');observer.unobserve(entry.target);}});
 },{threshold:.08,rootMargin:'0px 0px -24px 0px'});
 targets.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('ep-reveal-pending');observer.observe(el);}});
 reduced.addEventListener('change',()=>{if(reduced.matches){targets.forEach(el=>el.classList.add('ep-is-visible'));observer.disconnect();}});
})();
