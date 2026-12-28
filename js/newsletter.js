/* Enhance the existing consent-loaded MailerLite form, without replacing its submission flow. */
(()=>{
 'use strict';
 const section=document.querySelector('.ep-newsletter');
 if(!section)return;
 const brochure='/packages/pdf/Wedding-Package-2025.pdf';
 const enhance=()=>{
  const form=section.querySelector('.ml-block-form');
  if(!form)return;
  form.setAttribute('aria-describedby','newsletter-privacy');
  const fields=[['email','Email address','email',true,'email'],['name',"Bride/Groom’s name",'text',true,'name'],['phone','Phone number (optional)','tel',false,'tel']];
  fields.forEach(([key,title,type,required,autocomplete])=>{
   const input=form.querySelector(`[name="fields[${key}]"]`);
   if(!input)return;
   input.id=`newsletter-${key}`;input.type=type;input.required=required;
   input.autocomplete=autocomplete;input.placeholder=title;
   input.setAttribute('aria-label',title);input.setAttribute('aria-required',String(required));
   const label=input.closest('.ml-field-group')?.querySelector('label');
   if(label){label.htmlFor=input.id;if(label.textContent!==title)label.textContent=title;}
  });
  const success=section.querySelector('.ml-form-successContent');
  if(success&&!success.querySelector('[data-newsletter-brochure]')){
   const link=document.createElement('a');link.href=brochure;link.download='Wedding-Package-2025.pdf';
   link.className='ep-button';link.dataset.newsletterBrochure='';link.textContent='Download brochure now';success.appendChild(link);
  }
 };
 const observer=new MutationObserver(enhance);
 observer.observe(section.querySelector('.ml-embedded'),{childList:true,subtree:true});
 enhance();
})();
