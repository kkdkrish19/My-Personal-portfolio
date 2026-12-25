const $=s=>document.querySelector(s)
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const url=v=>/^(https?:\/\/|\/[a-z0-9])/i.test(v)&&!/[\\\s"'<>]/.test(v)?esc(v.startsWith('/')?'.'+v:v):''
const paths={pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',mail:'M2 5h20v14H2z M2 5l10 8 10-8',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',folder:'M3 4h7l2 3h9v13H3z'}
const icon=k=>`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const visible=a=>a.filter(x=>x.visible)
const pic=(src,alt='',cl='')=>url(src)?`<img class="${cl}" src="${url(src)}" alt="${esc(alt)}">`:''
const link=(u,t)=>url(u)?`<a class="btn" target="_blank" rel="noopener noreferrer" href="${url(u)}">${esc(t)}</a>`:''
function portfolio(d,page='index'){
 const {home:h,about:a,labels:l,contact:c}=d,P=visible(d.projects),p=P.find(x=>x.id===page),t=d.theme
 const nav=visible(d.navigation).map(x=>`<a class="${(p?'projects':page)===x.id?'active':''}" href="${url(x.link)||("./"+esc(x.id)+".html")}">${esc(x.label)}</a>`).join('')
 const cv=url(d.media.cv)?`<a class="btn" download href="${url(d.media.cv)}">${icon('download')}${esc(h.resumeButton)}</a>`:''
 const cards=list=>`<div class="grid">${list.map(x=>`<a class="card" data-category="${esc(x.category)}" href="./project.html?id=${encodeURIComponent(x.id)}"><div>${pic(x.cover,x.title)}</div><h3>${esc(x.title)}</h3><small>${esc(x.stack)}</small><p>${esc(x.summary)}</p></a>`).join('')}</div>`
 const heading=s=>esc(s).replace(/\.$/,'<em>.</em>')
 const group=k=>visible(d[k]).length?`<section class="panel"><h2>${esc(a[k+'Title'])}</h2>${visible(d[k]).map(x=>`<div class="entry">${pic(x.image,x.title)}<h3>${esc(x.title)}</h3><small>${esc(x.dates)}</small><p>${esc([x.organization,x.description].filter(Boolean).join('\n'))}</p>${link(x.link,x.title)}</div>`).join('')}</section>`:''
 const email=`mailto:${esc(c.email)}`
 let body=''
 if(page==='index'){
 const featured=P.filter(x=>x.featured)
 body=`<section class="hero">${pic(h.background,'','hills')}<div class="intro"><div class="loc">${icon('pin')}${esc(h.location)}</div><h1>${heading(h.headline)}</h1><p>${esc(h.intro)}</p><div class="actions"><a class="btn primary" href="./projects.html">${icon('folder')}${esc(h.projectsButton)}</a>${cv}</div></div><div class="portrait">${pic(h.photo,h.name)||'<svg viewBox="0 0 100 100" fill="currentColor"><circle cx="50" cy="37" r="21"/><circle cx="50" cy="98" r="39"/></svg>'}</div></section>`
 if(h.showFeatured&&featured.length)body+=`<div class="row"><h2>${esc(h.featuredTitle)}</h2><a href="./projects.html">${esc(h.allProjects)}</a></div>${cards(featured)}`
 }else if(page==='projects'){
 body=`<h1>${esc(l.projectsTitle)}</h1><div class="actions filters">${['',...new Set(P.map(x=>x.category).filter(Boolean))].map(k=>`<button data-cat="${esc(k)}" aria-pressed="${!k}">${esc(k||l.all)}</button>`).join('')}</div>${cards(P)}`
 }else if(p){
 const next=P[(P.indexOf(p)+1)%P.length]
 body=`<article><div><a href="./projects.html">${esc(l.all)}</a><h1>${esc(p.title)}</h1><small>${esc(p.stack)}</small><p>${esc(p.summary)}</p><div class="actions">${['demo','github','video'].map(k=>link(p[k],l[k])).join('')}</div>${['idea','process','notes'].map(k=>p[k]?`<h2>${esc(l[k])}</h2><p>${esc(p[k])}</p>`:'').join('')}${next!==p?`<a class="btn" href="./project.html?id=${encodeURIComponent(next.id)}">${esc(l.next)} · ${esc(next.title)}</a>`:''}</div><div>${pic(p.cover,p.title)}${p.gallery.map(u=>`<a href="${url(u)}" target="_blank">${pic(u,p.title)}</a>`).join('')}</div></article>`
 }else if(page==='about'){
 body=`<article><div><h1>${esc(a.title)}</h1><p>${esc(a.bio)}</p>${cv}${group('education')}${group('experience')}</div><div>${group('skills')}${group('certificates')}</div></article>`
 }else if(page==='contact'){
 body=`<section class="hero">${pic(h.background,'','hills')}<div class="intro"><div class="loc">${icon('pin')}${esc(c.address)}</div><h1>${heading(c.title)}</h1><p>${esc(c.message)}</p>${c.email?`<a href="${email}">${esc(c.email)}</a><div class="actions"><a class="btn primary" href="${email}">${icon('mail')}${esc(c.emailButton)}</a><button id="copy">${esc(c.copyButton)}</button></div>`:''}<div class="actions">${c.phone?`<a class="btn" href="tel:${esc(c.phone)}">${esc(c.phone)}</a>`:''}${c.whatsapp?link('https://wa.me/'+c.whatsapp.replace(/\D/g,''),'WhatsApp'):''}${visible(d.social).map(s=>link(s.link,s.title)).join('')}</div></div></section>`
 }else body='<h1>Page unavailable</h1><a href="./">Return home</a>'
 const color=x=>/^#[0-9a-f]{6}$/i.test(x)?x:'#173841'
 return `<div class="site ${t.motion?'motion':''}" style="--green:${color(t.accent)};--ink:${color(t.ink)};--paper:${color(t.paper)};font-family:${t.font==='Georgia'?'Georgia':t.font==='Arial'?'Arial':'DM'},sans-serif"><div class="wrap"><header><a class="brand" href="./">${esc(h.name)}</a><nav>${nav}</nav><a class="btn talk" href="./contact.html">${icon('mail')}${esc(l.talk)}</a></header><main>${body}</main><footer>${esc(l.footer)}<a href="${email}">${esc(c.email)}</a></footer></div></div>`
}
if($('#root'))loadPortfolio().then(d=>{
 const route=location.pathname.split('/').pop().replace(/\.html$/,'')||'index'
 const page=route==='project'?new URLSearchParams(location.search).get('id'):route
 const current=d.projects.find(x=>x.id===page)
 document.title=[current?.title||d.navigation.find(n=>n.id===page)?.label,d.seo.title].filter(Boolean).join(' | ')
 for(const name of ['description','keywords']){
 const tag=document.createElement('meta');tag.name=name;tag.content=name==='description'&&current?current.summary:d.seo[name];document.head.append(tag)
 }
 $('#root').innerHTML=portfolio(d,page)
 if(url(d.seo.favicon)){let i=document.createElement('link');i.rel='icon';i.href=url(d.seo.favicon);document.head.append(i)}
 document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-cat]').forEach(x=>x.setAttribute('aria-pressed',x===b))
 document.querySelectorAll('.card').forEach(x=>x.hidden=!!b.dataset.cat&&x.dataset.category!==b.dataset.cat)
 })
 if($('#copy'))$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(d.contact.email);$('#copy').textContent='Copied'}catch{window.prompt('Copy email',d.contact.email)}}
}).catch(()=>$('#root').textContent='Portfolio temporarily unavailable. Please try again later.')

