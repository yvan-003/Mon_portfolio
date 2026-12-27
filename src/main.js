// Design and interactions from Yann’s supplied portfolio, with a browser-compatible portrait texture upload.
import counts from './projects/decichurn.json'
{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)');
const english = document.documentElement.lang === 'en-CA'
const language = $('.language')
const alternate = language.getAttribute('href')
function syncLanguageLink() {
  language.href = alternate + location.hash
}
syncLanguageLink()
addEventListener('hashchange', syncLanguageLink)
const percent = n => n + (english ? '%' : ' %')
const money = n => english ? '$' + n.toLocaleString('en-CA') : n.toLocaleString('fr-CA') + ' $'

/* compétences : onglets, carte et forme du verre */
const INFO=english ? [
  ['Traffic lights and collisions in Montréal','Ten years of collisions in a Power BI dashboard','#p0'],
  ['DeciChurn, customer retention','Explore the model, threshold and budget in Streamlit','./projects.html#p1'],
  ['IDQL, CSV quality checks','Compare errors before and after a correction','#idql']
] : [['Accidents et feux de circulation à Montréal','Dix ans de collisions dans un tableau de bord Power BI','#p0'],['DeciChurn, les clients à retenir','Modèle, seuil et budget dans une application Streamlit','./projets.html#p1'],['IDQL, contrôle de fichiers CSV','Comparer les anomalies avant et après correction','#idql']];
const tabs=all('.tabs button'),thumb=$('.tabs i'),say=$('#say');let cur=0,auto=0,wake=()=>{};
function pick(i,me){cur=i;tabs.forEach((b,j)=>{b.setAttribute('aria-selected',i==j);b.tabIndex=i==j?0:-1});const b=tabs[i];thumb.style.width=b.offsetWidth+'px';thumb.style.transform=`translateX(${b.offsetLeft}px)`;
  say.setAttribute('aria-labelledby','t'+i);const[a,c,h]=INFO[i];if(say.children[0].textContent!==a){say.children[0].textContent=a;say.children[1].textContent=c;say.href=h;say.classList.remove('ch');void say.offsetWidth;say.classList.add('ch')}
  if(me)clearInterval(auto);wake()}
tabs.forEach((b,i)=>{b.onclick=()=>pick(i,1);b.onkeydown=e=>{const d=e.key=='ArrowRight'?1:e.key=='ArrowLeft'?2:0;if(d){const n=(i+d)%3;pick(n,1);tabs[n].focus()}}});
if (tabs.length) { pick(0);document.fonts.ready.then(()=>pick(cur));addEventListener('resize',()=>pick(cur)); }


/* jours et heures */
const days=english ? ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] : ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
const HM=[[38,23,36,147,224,165,203,237,274,148,86,64],[41,21,24,144,266,191,211,257,360,163,112,89],[33,28,28,145,216,194,213,281,332,205,129,71],[39,25,23,155,240,196,217,271,345,193,112,108],[38,32,36,139,207,188,232,319,274,217,149,121],[66,64,57,51,92,160,217,223,193,138,116,105],[67,66,69,29,73,124,169,196,191,122,98,73]],full=english ? ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'] : ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche']
const clockHour = h => (h%12 || 12) + (h%24 < 12 ? ' am' : ' pm')
const timeLabel = (y,x,n) => english
  ? `${full[y]}, ${clockHour(2*x)} to ${clockHour(2*x+2)} · ${n} collisions`
  : `${full[y]}, de ${2*x} h à ${2*x+2} h · ${n} accidents`
$('#hm').innerHTML=days.map((d,y)=>`<span>${d}</span>`+HM[y].map((n,x)=>`<s data-n="${timeLabel(y,x,n)}" style="--v:${Math.sqrt(n/360).toFixed(2)}"></s>`).join('')).join('')+'<span></span>'+[...Array(12)].map((_,x)=>`<u>${x%2?'':english?String(x*2).padStart(2,'0'):x*2+'h'}</u>`).join('');
{const c=$('#hc'),f=e=>{const n=e.target.dataset&&e.target.dataset.n;c.textContent=n||c.dataset.t};$('#hm').addEventListener('pointerover',f);$('#hm').addEventListener('pointerdown',f);$('#hm').addEventListener('pointerleave',()=>c.textContent=c.dataset.t);
const z=$('#zo');if(z.showModal){document.querySelectorAll('[data-z]').forEach(a=>a.onclick=e=>{e.preventDefault();const i=z.querySelector('img'),j=a.querySelector('img');z.classList.remove("zz");i.src=j.src;i.alt=j.alt;z.showModal()});z.onclick=e=>{if(e.target.tagName=="IMG"&&innerWidth<941)z.classList.toggle("zz");else z.close()}}}

// DeciChurn, échantillon de test Telco (split stratifié, graine 42).
// Ligne t = [faux positifs, vrais positifs] pour un seuil de t %.
const sl = $('#seuil'), plot = $('.plot')
let redraw = () => {}
const departures = counts[0][1]
const cost = t => 2 * counts[t][0] + 20 * (departures - counts[t][1])
let best = 5
for (let t = 6; t <= 95; t++) if (cost(t) < cost(best)) best = t

// Les écarts entre seuils donnent les effectifs par tranche de cinq points.
// La courbe supérieure cumule les deux groupes, la bleue montre les départs.
const bins = Array.from({length: 20}, (_, i) => {
  const [a, b] = counts[i * 5], [c, d] = counts[i * 5 + 5]
  return [a - c + b - d, b - d]
})
const peak = Math.max(...bins.map(pair => pair[0]))
function area(w, h, group, start) {
  let path = 'M' + start*w + ' ' + h
  for (let i = Math.floor(start * bins.length); i < bins.length; i++) {
    const x = Math.max(start, i/bins.length) * w
    const y = h * (1 - .84 * bins[i][group] / peak)
    path += 'L' + x + ' ' + y + 'H' + (i+1)*w/bins.length
  }
  return path + 'L' + w + ' ' + h + 'Z'
}
const parts = (w,h,s) => [
  [area(w,h,0,0),'#3a4159'], [area(w,h,1,0),'#3550c9'],
  [area(w,h,0,s),'#a3abc4'], [area(w,h,1,s),'#6f89ff']
]

if (plot && sl) {
const sim=()=>{const [fp,hit]=counts[sl.value],n=hit+fp,v=sl.value/100;sl.style.setProperty('--x',(sl.value-5)/.9+'%');plot.style.setProperty('--t',sl.value+'%');{const W=plot.clientWidth,x=v*W,m=W>500?170:136;plot.classList.toggle('nl',x<m);plot.classList.toggle('nr',W-x<m)};const amount = money(cost(sl.value))
sl.setAttribute('aria-valuetext', english
  ? `${percent(sl.value)}, ${n} customers to contact, ${departures-hit} departures missed, cost ${amount}`
  : `${percent(sl.value)}, ${n} clients à contacter, ${departures-hit} départs manqués, coût ${amount}`)
$('#sv').textContent=percent(sl.value)
$('#o1').textContent=n
$('#o2').textContent=hit
$('#o3').textContent=departures-hit
$('#o4').textContent=amount
$('#opt').textContent=sl.value==best
  ? (english ? 'Lowest observed cost' : 'C’est le seuil le moins coûteux')
  : (english ? 'Lowest cost at ' : 'Minimum observé à ') + percent(best)
$('#opt').disabled=sl.value==best
if(!plot.classList.contains('on'))$('#cu').innerHTML=parts(1000,300,v).map(([d,c])=>`<path d="${d}" fill="${c}"/>`).join('')+`<path d="M${v*1000} 0V300" stroke="#fff" stroke-width="3"/>`;redraw()};sl.oninput=sim;$('#opt').onclick=()=>{const a=+sl.value,t0=performance.now(),f=n=>{const u=calm.matches?1:Math.min(1,(n-t0)/700);sl.value=Math.round(a+(best-a)*(1-(1-u)**3));sim();if(u<1)requestAnimationFrame(f)};requestAnimationFrame(f)};sim();addEventListener('resize',sim);
let drag=0;const to=e=>{const b=plot.getBoundingClientRect();sl.value=Math.round((e.clientX-b.left)/b.width*100);sim()};plot.onpointerdown=e=>{drag=1;plot.setPointerCapture(e.pointerId);to(e)};plot.onpointermove=e=>{if(drag)to(e)};plot.onpointerup=plot.onpointercancel=()=>drag=0;
}
if ($('#cp')) $('#cp').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText('yvannseka@icloud.com');b.textContent=english?'Email copied':'Adresse copiée'}catch{getSelection().selectAllChildren($('.fin .k'));b.textContent=english?'Email selected':'Sélectionnée'}setTimeout(()=>b.textContent=english?'Copy email':'Copier l’adresse',2400)};
/* navigation : section courante, et barre mobile après l'accueil */
if ($('#competences')) {
const links=all('.bar a[href^="#"]')
const nav=()=>{
  document.body.classList.toggle('up',scrollY<innerHeight*.75)
  const current = links.filter(a=>$(a.hash).getBoundingClientRect().top < innerHeight*.45).at(-1)
  for (const a of links) {
    if (a===current) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  }
}
addEventListener('scroll',nav,{passive:true});{let y0=0;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-y0)>8){document.body.classList.toggle('dn',y>y0&&y+innerHeight<document.documentElement.scrollHeight-80);y0=y}},{passive:true})}nav();
}
const score = $('#score')
if (score) {
  const classify = () => {
    const risk = Number(score.value)
    score.style.setProperty('--x',risk+'%')
    $('#percent').value = percent(risk)
    $('#level').value = english
      ? (risk < 35 ? 'Low risk' : risk < 75 ? 'Moderate risk' : 'High risk · Manual review')
      : risk < 35 ? 'Risque faible' : risk < 75 ? 'Risque modéré' : 'Risque élevé · Vérification manuelle'
  }
  score.addEventListener('input', classify)
  classify()
}

/* verre liquide : une seule scène, dans la carte du portrait */
const mix=(a,b,t)=>a+(b-a)*t,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const F=[
 (w,h,t,j)=>{const z=w>420,v=[.10,.14,.12,.165,.20,.245,.28,.325][j]*(1+.04*Math.sin(t*1.2+j*.8)),b=w*(z?.6:.88)/8;return[w*(z?.355:.06)+b*(j+.5),h*.865-h*v/2,b*.41,h*v/2,b*.41]},
 (w,h,t,j)=>{if(j&&j<6){const a=j*1.2566+t*.2,q=w*.135;return[w*.66+Math.cos(a)*w*.04,h*.735+Math.sin(a)*w*.04,q,q,q]}const q=[[.13,.50,.06],[.865,.51,.095],[.90,.335,.045]][j?j-5:0],o=Math.sin(t*.8+j*2)*w*.016,l=q[2]*w;return[w*q[0]+o,h*q[1]-o,l,l,l]},
 (w,h,t,j)=>{const l=j>>1,z=w>420,o=Math.sin(t*.8+l*1.2)*w*.02,y=h*.0275;return[w*(z?.65:.5)+o,h*(.652+l*.069),w*(z?.31:.45),y,y]}],KK=[3,40,10],EE=[w=>w*(w>420?.6:.88)/8*.4,w=>w*.1,(w,h)=>h*.0268];
{const md=$('#md'),R=document.documentElement,mq=matchMedia('(prefers-color-scheme:dark)'),isD=()=>R.dataset.theme?R.dataset.theme=='dark':mq.matches,
  show=()=>{const n=isD();md.classList.toggle('n',n);md.setAttribute('aria-label',english ? (n?'Switch to light mode':'Switch to dark mode') : (n?'Passer en mode clair':'Passer en mode sombre'));md.title=md.getAttribute('aria-label');if(R.dataset.theme)document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content=n?'#0b0c10':'#ffffff')};
md.hidden=false;show();mq.addEventListener('change',show);new MutationObserver(show).observe(R,{attributeFilter:['data-theme']});
md.onclick=()=>{const t=isD()?'light':'dark',f=()=>{R.dataset.theme=t;show()};try{localStorage.setItem('mode',t)}catch { /* Storage or image decoding can be unavailable. */ }document.startViewTransition&&!calm.matches?document.startViewTransition(f):f()}}
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t=='dark':matchMedia('(prefers-color-scheme:dark)').matches};

/* une scène = un canevas, un fond dessiné en 2D et huit formes de verre fusionnées */
function scene(box,cv,o){
  const gl=cv.getContext('webgl',{antialias:false,alpha:false});if(!gl)return null;
  const sh=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));return q},P=gl.createProgram();
  gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,$('#fs').textContent.trim()));gl.linkProgram(P);gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const at=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
  const U={};for(const n of'V T Q K E M Z B C A0 A1 WC wd ph rw rp'.split(' '))U[n]=gl.getUniformLocation(P,n);gl.uniform1i(U.wd,0);gl.uniform1i(U.ph,1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const T=[gl.createTexture(),gl.createTexture()];
  const tex=(unit,source)=>{
    let canvas=source;
    if(source instanceof HTMLImageElement){
      canvas=document.createElement('canvas');
      canvas.width=source.naturalWidth;canvas.height=source.naturalHeight;
      canvas.getContext('2d').drawImage(source,0,0);
    }
    const {width,height}=canvas;
    const pixels=canvas.getContext('2d').getImageData(0,0,width,height).data;
    // The shader composites premultiplied colors. Typed pixels avoid browser-specific image uploads.
    for(let i=0;i<pixels.length;i+=4){const alpha=pixels[i+3]/255;pixels[i]*=alpha;pixels[i+1]*=alpha;pixels[i+2]*=alpha}
    gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,T[unit]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    for(const[key,value]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,key,value);
  };
  const wc=document.createElement('canvas'),x=wc.getContext('2d');if(o.photo)tex(1,o.photo);else tex(1,wc);
  let W,H,Q=Math.min(devicePixelRatio||1,1.75),time=0,prev=0,raf=0,seen=1,slow=16,dirty=1,k=0,e=0,px=-1e3,py=-1e3,hx=px,hy=py;const v=[...Array(8)].map(()=>[0,0,0,0,0]),bv=new Float32Array(32),c8=new Float32Array(8);
  const size=()=>{W=cv.clientWidth;H=cv.clientHeight;cv.width=W*Q;cv.height=H*Q;gl.viewport(0,0,cv.width,cv.height);dirty=1};
  size();v.forEach((q,j)=>{const g=o.at(W,H,0,j);if(o.drops){const r=W*(.05+.03*(j%3));q[0]=W*(.08+.12*j);q[1]=H*(.3+.14*((j*3)%4));q[2]=q[3]=q[4]=r}else g.forEach((n,i)=>q[i]=n)});k=o.k()*W/600;e=o.e(W,H);
  function frame(now){raf=0;const ms=prev?now-prev:16,dt=Math.min(.2,ms/1000);prev=now;if(!calm.matches)time+=dt;slow=mix(slow,ms,.05);if(slow>26&&Q>1&&time>2){Q=Math.max(1,Q-.25);slow=16;size()}
    if(dirty){dirty=0;o.draw(x,wc,W,H,Q);tex(0,wc)}
    hx=mix(hx,px,.12);hy=mix(hy,py,.12);let far=0;
    v.forEach((q,j)=>{const g=o.at(W,H,time,j),s=calm.matches?1:1-Math.exp(-dt*(o.fast||5.4-j*.32));for(let n=0;n<5;n++)q[n]=mix(q[n],g[n],s);far+=Math.abs(q[0]-g[0])/W;let X=q[0],Y=q[1];if(!o.fast){const dx=X-hx,dy=Y-hy,l=Math.hypot(dx,dy)+1,z=Math.exp(-l/110)*30;X+=dx/l*z;Y+=dy/l*z}bv.set([X,Y,q[2],q[3]],j*4);c8[j]=Math.min(q[4],q[2],q[3])});
    const s=calm.matches?1:1-Math.exp(-dt*4.5),n=dark(),c=o.colors(n),r=o.rects(W,H);k=mix(k,o.k()*W/600,s);e=mix(e,o.e(W,H),s);
    gl.uniform2f(U.V,W,H);gl.uniform1f(U.T,time);gl.uniform1f(U.Q,cv.width/W);gl.uniform1f(U.K,Math.max(1,k+(o.drops?Math.min(46,far*40)*W/600:0)));gl.uniform1f(U.E,e);gl.uniform1f(U.M,n||o.night?1:0);gl.uniform1f(U.Z,o.photo?1:0);gl.uniform4fv(U.B,bv);gl.uniform1fv(U.C,c8);
    gl.uniform3fv(U.A0,rgb(c[0]));gl.uniform3fv(U.A1,rgb(c[1]));c[2]?gl.uniform3fv(U.WC,rgb(c[2])):gl.uniform3f(U.WC,o.tile?-2:-1,0,0);gl.uniform4fv(U.rw,r[0]);gl.uniform4fv(U.rp,r[1]||[-9,-9,1,1]);
    gl.drawArrays(gl.TRIANGLES,0,3);if(seen&&!document.hidden&&!calm.matches)go()}
  const go=()=>{raf||=requestAnimationFrame(frame)},wakeUp=()=>{dirty=!o.photo||dirty;go()};
  box.addEventListener('pointermove',q=>{if(!q.movementX&&!q.movementY)return;const r=box.getBoundingClientRect();px=q.clientX-r.left;py=q.clientY-r.top;if(hx<0){hx=px;hy=py}},{passive:true});box.addEventListener('pointerleave',()=>{px=hx=py=hy=-1e3});
  const io=new IntersectionObserver(([q])=>{seen=q.isIntersecting;prev=0;if(seen)go()});io.observe(box);const ro=new ResizeObserver(()=>{if(cv.clientWidth!==W||cv.clientHeight!==H){size();go()}});ro.observe(box);
  document.addEventListener('visibilitychange',()=>{prev=0;go()});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',wakeUp);const mo=new MutationObserver(wakeUp);mo.observe(document.documentElement,{attributeFilter:['data-theme']});
  cv.addEventListener('webglcontextlost',()=>box.classList.remove('on'));frame(performance.now());box.classList.add('on');return wakeUp}
const safe=(...a)=>{try{return scene(...a)||(()=>{})}catch(e){console.warn(e);a[0].classList.remove('on');return()=>{}}};
const near=(el,f)=>{if(!el)return;const io=new IntersectionObserver(([q])=>{if(q.isIntersecting){io.disconnect();f()}},{rootMargin:'500px'});io.observe(el)};
const night=n=>n?'#171b28':'#12141b';

/* 1. accueil : le nom, le portrait, le verre */
const pic=$('.pic'),photo=$('.paul');
if (pic) Promise.all([document.fonts.load('800 80px Manrope','Paul'),photo.decode()]).then(()=>{wake=safe(pic,pic.querySelector('canvas'),{photo,drops:1,k:()=>KK[cur],e:(w,h)=>EE[cur](w,h*(w>420?1:.88)),at:(w,h,t,j)=>F[cur](w,h*(w>420?1:.88),t,j),
  colors:n=>n?['#10131f','#2a3d98','#e9edff']:['#f4f6fc','#c6d2f5','#2a48e0'],
  rects:(w,h)=>{const a=w*.9,y=h*(w>420?.29:.245),ih=Math.max(w*1.03,(h-y)/.865),iw=ih*photo.naturalWidth/photo.naturalHeight;return[[w*.05,h*.045,a,a*1060/1200],[w*.585-iw/2,y,iw,ih]]},
  draw(x,c){if(c.width==1200)return;c.width=1200;c.height=1060;const line=(s,top)=>{x.font='800 400px Manrope';x.fillStyle='#fff';const m=x.measureText(s),l=m.actualBoundingBoxLeft,k=1190/(m.actualBoundingBoxRight+l);x.save();x.translate(5,top+m.actualBoundingBoxAscent*k);x.scale(k,k);x.fillText(s,l,0);x.restore();return top+(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)*k};line('Yvan',line('Paul',4)+44)}})}).catch(()=>{});

/* 2. DeciChurn : le verre est le seuil */
near(plot,()=>{redraw=safe(plot,plot.querySelector('canvas'),{night:1,fast:16,k:()=>1,e:w=>w>500?34:27,colors:n=>[night(n),night(n)],rects:(w,h)=>[[0,0,w,h]],
  at:(w,h,t,j)=>{const r=w>500?38:30;return j?[-900,-900,1,1,1]:[w*sl.value/100,h/2-2,r,h/2-14,r]},
  draw(x,c,w,h,q){c.width=w*q;c.height=h*q;x.scale(q,q);for(const[d,f]of parts(w,h,sl.value/100)){x.fillStyle=f;x.fill(new Path2D(d))}}})});

/* 3. compétences : barres, gouttes et couches, une tuile par outil */
all('.form').forEach((el,i)=>near(el,()=>document.fonts.load('800 80px Manrope','SQL').then(()=>{const word=el.firstElementChild.textContent,col=()=>[['#2a48e0','#fff'],[dark()?'#232a42':'#12141b','#fff'],['#8ba1ff','#12141b']][i];safe(el,el.querySelector('canvas'),{night:i<2,k:()=>[2,24,2][i],e:(w,h)=>h*[.062,.12,.072][i],colors:()=>[col()[0],col()[0]],rects:(w,h)=>[[0,0,w,h]],
  at:(w,h,t,j)=>{const s=Math.sin(t*.9+j*1.1);if(!i){j=Math.max(j,3);const v=h*[0,0,0,.26,.38,.52,.65,.78][j]*(1+.05*s),b=Math.min(w*.034,h*.062);return[w*.965-b*2.5*(7.5-j),h*.90-v/2,b,v/2,b]}
    if(i==1){const q=[[.72,.27,.17],[.78,.25,.16],[.67,.29,.15],[.46,.22,.10],[.93,.40,.085],[.33,.34,.05],[.94,.14,.05],[.17,.20,.07]][j],R=h*q[2];return[w*q[0]+s*h*.035,h*q[1]-s*h*.03,R,R,R]}
    const l=j>>1;return[w*([.62,.65,.76,.76][l]+.02*Math.sin(t*.8+l*1.2)),h*(.17+l*.19),w*[.31,.28,.18,.18][l],h*.075,h*.075]},
  draw(x,c,w,h,q){c.width=w*q;c.height=h*q;x.scale(q,q);const k=col();x.fillStyle=k[0];x.fillRect(0,0,w,h);const f=Math.min(h*.5,w*.25);x.font=`800 ${f}px Manrope`;x.letterSpacing=f*-.05+'px';x.fillStyle=k[1];x.fillText(word,22,h-f*.26-6)}})})));

/* 4. parcours : la goutte descend avec le défilement */
const trip=$('#trip');near(trip,()=>document.fonts.load('300 80px Manrope','2020').then(()=>{const go=()=>{const b=trip.getBoundingClientRect();return Math.min(1,Math.max(0,(innerHeight*.72-b.top)/(b.height*.95)))};safe(trip,trip.querySelector('canvas'),{k:()=>7,e:(w,h)=>h*.07,colors:n=>n?['#0b0c10','#0b0c10']:['#ffffff','#ffffff'],rects:(w,h)=>[[0,0,w,h]],
  at:(w,h,t,j)=>{const p=calm.matches?.5:go(),X=w*(w<600?.70:.585+.05*Math.sin(p*5.2-.6)),Y=h*(.21+.58*p),R=h*(w<600?.095:.15);if(j<5){const a=j*1.2566+t*.3;return[X+Math.cos(a)*R*.24,Y+Math.sin(a)*R*.24,R*.86,R*.86,R*.86]}const q=[[1.55,-.62,.30],[-1.42,-.70,.17],[1.42,.80,.14]][j-5],o=Math.sin(t*.8+j*2)*R*.12;return[X+q[0]*R+o,Y+q[1]*R-o,q[2]*R,q[2]*R,q[2]*R]},
  draw(x,c,w,h,q){c.width=w*q;c.height=h*q;x.scale(q,q);const st=getComputedStyle(trip),f=parseFloat(st.fontSize),l=f*1.02,n=dark();x.letterSpacing=f*-.05+'px';[['Abidjan','2020'],['Chicoutimi','2023'],['Québec','2026']].forEach(([a,y],i)=>{const b=24+l*i+l*.5+f*.352;x.letterSpacing=f*-.05+'px';x.font=`800 ${f}px Manrope`;x.textAlign='left';x.fillStyle=['#2a48e0','#12141b','#2a48e0'][i];if(n)x.fillStyle=['#8ba1ff','#f5f6f9','#8ba1ff'][i];x.fillText(a,20,b);x.font=`300 ${f*.42}px Manrope`;x.letterSpacing=f*-.008+'px';x.textAlign='right';x.fillStyle=n?'#8f95a5':'#7d8291';x.fillText(y,w-20,b)})}})}));

/* 5. contact : une arobase derrière des gouttes */
const fin=$('.fin .in');near(fin,()=>document.fonts.load('800 80px Manrope','@').then(()=>safe(fin,fin.querySelector('canvas'),{night:1,k:()=>innerWidth>940?26:60,e:()=>innerWidth>940?44:30,colors:n=>[night(n),night(n)],rects:(w,h)=>[[0,0,w,h]],
  at:(w,h,t,j)=>{const z=innerWidth>940,R=z?Math.min(w*.155,h*.36):Math.min(w*.36,136),X=z?w*.835:w*.5,Y=z?h*.5:h-170;if(j<4){const a=j*1.571+t*.25,q=R*.36;return[X-R*.42+Math.cos(a)*R*.14,Y+R*.34+Math.sin(a)*R*.14,q,q,q]}const p=[[.78,-.62,.27],[1.02,.30,.15],[-.98,.86,.12],[.42,.92,.19]][j-4],o=Math.sin(t*.7+j*2)*R*.06;return[X+p[0]*R+o,Y+p[1]*R-o,p[2]*R,p[2]*R,p[2]*R]},
  draw(x,c,w,h,q){c.width=w*q;c.height=h*q;x.scale(q,q);const z=innerWidth>940,R=z?Math.min(w*.155,h*.36):Math.min(w*.36,136),X=z?w*.835:w*.5,Y=z?h*.5:h-170,g=x.createRadialGradient(X,Y,0,X,Y,R*2);g.addColorStop(0,'rgba(58,86,255,.42)');g.addColorStop(1,'rgba(58,86,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);x.font=`800 ${R*2.2}px Manrope`;const m=x.measureText('@');x.fillStyle='#5b78ff';x.fillText('@',X-m.width/2,Y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)}})));
}
