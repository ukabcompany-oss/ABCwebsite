// Native disclosure supplies click/keyboard toggling; dismiss it like other popovers.
(() => {
 const menu=document.querySelector('.ep-contact-menu');
 if(!menu)return;
 const summary=menu.querySelector('summary');
 if(/^\/(contact|wedding-enquiry|general-enquiry|faqs)(\.html)?\/?$/.test(location.pathname))summary.setAttribute('aria-current','page');
 document.addEventListener('click',event=>{if(!menu.contains(event.target))menu.open=false;});
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&menu.open){menu.open=false;summary.focus();}
 });
})();
