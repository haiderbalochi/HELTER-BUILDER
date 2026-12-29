// A software z-buffer keeps the sculpture usable without WebGL.
function sculpture(size,shape,rx,ry,t=0){
const {sin,cos,PI,pow,max,min,abs}=Math, TAU=PI*2
const image=new Uint8ClampedArray(size*size*4),depth=new Float32Array(size*size)
const norm=([x,y,z])=>{let s=1/Math.hypot(x,y,z);return [x*s,y*s,z*s]}
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
const line=u=>{
let r=2.05+cos(3*u)*.88, x=r*cos(2*u),y=r*sin(2*u),z=sin(3*u)*1.18
if(shape===1){x=2.35*cos(u);y=1.96*sin(u);z=1.25*sin(3*u)}
if(shape===2){x=2.4*sin(u);y=1.73*sin(2*u);z=1.34*cos(u)}
let a=y*cos(rx)-z*sin(rx),b=y*sin(rx)+z*cos(rx),c=x*cos(ry)-b*sin(ry)
return [c*.91-a*.415,c*.415+a*.91,b*cos(ry)+x*sin(ry)]
}
function tri(a,b,c){
let X=b[0]-a[0],Y=b[1]-a[1],U=c[0]-a[0],V=c[1]-a[1],d=X*V-Y*U
if(abs(d)<.0001)return
let endX=min(size-1,max(a[0],b[0],c[0])),endY=min(size-1,max(a[1],b[1],c[1]))
let startX=max(0,Math.ceil(min(a[0],b[0],c[0])))
for(let y=max(0,Math.ceil(min(a[1],b[1],c[1])));y<=endY;y++){
for(let x=startX;x<=endX;x++){
let i=(V*(x-a[0])-U*(y-a[1]))/d,j=(X*(y-a[1])-Y*(x-a[0]))/d,k=1-i-j
if(i<-.00001||j<-.00001||k<-.00001)continue
let z=k*a[2]+i*b[2]+j*c[2],p=y*size+x
if(depth[p]>z)continue
depth[p]=z
for(let l=0;l<3;l++)image[p*4+l]=a[l+3]*k+b[l+3]*i+c[l+3]*j
image[p*4+3]=255
}}}
let last, segments=shape===0?156:108, detail=size>800?96:size<400?22:48
for(let h=0;h<=segments;h++){
let u=h*TAU/segments,p=line(u),q=line(u+.0001),w=norm(q.map((v,i)=>v-p[i])),e=norm(cross(w,[0,0,1])),f=cross(w,e)
let orange=h%39===12||h%39===13,rad=shape===0?.79:.93
let ring=[]
for(let j=0;j<=detail;j++){
let v=j/detail*TAU,cs=cos(v),sn=sin(v),x=e[0]*cs+f[0]*sn,y=e[1]*cs+f[1]*sn,z=f[2]*sn
let X=p[0]+x*rad,Y=p[1]+y*rad,Z=p[2]+z*rad
let scale=size/(shape===0?8.15:7.55)*(1+Z*.038)
let l=x*-.48-y*.81+z*.34
let a=abs(y+.22*x-.32*z+.13*sin(t)),b=abs(x-.3*y+.31*z)
let light=(.72+.12*Z)*(22+26*l+95*pow(max(l,0),4)+200*pow(max(0,1-a),9)+155*pow(max(0,1-b),15)+110*pow(1-abs(z),4))
let fire=pow(max(0,.78*x+.53*y+.28*z),5)*235+max(0,1-abs(h%39-12.5)/5)*52
let rgb=orange?[255,71+light*.22,8+light*.17]:[light+fire,light*.99+fire*.26,light+fire*.045]
ring.push([size*.48+scale*X,size*.49+scale*Y,Z+5,...rgb])
}
if(last){
let prev=last
for(let [d,s] of [[.17,1.46],[.68,.84],[.88,.2],[1,.47]]){
let next=ring.map((r,j)=>r.map((a,i)=>(a*d+last[j][i]*(1-d))*(i<3||orange?1:s)))
for(let j=1;j<=detail;j++){tri(prev[j-1],prev[j],next[j]);tri(prev[j-1],next[j-1],next[j])}
prev=next
}}
last=ring
}
return image
}
if(typeof window==='undefined')module.exports=sculpture
else {
let canvas=document.querySelector('#object'),ctx=canvas.getContext('2d'),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
let shape=0,x=.31,y=-.27,drag=null,stage=canvas.parentElement,visible=true
const dust=document.querySelector('#dust'),pen=dust.getContext('2d')
dust.width=900;dust.height=900
for(let i=0;i<630;i++){
pen.fillStyle=Math.random()<.6?'#ff682ebb':'#ffffff66'
let s=Math.random()**4*2+.3
pen.fillRect(Math.random()*900,Math.random()*900,s,s)
}
function draw(n){
canvas.style.backgroundImage="none";canvas.width=canvas.height=n
ctx.putImageData(new ImageData(sculpture(n,shape,x,y),n,n),0,0)
}
function finish(){drag=null;draw(Math.min(795,Math.ceil(canvas.clientWidth*1.5)))}
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,x,y];canvas.setPointerCapture(e.pointerId)}
let pending=false
canvas.onpointermove=e=>{
if(!drag)return
x=drag[2]+(e.clientY-drag[1])*.009;y=drag[3]+(e.clientX-drag[0])*.009
if(!pending){pending=true;requestAnimationFrame(()=>{if(drag)draw(285);pending=false})}
}
canvas.onpointerup=canvas.onpointercancel=finish
for(let [id,dir] of [['prev',-1],['next',1]])document.getElementById(id).onclick=()=>{
shape=(shape+dir+3)%3;x=.31;y=-.27;finish()
document.getElementById('count').textContent='0'+(shape+1)+' / 03'
if(motion)canvas.animate([{transform:'scale(.64) rotate(-24deg)',filter:'blur(12px)'},{transform:'scale(1)',filter:'blur(0)'}],{duration:600,easing:'ease-out'})
}
if(motion){
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(stage)
window.addEventListener('pointermove',e=>{if(visible&&!drag&&e.pointerType==='mouse')stage.style.translate=((e.clientX/innerWidth-.5)*26)+'px '+((e.clientY/innerHeight-.5)*20)+'px'})
}
}
