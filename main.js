'use strict';
const $=sel=>document.querySelector(sel), all=sel=>Array.from(document.querySelectorAll(sel));
const root=document.documentElement;
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function store(key,value){try{localStorage.setItem(key,value)}catch{}}
const menu=$('nav'),toggle=$('.toggle');
function navigation(open){
  menu.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',open);
}
toggle.onclick=()=>navigation(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))navigation(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){navigation(false);toggle.focus()}});
function active(){
  $('header').classList.toggle('scrolled',scrollY>5);
  const end=document.querySelector("footer");
  const atBottom=scrollY+innerHeight>=end.offsetTop+end.offsetHeight-2;
  const sections=all('main section');
  const selected=sections.find(s=>'#'+s.id===location.hash);
  const id=atBottom
    ? (selected && selected.getBoundingClientRect().top>=55 ? selected.id : 'running')
    : sections.filter(s=>s.getBoundingClientRect().top<=110).pop()?.id||'home';
  for(const link of all('nav a')){
    if(link.hash==='#'+id)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
function theme(dark){
  root.classList.toggle('dark',dark);
  $('.mode').textContent=root.lang==='en'?(dark?'Light mode':'Dark mode'):(dark?'浅色模式':'深色模式');
}
function language(lang){
  const en=lang==='en';
  root.lang=en?'en':'zh-CN';
  document.title=en?'Wei Wang | Fudan University':'王唯 | 复旦大学';
  all('[data-zh]').forEach(el=>{
    if(!el.dataset.en)el.dataset.en=el.textContent;
    el.textContent=en?el.dataset.en:el.dataset.zh;
  });
  all('.languages button').forEach(b=>b.setAttribute('aria-pressed',b.value===lang));
  theme(read('academicTheme')==='dark');
  active();
}
all('.languages button').forEach(b=>b.onclick=()=>language(b.value));
$('.mode').onclick=()=>{
  const dark=!root.classList.contains('dark');
  store('academicTheme',dark?'dark':'light');theme(dark)
};
// Each project stays open independently, including across a language change.
const film=$('#grasping video'), motionOff=matchMedia('(prefers-reduced-motion: reduce)');
function setProject(article,open){
  const button=article.querySelector('.expand'), body=article.querySelector('.project-body');
  button.setAttribute('aria-expanded',String(open));
  body.inert=!open;
  if(!open&&article.contains(film)) film.pause();
  if(!open&&location.hash==='#'+article.id)history.replaceState(null,'','#research');
  active();
}
for(const a of all('#research article')){
  const btn=a.querySelector('.expand');
  a.querySelector('.project-body').inert=true;
  btn.onclick=()=>{
    const open=btn.getAttribute('aria-expanded')==='false';setProject(a,open);
    if(open && a.getBoundingClientRect().top>innerHeight*.3) a.scrollIntoView({block:'start',behavior:motionOff.matches?'instant':'smooth'});
  };
  a.querySelector('.collapse').onclick=()=>{
    btn.focus({preventScroll:true});setProject(a,false);a.scrollIntoView({block:'start',behavior:'instant'});
  };
}
function followProject(){
  const a=all('#research article').find(el=>'#'+el.id===location.hash);
  if(a){setProject(a,true);requestAnimationFrame(()=>a.scrollIntoView({behavior:'instant'}))}
}
addEventListener('hashchange',followProject);followProject();
// Resolve initial panel heights before enabling user-triggered transitions.
requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.add('projects-ready')));
const picture=$('#picture');let photos=[],photoIndex=0;
function displayImage(delta){
  photoIndex=(photoIndex+delta+photos.length)%photos.length;
  const figure=photos[photoIndex],source=figure.querySelector('img'),view=picture.querySelector('img');
  view.src=source.src;view.alt=source.alt;
  $('#pic-caption').textContent=figure.querySelector('figcaption').textContent;
  for(const id of ['#pic-back','#pic-next'])$(id).disabled=photos.length<2;
}
for(const button of all('.enlarge'))button.onclick=()=>{
  photos=Array.from(button.closest('article').querySelectorAll('figure'));
  photoIndex=photos.indexOf(button.closest('figure'));displayImage(0);picture.showModal();
};
$('#pic-back').onclick=()=>displayImage(-1);$('#pic-next').onclick=()=>displayImage(1);
picture.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();displayImage(e.key==='ArrowLeft'?-1:1)}};
let startX;
picture.ontouchstart=e=>startX=e.touches.length===1?e.touches[0].clientX:null;
picture.ontouchend=e=>{if(startX===null)return;const dx=startX-e.changedTouches[0].clientX;if(Math.abs(dx)>50)displayImage(Math.sign(dx));startX=null};
const chapters=all('.chapters button');
for(const button of chapters)button.onclick=()=>{
  film.currentTime=Number(button.dataset.seek);
  film.play().catch(()=>film.focus());
};
film.ontimeupdate=()=>{
 const current=chapters.filter(b=>Number(b.dataset.seek)<=film.currentTime).pop();
 for(const b of chapters)b.classList.toggle('playing',b===current&&!film.ended);
};
// Three 32×32 samples from the DDPM repository (indices 1, 4 and 6).
// A fixed noise field lets the viewer compare the marginal q(x_t | x_0) at different times.
function setupNoise(){
 const clean=Uint8Array.from(atob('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AQEAAQABE3PweRwEAQABAAIBAQAAAQABAAACAQABAQEAAQAAAAQor6k0CwEBAQAAAgEAAAAAAQABAAEAAAAAAQAAAQAABjzRgBQBAgABAAEAAAECAQIAAQAAAQABAQEAAAEAAAAEK45NDAABAAAAAQEBAAEBAAEAAAAAAAAAAAAAAAEBAAABBQAAAQEBAAABAQABAQAAAAQBAAEBAAACAAEAAQACAQAAAwIBAAABAAEAAQIBAAABAgAAAAAAAAEAAQAAAAEBAgABAAEAAAAAAQEBAAABAgABAAMAAAABAQACAQAAAgEAAAAAAQAAAAACAQAAAQIBAQEBAgABAwQCAwEDAgICAQIDBAEAAgMDAAECBAMCAgMCBgACAgACAQECAgEBAwEBAQIBAgEDAQECAQECAgIBAgICAQECAQIBAgEBAQIBAQMCAwIBAgECAwMCAgECAQICAwEBAQIBAgICAgEBAQABAgACCAQDBgICAgIDAgIBAQEBAwEBAgICAgECAQIBAgMFETxvdFAwDQEBAgMCAgECAQIDAQIBAQEBAgICAgECBB5xvvD3uodOKhcMCQECAgICAgMCAgECAgEBAgIBAQEDNL7/+f/69tezgFkzCQIDAgIBAgIBAQIBAgEBAgIBAQIbgMr2//L17/n/+o4YAwICAgIAAwEBAQICAgICAgEAAAMMEDFUd4eRqcr540oOBAICAgECAQIDAgICAQICAgECAQMEBQoZHicycv/taBkDAQMBAAEBAwICAgICAgECAgIBAQQBAgMDBRRV9PhdDwIBAQABAAIBAgECAgICAQECAgEBAQEBAgACLJ743jsGAgEAAQACAgECAQICAgICAgIBAgICAQEAARFg3/vCJAQCAgADAgIBAgECAgICAgICAgACAgICAQEPTrD00oAfBAIBAQABAgECAQEBAgIBAQIBAQMECwUIHFKz78lXCgIAAQICAQIAAgMCAgICAgIBAQMJHydALC+F4fvcZQABAgIBAgEAAgEBAgICAQIDAQMIGVSz5uvQ1O374nolAAIAAQEBAQECAQACAgICAgEROnm33Pjx/Pb0/uybHQABAgMCAQECAQQBAQICAgIEGYnA4/f48ur1/f7/v0oLAAMBAQACAgICAwACAQEBAgk/1f3xyqWMfJ7s9vfhnk0YAAEDAQEBAQEBAAECAQEBF4Tt1ZJPNCsaW+r//vz2wlwGBAMEAQICAgIAAgIBAQU12/J/MAcDEDin+f/5/P3voQgDAwIBAgICAgABAgEADEf/1zwNBRlMrun/3ci+yseHCAECAwECAgIBAAMBAQAPTveZRiQjVq7u6J1OOCEVGwgCAAECAgICAgIBAAICAQ5Y/+Do2szd8uB8GwUDBQABAAMCAgICAQICAQECAgIBCjnZ5/Dy8PPioygDAgICAgIDAQECAgICAgECAQICAgEBDkuLweHTro4+BwICAgEBAgEBAQMCAQICAgMAAQIBAQIDAx1GZ1w+IwwBAQICAgEBAgEDAgMCAAIBAgIBAAIBAAMCAAMJCQQCAAICAgIBAQIDAgEBAgEBAQEAAAEBAgEBAgEBAgICAgICAQIBAQEDAQIBAgECAQECAQIDAQICAgICAgIAAgICAgEBAQABAgIBAQICAQICAwICAQMDAgMCBAIDAgEDAgICAgEBAgQBAAIDAgEBAwUCAgIA'),c=>c.charCodeAt(0));
 let seed=231;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)+.5)/4294967296;
 const eps=Float32Array.from(clean,()=>Math.sqrt(-2*Math.log(rand()))*Math.cos(2*Math.PI*rand()));
 const alpha=[1];for(let i=0;i<1000;i++)alpha.push(alpha[i]*(1-(.0001+.0199*i/999)));
 const range=$('#noise'),ctx=all('.digits canvas').map(c=>c.getContext('2d'));
 function render(){
   const t=Number(range.value),a=Math.sqrt(alpha[t]),b=Math.sqrt(1-alpha[t]);
   $('.noise output').value=t;
   ctx.forEach((context,k)=>{
    const pixels=context.createImageData(32,32);
    for(let i=0;i<1024;i++){
      const j=i+k*1024,level=(a*(clean[j]/127.5-1)+b*eps[j]+1)*127.5;
      pixels.data.fill(level,i*4,i*4+3);pixels.data[i*4+3]=255;
    }
    context.putImageData(pixels,0,0);
   });
 }
 range.oninput=render;render();
}
setupNoise();
for(const dialog of all('dialog')){
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
}
for(const link of all('article a')){link.target='_blank';link.rel='noopener'}
language('en');
addEventListener('scroll',active,{passive:true});
addEventListener('resize',active);
addEventListener('hashchange',active);

// Keep content visible without JS and when the visitor prefers reduced motion.
function setupReveals(){
  if(!('IntersectionObserver' in window))return;
  const targets=all('.portrait, .info > *, main h2, #about > p, #research article, .talk, #honors li, #running li, footer');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const reveal=el=>{
    el.classList.remove('pending');
    el.classList.add('arriving');
  };
  const observer=new IntersectionObserver(entries=>{
    let index=0;
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting||!target.classList.contains('pending'))continue;
      target.style.setProperty('--delay',Math.min(index++,5)*65+'ms');
      reveal(target);
    }
  },{rootMargin:'0px 0px -16px 0px'});
  // Re-arm only once the entire item is well outside the screen.
  const reset=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting||target.matches(':focus-within'))continue;
      target.classList.remove('arriving');
      target.classList.add('pending');
    }
  },{rootMargin:'90px 0px'});
  function configure(){
    observer.disconnect();reset.disconnect();
    for(const el of targets){
      el.classList.remove('pending','arriving');
      if(motion.matches)continue;
      el.classList.add('pending');
      observer.observe(el);reset.observe(el);
    }
  }
  configure();
  motion.addEventListener('change',configure);
}
setupReveals();

// Each preview loads only the selected slide.
const reader=$('#reader'),stage=$('#stage'),slide=$('#slide'),pageBox=$('#controls input');
const english=()=>root.lang==='en';
let talk, page=1, count=1;
function zoom(on){
  stage.classList.toggle('large',on);
  $('#zoom').setAttribute('aria-pressed',on);
  $('#zoom').textContent=english()?(on?'Fit':'Zoom'):(on?'还原':'放大');
  stage.scrollTo(0,0);
}
function showSlide(value){
  page=Math.min(count,Math.max(1,Math.round(Number(value)||1)));
  pageBox.value=page;
  $('#prev').disabled=page===1;
  $('#next').disabled=page===count;
  slide.alt=$('#talkname').textContent+(english()?' — Slide '+page:' · 第 '+page+' 页');
  const path='talks/'+talk.dataset.id+'/'+page+'.jpg';
  slide.src=window.offlineSlides?.[path]||path;
  stage.scrollTo(0,0);
}
for(const button of all('.preview'))button.onclick=()=>{
  talk=button.closest('.talk');
  count=Number(talk.dataset.count);
  pageBox.max=count;
  $('#total').textContent=count;
  $('#talkname').textContent=talk.querySelector('h3').textContent;
  $('#videoNote').hidden=talk.dataset.id!=='manibox';
  zoom(false);showSlide(1);reader.showModal();
};
$('#zoom').onclick=()=>zoom(!stage.classList.contains('large'));
$('#prev').onclick=()=>showSlide(page-1);
$('#next').onclick=()=>showSlide(page+1);
pageBox.onchange=()=>showSlide(pageBox.value);
reader.addEventListener('keydown',e=>{
  if(e.target===pageBox){if(e.key==='Enter')pageBox.blur();return}
  if(stage.classList.contains('large'))return;
  const keys={ArrowRight:page+1,ArrowLeft:page-1,Home:1,End:count};
  if(Object.hasOwn(keys,e.key)){e.preventDefault();showSlide(keys[e.key])}
});
let touch;
stage.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
stage.addEventListener('touchend',e=>{
  if(!touch||stage.classList.contains('large'))return;
  const x=touch.clientX-e.changedTouches[0].clientX,y=touch.clientY-e.changedTouches[0].clientY;
  if(Math.abs(x)>48&&Math.abs(x)>Math.abs(y)*1.4)showSlide(page+Math.sign(x));
  touch=null;
},{passive:true});
