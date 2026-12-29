const base='https://yiaqpetbabmlgizkmflq.supabase.co',key='sb_publishable_BhIb5M_iCggajwi5ygwj-g_G4OpbbE0'
const wa='https://wa.me/923257944372',statuses=['Pending','Under review','In development','Testing','Delivered','Completed','Closed']
let session=JSON.parse(sessionStorage.getItem('hb-session')||'null'),admin=false
const rest='/rest/v1/hb_',auth='/auth/v1/'
function save(s){session=s;admin=false;if(s)sessionStorage.setItem('hb-session',JSON.stringify(s));else sessionStorage.removeItem('hb-session')}
async function request(path,method='GET',data,publicOnly=false){
 const token=publicOnly?null:session?.access_token
 const file=data instanceof File
 const headers={apikey:key,'Content-Type':file?data.type:'application/json'}
 if(token)headers.Authorization='Bearer '+token
 if(method==='POST'&&path.startsWith(rest))headers.Prefer='return=representation'
 const r=await fetch(base+path,{method,headers,body:file?data:JSON.stringify(data),signal:AbortSignal.timeout(15000)})
 if(!r.ok){
 const msg=await r.json().catch(()=>({}))
 if(r.status===401&&token===session?.access_token&&path.startsWith(rest)){save(null);throw Error('Session expired. Sign in again.')}
 throw Error(msg.msg||msg.error_description||msg.message||'Service unavailable. Please try WhatsApp.')
 }
 if(path.startsWith('/storage/v1/object/authenticated/'))return r.blob()
 return r.status===204?null:r.json()
}
async function run(action,b){
 const current=version
 if(b)b.disabled=true
 error.textContent=''
 try{await action()}catch(e){if(current===version)error.textContent=e.message+' • WhatsApp is available at +92 325 7944372.'}
 finally{if(b)b.disabled=false}
}
function form(fn){
 $('#panel form').onsubmit=e=>{e.preventDefault();const f=e.currentTarget;run(()=>fn(new FormData(f)),e.submitter)}
}
const whatsapp='<a class="pill" target="_blank" rel="noopener" href="'+wa+'">WhatsApp ↗</a>'
function login(then){
 show(`<small>Client & studio access</small><h3>Sign in</h3><form><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Password<input name="password" type="password" minlength="8" required autocomplete="current-password"></label><button class="pill hot">Sign in</button></form><div class="actions"><button id="join" class="pill">Create account</button>${whatsapp}</div><p id="hint">Use your own email to keep project conversations private.</p>`)
 let join=false
 $('#join').onclick=()=>{
 join=!join;$('#panel h3').textContent=$('#panel form button').textContent=join?'Create account':'Sign in'
 $('#join').textContent=join?'Back to sign in':'Create account'
 $('#panel input[type=password]').autocomplete=join?'new-password':'current-password'
 }
 form(async f=>{
 const v=version
 const data=await request(auth+(join?'signup':'token?grant_type=password'),'POST',Object.fromEntries(f),true)
 if(v!==version)return
 if(!data.access_token){if(join)$('#join').click();$('#hint').textContent='Check your email to confirm your account, then sign in here.';return}
 save(data);then()
 })
}
function brief(text='',plan){
 show(`<small>Free consultation</small><h3>Start a project</h3><form>
 <label>Project type<select name="plan"><option value="">Custom project / support</option>${plans.map(([n,p],i)=>`<option value="${i}" ${String(plan)===String(i)?'selected':''}>${n} · ${money(p)}</option>`).join('')}</select></label>
 <div id="estimate"></div><label>What do you need?<textarea name="description" required maxlength="3800" placeholder="Features, reference links or an issue…">${esc(text)}</textarea></label>
 <label>Budget & timeline (optional)<input name="budget" maxlength="160" placeholder="e.g. Rs. 20,000 · next month"></label>
 <button class="pill hot">Create private ticket ↗</button><a id="sendwa" class="pill" target="_blank" rel="noopener">Continue on WhatsApp ↗</a></form><p>50% advance. Remaining balance on completion. Hosting, publishing and third-party fees excluded. Final quote subject to scope and provider approval.</p>`)
 const f=$('#panel form')
 function summary(){
 const i=f.elements.plan.value,p=plans[i],subject=p?p[0]:'Custom project / support'
 let amount=p?money(p[1])+' · '+money(p[1]/2)+' advance · '+p[2]+' days delivery · '+p[3]+' days support':''
 $('#estimate').textContent=amount
 const body=[amount,f.elements.description.value.trim(),f.elements.budget.value].filter(Boolean).join('\n')
 $('#sendwa').href=wa+'?text='+encodeURIComponent(subject+'\n'+body)
 return {subject,brief:body}
 }
 f.oninput=summary;summary()
 form(()=>{if(!f.elements.description.value.trim())throw Error('Please describe your request.');return createTicket(summary())})
}
function createTicket(data){
 if(!session)return login(()=>{show('<h3>Confirm ticket</h3><p>'+esc(data.subject)+'</p><p style="white-space:pre-wrap">'+esc(data.brief)+'</p><button id="confirm" class="pill hot">Submit ticket</button>');$('#confirm').onclick=e=>run(()=>createTicket(data),e.target)})
 const v=version
 return request(rest+'tickets','POST',data).then(([t])=>{if(v===version)thread(t)})
}
function inbox(wantAdmin=false){
 if(!session)return login(()=>inbox(wantAdmin))
 show(`<div class="workspace"><small id="roleTitle">Client portal</small><h3>Project inbox</h3>
 <div class="actions"><button class="pill hot" data-start>New request ↗</button><button class="pill" id="edit" hidden>Package prices</button><button id="exit" class="pill">Sign out</button></div>
 <p id="user"></p><div id="summary"></div>
 <div class="filters"><input type="search" aria-label="Search tickets" placeholder="Search by project or ticket ID"><select aria-label="Filter by status"><option value="">All statuses</option>${statuses.map(s=>'<option>'+s+'</option>').join('')}</select></div>
 <div id="tickets" aria-live="polite">Loading tickets…</div></div>`)
 $('#exit').onclick=()=>{request(auth+'logout','POST').catch(()=>{});save(null);dialog.close()}
 const v=version
 run(async()=>{
 const a=await request(rest+'admins?select=id')
 if(v!==version)return
 admin=a.length>0
 $('#user').textContent=session.user.email
 const search=$('.filters input'),filter=$('.filters select')
 if(admin){
 $('#roleTitle').textContent='Studio admin'
 $('#edit').hidden=false
 $('#edit').onclick=editPrices
 search.placeholder='Search by client, project or ticket ID'
 }else if(wantAdmin)$('#user').textContent+=' · Client access only'
 let list=[],seen='',busy=false
 const render=()=>{
 const query=search.value.trim().toLowerCase()
 const rows=list.filter(t=>(!filter.value||filter.value===t.status)&&
  [t.subject,admin?t.contact:'','HB-'+t.id].join(' ').toLowerCase().includes(query))
 const area=$('#tickets')
 area.innerHTML=rows.map(t=>`<button class="row"><span><small>HB-${esc(t.id.slice(0,8))} · ${new Date(t.created_at).toLocaleDateString('en-GB')}</small><br><b>${esc(t.subject)}</b>${admin?'<br>'+esc(t.contact):''}</span><span class="state">${esc(t.status)}</span>↗</button>`).join('')||
 (list.length?'<p>No matching tickets. Try another filter.</p>':'<p>No requests yet. New projects and support conversations will appear here.</p>')
 area.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>thread(rows[i]))
 }
 search.oninput=filter.onchange=render
 async function refresh(){
 if(busy)return
 busy=true
 try{
 const data=await request(rest+'tickets?select=*&order=created_at.desc')
 if(v!==version||seen===JSON.stringify(data))return
 list=data;seen=JSON.stringify(data)
 const awaiting=list.filter(t=>t.status==='Pending').length
 const finished=list.filter(t=>['Closed','Completed'].includes(t.status)).length
 $('#summary').innerHTML=[['Total',list.length],['Pending',awaiting],['Active',list.length-awaiting-finished],['Finished',finished]].map(([title,n])=>'<div><small>'+title+'</small><b>'+n+'</b></div>').join('')
 render()
 }finally{busy=false}
 }
 await refresh()
 if(v===version){let timer=setInterval(()=>{if(!document.hidden&&session)run(refresh)},15000);cleanup=()=>clearInterval(timer)}
 })
}
function editPrices(){
 show('<h3>Package prices</h3><form><select name="id">'+plans.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select><label>Price in PKR<input name="price" type="number" required min="1" max="10000000"></label><button class="pill hot">Save price</button></form><button id="back">← Inbox</button>')
 const sel=$('#panel select')
 sel.onchange=()=>$('#panel input').value=plans[sel.value][1];sel.onchange()
 $('#back').onclick=()=>inbox()
 form(async f=>{
 const i=f.get('id'),price=Number(f.get('price'))
 await request(rest+'prices?id=eq.'+i,'PATCH',{price})
 plans[i][1]=price;pricing(0);inbox()
 })
}
function thread(t){
 show(`<button id="back">← Inbox</button><h3>${esc(t.subject)}</h3><small>HB-${t.id.slice(0,8)} · <span id="status">${esc(t.status)}</span></small><p style="white-space:pre-wrap">${esc(t.brief)}</p>
 ${admin?`<label>Update status<select id="state">${statuses.map(s=>'<option '+(s===t.status?'selected':'')+'>'+s+'</option>').join('')}</select></label>`:''}
 <div class="thread" aria-live="polite"></div><form><textarea name="body" maxlength="3000" required placeholder="Write a message" aria-label="Message"></textarea><label>Screenshot (JPG, PNG, WebP · 3 MB max)<input name="file" type="file" accept="image/jpeg,image/png,image/webp"></label><button class="pill hot">Send</button></form>`)
 $('#back').onclick=()=>inbox()
 const v=version,box=$('.thread'),path=rest+'tickets?id=eq.'+t.id
 let last='',seq=0
 async function refresh(){
 let n=++seq
 const [msgs,[ticket]]=await Promise.all([request(rest+'messages?ticket=eq.'+t.id+'&order=created_at.asc'),request(path+'&select=status')])
 if(v!==version||n!==seq)return
 $('#status').textContent=ticket.status
 $('#panel form').style.display=ticket.status==='Closed'?'none':'grid'
 if(last===JSON.stringify(msgs))return
 last=JSON.stringify(msgs)
 box.innerHTML=msgs.map((m,i)=>`<p class="${m.sender===session.user.id?'mine':''}"><small>${m.sender===session.user.id?'You':m.sender===t.owner?'Client':'Studio'} · ${new Date(m.created_at).toLocaleString()}</small><br>${esc(m.body)}${m.attachment?'<br><button data-file="'+i+'">View screenshot ↓</button>':''}</p>`).join('')||'<p>Your ticket is open. Replies will appear here.</p>'
 box.querySelectorAll('button').forEach(b=>b.onclick=()=>run(async()=>{
 const blob=await request('/storage/v1/object/authenticated/hb-private/'+msgs[b.dataset.file].attachment.split('/').map(encodeURIComponent).join('/'))
 const img=new Image();img.onload=()=>URL.revokeObjectURL(img.src);img.src=URL.createObjectURL(blob);b.replaceWith(img)
 },b))
 box.scrollTop=box.scrollHeight
 }
 if(admin)$('#state').onchange=e=>run(async()=>{await request(path,'PATCH',{status:e.target.value});await refresh()},e.target)
 form(async f=>{
 let file=f.get('file'),body=f.get('body').trim(),attachment=null
 if(!body)throw Error('Enter a message.')
 if(file?.size){
 if(file.size>3145728||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Use a JPG, PNG or WebP up to 3 MB.')
 attachment=t.id+'/'+crypto.randomUUID()+'.'+file.type.split('/')[1]
 await request('/storage/v1/object/hb-private/'+attachment,'POST',file)
 }
 await request(rest+'messages','POST',{ticket:t.id,body,attachment})
 if(v===version){$('#panel form').reset();await refresh()}
 })
 run(refresh)
 const timer=setInterval(()=>{if(!document.hidden&&session)run(refresh)},4500)
 cleanup=()=>clearInterval(timer)
}
function support(history=[]){
 show(`<small>HB Support</small><h3>How can I help?</h3><div class="actions"><button class="pill hot" id="human">Chat with Haider</button>${whatsapp}<button class="pill" data-portal>My tickets</button></div>
 <div class="thread" aria-live="polite"><p>Ask about packages, or send a private message to Haider. Replies from Haider may take time.</p></div>
 <form><label>Ask HB AI<input name="q" maxlength="600" required placeholder="Which package includes online payments?"></label><button class="pill">Ask AI ↗</button></form>
 <small id="mode"></small><p>Signed-in AI questions may be processed by Cloudflare. Keep private details out of questions. Final quotes come from Haider.</p><button class="pill" data-start>Request a quote</button>`)
 const box=$('.thread')
 function add(role,text){
 const p=document.createElement('p');p.textContent=text;if(role==='user')p.className='mine';box.append(p);box.scrollTop=box.scrollHeight
 }
 history.forEach(m=>add(m.role,m.content))
 $('#human').onclick=()=>brief(history.map(m=>m.content).join('\n').slice(-3600))
 form(async f=>{
 const q=f.get('q').trim()
 if(!q)return
 const v=version
 history.push({role:'user',content:q});add('user',q);$('#panel form').reset()
 $('#mode').textContent='Checking packages…'
 let answer,mode='HB AI'
 try{
 if(globalThis.LanguageModel && await LanguageModel.availability()==='available'){
 const model=await LanguageModel.create()
 try{
 answer=await model.prompt('You are HB AI for Haider Baloch. Answer in under 70 words using only the restaurant catalog, in PKR. 50% advance, balance at completion. For other services direct to a custom quote. Do not promise actions or prices outside this data. Catalog rows are name, price, delivery days, support days, details. '+JSON.stringify(plans)+' Conversation: '+JSON.stringify(history.slice(-5)))
 mode='HB AI · On device'
 }finally{model.destroy()}
 }else{
 if(!session)throw Error()
 const res=await request('/functions/v1/hb-ai','POST',{messages:history.slice(-5)})
 if(!res.answer)throw Error()
 answer=res.answer
 }
 }catch{
 mode='Local package advisor'
 answer=advisor(q)
 }
 if(v!==version)return
 $('#mode').textContent=mode;history.push({role:'assistant',content:answer});add('assistant',answer)
 })
}
$('#chat').onclick=()=>support()
if(location.hash==='#admin')inbox(true)
if(location.hash==='#portal')inbox()
request(rest+'prices?select=id,price','GET',undefined,true).then(rows=>{
 for(let {id,price} of rows)if(plans[id])plans[id][1]=price
 pricing(Array.from($('#tabs').children).findIndex(b=>b.classList.contains('hot')))
}).catch(()=>{ /* The public catalog also works offline. */ })
