const filters = document.querySelector<HTMLElement>('.filters')!;
const buttons = filters.querySelectorAll<HTMLButtonElement>('button');
const cards = document.querySelectorAll<HTMLElement>('[data-category]');
filters.hidden = false;
buttons.forEach(button => button.onclick = () => {
  buttons.forEach(b => b.setAttribute('aria-pressed', String(button === b)));
  const value = button.dataset.filter;
  cards.forEach(card => card.hidden = value !== 'all' && value !== card.dataset.category);
});

const canvas = document.querySelector<HTMLCanvasElement>('.hero canvas')!;
const ctx = canvas.getContext('2d')!;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false;
let timer: number | undefined;
let tick = 0;
const glyphs = '01<>+/*{}:;#._';
function draw() {
  const {clientWidth:w, clientHeight:h} = canvas;
  const ratio = Math.min(devicePixelRatio, 2);
  if(canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)){
    canvas.width = Math.round(w*ratio);
    canvas.height = Math.round(h*ratio);
  }
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle = getComputedStyle(canvas).color;
  ctx.font = '11px monospace';
  for(let x=4;x<w;x+=15){
    for(let y=10;y<h;y+=18){
      const noise = Math.abs(Math.sin(x*215+y*17)*3841)%1;
      if(noise<.32) continue;
      const wave = Math.pow(Math.max(0,Math.cos(y/90-tick*.06+x*12)),8);
      const fade = Math.min(1,Math.hypot((x/w-.35)*2.3,(y/h-.52)*1.6));
      ctx.globalAlpha = (.04+noise*.09+wave*.19)*fade;
      ctx.fillText(glyphs[Math.floor(noise*100+tick*noise*.12)%glyphs.length],x,y);
    }
  }
}
function animate(){
  clearInterval(timer);
  draw();
  if(visible && !document.hidden && !motion.matches) timer=window.setInterval(()=>{tick++;draw()},125);
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;animate()}).observe(canvas);
new ResizeObserver(draw).observe(canvas);
new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
motion.addEventListener('change',animate);
document.addEventListener('visibilitychange',animate);
