const one = <T extends HTMLElement=HTMLElement>(selector:string) => document.querySelector<T>(selector)!;
const all = (selector:string) => Array.from(document.querySelectorAll<HTMLElement>(selector));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const opening = one('.opening');
if (!reduced.matches && !location.hash && !scrollY) {
  opening.classList.add('run');
  const start = performance.now();
  const count = (now:number) => {
    const fraction = Math.min(1,Math.max(0,(now-start)/760));
    one('.opening output').textContent = String(Math.round(100*(1-(1-fraction)**3))).padStart(3,'0');
    if(fraction<1)requestAnimationFrame(count);
  };
  requestAnimationFrame(count);
}
const observer = new IntersectionObserver(entries=>{
  let index=0;
  for(const {target,isIntersecting} of entries) {
    if(!isIntersecting)continue;
    (target as HTMLElement).style.setProperty('--delay',Math.min(3,index++)*85+'ms');
    target.classList.replace('awaiting','revealed');
    observer.unobserve(target);
  }
},{rootMargin:'0px 0px -5% 0px'});
all('.section-head,.featured,.catalog,.card,.tool-grid details,.bio details,.lanyard,.mp-demo,.roles a,.contact-list li,.ticker').forEach(el=>{
  el.classList.add('awaiting');
  observer.observe(el);
});
all('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  all('.card:not([hidden])').forEach(card=>{
    card.classList.remove('revealed');
    card.classList.add('awaiting');
    observer.unobserve(card);
    observer.observe(card);
  });
}));

const portrait=one('.poster');
const wrap=one('.portrait-frame');
function flip(button:HTMLElement){
  button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
}
wrap.onpointermove=e=>{
  if(reduced.matches||e.pointerType==='touch')return;
  const r=wrap.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
  portrait.style.setProperty('--rx',(0.5-y)*14+'deg');
  portrait.style.setProperty('--ry',(x-0.5)*18+'deg');
};
wrap.onpointerleave=()=>portrait.removeAttribute('style');
const badge=one('.badge-card');
badge.onclick=()=>flip(badge);
one('.lanyard').onpointermove=e=>{
  if(reduced.matches)return;
  const r=one('.lanyard').getBoundingClientRect();
  badge.style.setProperty('--swing',(0.5-(e.clientX-r.left)/r.width)*31+'deg');
};
one('.lanyard').onpointerleave=()=>badge.style.removeProperty('--swing');

const gallery=one('#galeri');
const nav=all('.site-header a[href^="#"]');
const anchors=nav.map(a=>one(a.getAttribute('href')!));
function scrollEffects(){
  document.body.classList.toggle('scrolled',scrollY>innerHeight*.6);
  document.body.style.setProperty('--progress',String(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
  const r=gallery.getBoundingClientRect();
  if(!reduced.matches && r.top<innerHeight && r.bottom>0)
    gallery.style.setProperty('--travel',Math.min(100,Math.max(0,-r.top/Math.max(1,r.height-innerHeight)*100))+'%');
  let current=-1,top=-Infinity;
  anchors.forEach((el,i)=>{
    const y=el.getBoundingClientRect().top;
    if(y<innerHeight*.36&&y>top){current=i;top=y}
  });
  nav.forEach((a,i)=>a.classList.toggle('active',i===current));
}
window.addEventListener('scroll',scrollEffects,{passive:true});
window.addEventListener('resize',scrollEffects);
scrollEffects();

all('[data-case]').forEach(button=>{
  button.onclick=()=>one<HTMLDialogElement>('#case-'+button.dataset.case).showModal();
});
all('dialog').forEach(el=>el.addEventListener('click',event=>{
  if(event.target!==el)return;
  const r=el.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)
    (el as HTMLDialogElement).close();
}));
const viewer=one<HTMLDialogElement>('#viewer');
const shots=all('[data-shot-name]');
let selected=0;
function showShot(index:number){
  selected=(index+shots.length)%shots.length;
  const shot=shots[selected];
  const img=one<HTMLImageElement>('#viewer img');
  img.src=shot.querySelector('img')!.src;
  img.alt=shot.dataset.shotName!;
  const link=one<HTMLAnchorElement>('#viewer a');
  link.href=shot.dataset.link!;
  link.textContent=img.alt+' ↗';
  if(!viewer.open)viewer.showModal();
}
shots.forEach((shot,i)=>shot.onclick=()=>showShot(i));
one('[data-browse]').onclick=()=>showShot(0);
all('[data-step]').forEach(b=>b.onclick=()=>showShot(selected+Number(b.dataset.step)));
document.addEventListener('keydown',e=>{
  if(document.querySelector('.case[open]'))return;
  if(viewer.open){
    if(e.key==='ArrowLeft')showShot(selected-1);
    if(e.key==='ArrowRight')showShot(selected+1);
  }
});

export {};
