// Local intent classifier. Character n-grams make spelling variants less brittle.
const advisor=(()=>{
 const training={
  payment:['online payments credit card debit card checkout stripe gateway','online payment accept karni hai jazzcash easypaisa cash on delivery COD','admin dashboard customer login order history coupons sales analytics'],
  ordering:['whatsapp ordering food order cart add to basket delivery restaurant','table booking reservations customize food discounts deals','khana order lena hai orders chahiye whatsapp se order karna hai'],
  menu:['digital food menu restaurant gallery prices maps website basic','menu dikhana hai restaurant ki website banwani hai contact number location'],
  terms:['advance deposit balance how to pay installments payment terms hosting domain fees extra','advance kitna dena hai baki payment kab domain hosting shamil hai'],
  support:['existing ticket check progress status problem bug fix technical help','ticket kahan milega issue hai help chahiye project ka status'],
  custom:['portfolio game development iOS iphone AI automation desktop software POS seo redesign ecommerce store','kapron ki shop business store website banani hai software chahiye'],
  hello:['hello hi hey salam aoa assalamualaikum how are you']
 }
 function features(q){
  const bag=new Map()
  for(const word of q.toLowerCase().match(/[a-z0-9]+/g)||[]){
   if('a the to is for my do how i need want hai ki ke ka mujhe chahiye and'.split(' ').includes(word))continue
   bag.set(word,3)
   const w='^'+word+'$'
   for(let i=0;i<w.length-2;i++)bag.set('#'+w.slice(i,i+3),1)
  }
  return [bag,Math.hypot(...bag.values())||1]
 }
 const examples=Object.entries(training).flatMap(([intent,phrases])=>phrases.map(s=>[intent,...features(s)]))
 function classify(q){
  const [v,len]=features(q)
  let result='',best=.133
  for(const [label,bag,n] of examples){
   let score=0
   v.forEach((w,k)=>score+=w*(bag.get(k)||0))
   score/=len*n
   if(score>best){result=label;best=score}
  }
  return result
 }
 return q=>{
  const intent=classify(q),app=/android|\bapp\b|mobile app/i.test(q)
  const web=/website|\bweb\b/i.test(q)
  const match=q.replaceAll(',','').match(/\b\d{1,7}(?:\s*(?:k|ha+za+r|thousand|la+kh))?\b/i)?.[0]
  const budget=match?parseInt(match)*(/lakh|laakh/i.test(match)?100000:/[a-z]/i.test(match)?1000:1):0
  if(intent==='terms'&&!/gateway/i.test(q))return '50% advance, then 50% on completion. Domain, hosting, publishing and third-party charges are separate. Gateway approval depends on the provider.'
  if(intent==='support'&&!budget)return 'Open My tickets to see progress, reply or attach a screenshot. For a new issue, choose Chat with Haider.'
  if(intent==='custom'&&(!web||/shop|store|portfolio|ecommerce|software|redesign|business|game/i.test(q))&&!/restaurant|food|menu/i.test(q)||/iphone|\bios\b/i.test(q))return 'This needs a custom quote. Share your features, deadline and budget using Request a quote. The listed packages cover restaurants.'
  if(intent==='hello'&&!budget&&!web&&!app)return 'Salam! Tell me your budget and whether you need a website, an Android app or both.'
  let advanced=/gateway|online payment|dashboard|coupon|premium|login|advanced|checkout|tracking|push notification/i.test(q)||intent==='payment'
  let order=/cart|standard|order|reservation|booking/i.test(q)||intent==='ordering'
  let i=/both|complete|combo|dono/i.test(q)||web&&app?5:app?(advanced?4:3):advanced?2:order?1:0
  if(!i&&!web&&!budget&&!/basic|restaurant|menu|food/i.test(q))return 'Do you need a restaurant website, Android app or a custom build? Mention your budget in PKR for a recommendation.'
  if(budget&&!advanced&&!order&&!/basic/i.test(q)&&i!==5)i=app?(budget>=plans[4][1]?4:3):budget>=plans[2][1]?2:budget>=plans[1][1]?1:0
  const [name,p,d,s,details]=plans[i]
  return name+' · '+money(p)+' · '+d+' days delivery · '+s+' days support. '+details.replaceAll('|',', ')+'. Advance: '+money(p/2)+'.'+(budget&&budget<p?' This exceeds your budget. Ask for a custom scope.':'')
 }
})()
