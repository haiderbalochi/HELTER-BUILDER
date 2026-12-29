const $=s=>document.querySelector(s),dialog=$('dialog'),panel=$('#panel'),error=$('#error')
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const money=n=>'Rs. '+Number(n).toLocaleString('en-US')
let cleanup=()=>{},version=0
function show(html){
 cleanup();cleanup=()=>{};version++;error.textContent='';panel.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
dialog.onclose=()=>{cleanup();version++}
$('#close').onclick=()=>dialog.close()
function clock(){$('time').textContent=new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit'})}
clock();setInterval(clock,15000)
const menu=$('#menu')
menu.onclick=()=>menu.setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{menu.setAttribute('aria-expanded','false');$('nav').classList.remove('open')}
let audio
document.addEventListener('click',e=>{
 if(e.target.closest('#audio')){
 if(!audio)audio=new AudioContext()
 $('#audio').ariaPressed=String($('#audio').ariaPressed!=='true')
 }
 if(audio&&$('#audio').ariaPressed==='true'&&e.target.closest('button,a')){
 const osc=audio.createOscillator(),g=audio.createGain()
 osc.frequency.value=540;g.gain.value=.04;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.08)
 osc.connect(g).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.09)
 }
})
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
const frames=$('.frames')
function rotateReel(dir){
 const items=[...frames.children]
 if(dir===1)frames.append(items[0])
 else frames.prepend(items.at(-1))
 if(!reduceMotion.matches)frames.animate([{opacity:.5,transform:'translateX('+dir*22+'px)',filter:'blur(4px)'},{opacity:1,transform:'none',filter:'none'}],{duration:410,easing:'ease-out'})
}
$('#reelPrev').onclick=()=>rotateReel(-1)
$('#reelNext').onclick=()=>rotateReel(1)
let startX
frames.addEventListener('touchstart',e=>startX=e.touches[0].clientX,{passive:true})
frames.addEventListener('touchend',e=>{
 const distance=startX-e.changedTouches[0].clientX
 if(Math.abs(distance)>44)rotateReel(Math.sign(distance))
},{passive:true})
if(!reduceMotion.matches && matchMedia('(pointer:fine)').matches){
 document.querySelectorAll('.scene').forEach(scene=>{
  const img=scene.querySelector('img')
  scene.onpointermove=e=>{
   const rect=scene.getBoundingClientRect()
   const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height
   scene.style.setProperty('--mx',x*100+'%')
   scene.style.setProperty('--my',y*100+'%')
   img.style.transform='perspective(1000px) rotateX('+(0.5-y)*11+'deg) rotateY('+(x-0.5)*14+'deg) scale(1.055)'
  }
  scene.onpointerleave=()=>img.style.transform=''
 })
}
const row=(name,i,attr)=>`<button class="row" data-${attr}="${i}"><small>${String(i+1).padStart(2,'0')}</small><strong>${name}</strong>↗</button>`
$('#archive').innerHTML=projects.slice(5).map(([name],i)=>row(name,i+5,'project')).join('')
$('#more').onclick=()=>{let a=$('#archive');a.hidden=!a.hidden;$('#more').textContent=a.hidden?'View all projects ＋':'Show fewer −'}
const processSteps=['Define the audience, core features, budget and launch date.','Map the pages and test a clickable prototype.','Build the interface, database and integrations.','Check real devices, accessibility, checkout and speed.','Publish, hand over access and start technical support.']
$('#steps').innerHTML=['01 Brief','02 Design','03 Build','04 Test','05 Launch'].map(n=>'<button>'+n+'</button>').join('')
Array.from($('#steps').children).forEach((b,i)=>b.onclick=()=>{for(let el of b.parentNode.children)el.classList.toggle('active',el===b);$('#phase').textContent=processSteps[i]})
$('#steps button').click()
function pricing(i){
 Array.from($('#tabs').children).forEach((b,j)=>b.classList.toggle('hot',j===i))
 $('#plans').innerHTML=plans.map(([n,p,d,s,list],j)=> (j<3?0:j<5?1:2)===i?`<article><small>${n}</small><h3>${money(p)}</h3><p>${d} days delivery<br>${s} days support</p><details><summary>What's included</summary><ul>${list.split('|').map(x=>'<li>'+x+'</li>').join('')}</ul></details><button class="pill hot" data-plan="${j}">Choose package ↗</button></article>`:'').join('')
}
Array.from($('#tabs').children).forEach((b,i)=>b.onclick=()=>pricing(i));pricing(0)
document.addEventListener('click',e=>{
 let btn=e.target.closest('button');if(!btn)return
 let {project,skill,start,portal,plan}=btn.dataset
 if(project!=null){
 let [n,c,desc,img,url,joint]=projects[project]
 show(`<small>${c}</small><h3>${n}</h3>${img?'<img src="assets/'+img+'" alt="'+n+'">':''}<p>${desc}</p>${joint||project>=5?'<p>Built with <a href="https://ahmadraza.cv/work">Ahmad Raza ↗</a></p>':''}<div class="actions">${url?'<a class="pill" href="'+url+'" target="_blank" rel="noopener">Live site ↗</a>':''}<button class="pill hot" id="similar">Build something similar</button></div>`)
 $('#similar').onclick=()=>brief('A project similar to '+n)
 }
 if(skill!=null){let n=Object.keys(services)[skill];show('<h3>'+n+'</h3><p>'+services[n]+'</p><button id="quote" class="pill hot">Get a quote ↗</button>');$('#quote').onclick=()=>brief(n)}
 if(start!=null||plan!=null)brief('',plan)
 if(portal!=null)inbox()
})
if(!reduceMotion.matches){
const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(isIntersecting){target.animate([{opacity:0,transform:'translateY(42px)',filter:'blur(6px)'},{opacity:1,transform:'none',filter:'none'}],{duration:680,easing:'ease-out'});reveal.unobserve(target)}
}))
document.querySelectorAll('.block h2,.project,.process,.profile').forEach(el=>reveal.observe(el))
}
