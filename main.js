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
  const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  const id=atBottom?(location.hash==='#talks'&&$('#talks').getBoundingClientRect().top>=55?'talks':'honors'):all('main section').filter(s=>s.getBoundingClientRect().top<=110).pop()?.id||'home';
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
$('#photo').onclick=()=>$('#picture').showModal();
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
  const targets=all('.portrait, .info > *, main h2, #about > p, #research article, .talk, #honors li, footer');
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
