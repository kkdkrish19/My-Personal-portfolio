const sections={home:'Homepage',projects:'Projects',about:'About me',skills:'Skills',education:'Education',experience:'Experience',certificates:'Certificates',contact:'Contact',social:'Social links',media:'CV & files',navigation:'Navigation',labels:'Buttons & footer',theme:'Appearance',seo:'SEO settings'}
const project={title:'New project',category:'Web',stack:'',summary:'',idea:'',process:'',notes:'',cover:'',gallery:[],video:'',demo:'',github:'',featured:true,visible:true}
const entry={title:'New entry',organization:'',dates:'',description:'',image:'',link:'',visible:true}
const templates={navigation:{label:'New link',link:'',visible:true},projects:project,skills:{title:'New skill',description:'',image:'',visible:true},education:entry,experience:entry,certificates:entry,social:{title:'New link',link:'',visible:true}}
const names={name:'Full name',photo:'Profile photo',headline:'Headline (new line supported)',background:'Mountain background',intro:'Introduction',cover:'Project cover image',stack:'Technologies',gallery:'Project screenshots',demo:'Live project URL',video:'Video link or MP4',github:'Source code URL',link:'Website or document URL',cv:'Résumé PDF',accent:'Accent colour',paper:'Page background',ink:'Text colour',motion:'Subtle animations',whatsapp:'WhatsApp with country code',idea:'The idea',process:'How it works',notes:'Design notes',visible:'Visible',featured:'Featured on homepage'}
const editor=$('#editor')
let state,d,section='home',dirty=false,busy=false,mobile=false,focus=0
async function boot(){
 try{state=await api('editor');d=structuredClone(state.draft||state.live);draw()}
 catch(e){
 if(e.status!==401){editor.textContent=e.message;return}
 editor.innerHTML='<form class="login"><h1>Owner sign in</h1><label>Email<input type="email" autocomplete="username" required></label><label>Owner password<input type="password" required autocomplete="current-password"></label><button class="primary">Sign in</button><p role="alert"></p><a href="./">View portfolio</a></form>'
 $('form').onsubmit=async ev=>{ev.preventDefault();try{await api('login',{email:$('input[type=email]').value.trim(),password:$('input[type=password]').value});await boot()}catch(e){$('form p').textContent=e.message}}
 }
}
const title=k=>names[k]||k.replace(/([A-Z])/g,' $1').replace(/^./,x=>x.toUpperCase())
const fileKind=k=>({cv:'application/pdf',video:'video/mp4',photo:'image',cover:'image',image:'image',background:'image',favicon:'image',gallery:'image',link:'application/pdf'})[k]
function field(k,v,i){
 if(k==='id')return ''
 const key=`data-key="${k}" data-index="${i}"`
 const label=section==='labels'?k.replace(/^./,x=>x.toUpperCase())+' label':title(k)
 if(typeof v==='boolean')return `<label class="switch"><input type="checkbox" ${key} ${v?'checked':''}>${label}</label>`
 if(k==='font')return `<label>Font<select ${key}>${['DM Sans','Arial','Georgia'].map(f=>`<option ${v===f?'selected':''}>${f}</option>`).join('')}</select></label>`
 const kind=section==='labels'?null:fileKind(k)
 const up=kind?`<label class="pick">Upload ${kind==='image'?'image':kind==='video/mp4'?'video':'PDF'}<input type="file" ${key} accept="${kind==='image'?'image/png,image/jpeg,image/webp':kind}" ${k==='gallery'?'multiple':''}></label>`:''
 if(k==='gallery')return `<div><b>${label}</b><div class="thumbs">${v.map((src,n)=>`<div>${pic(src)}<button data-act="removePhoto" data-i="${i}" data-n="${n}">Remove</button></div>`).join('')}</div>${up}</div>`
 let input=['bio','intro','summary','description','notes','idea','process','headline','message'].includes(k)&&section!=='labels'?`<textarea rows="3" ${key}>${esc(v)}</textarea>`:`<input type="${['accent','ink','paper'].includes(k)?'color':'text'}" value="${esc(v)}" ${key}>`
 return `<div><label>${label}${input}</label>${kind==='image'?pic(v,label,'mini'):''}${up}${kind&&v?`<button data-act="clear" data-i="${i}" data-field="${k}">Remove</button>`:''}</div>`
}
const fields=(obj,i=-1)=>Object.entries(obj).map(([k,v])=>field(k,v,i)).join('')
function draw(){
 const a=d[section],list=Array.isArray(a)
 editor.innerHTML=`<aside><b>${esc(d.home.name)}</b><p>Owner dashboard</p>${Object.entries(sections).map(([k,s])=>`<button data-tab="${k}" aria-pressed="${section===k}">${s}</button>`).join('')}<a target="_blank" href="./">Open portfolio</a>${state.local?'<button data-act="logout">Sign out</button>':''}</aside>
 <div class="workspace"><div class="bar"><h2>${sections[section]}</h2><button data-act="draft">Save draft</button><button class="primary" data-act="publish">Publish changes</button></div>
 <div class="status"><span role="status">${dirty?'Unsaved edits':state.draft?'Saved draft':'Showing published content'}</span><button data-act="discard">Discard draft</button></div>
 <div class="split"><div class="form">${templates[section]?'<button data-act="add">+ Add item</button>':''}
 ${list?a.map((x,i)=>`<details data-item="${i}" ${i===focus?'open':''}><summary draggable="true" title="Drag to reorder">${esc(x.title||x.label||'Item')}</summary><div class="tools">${i?`<button data-act="up" data-i="${i}">Move up</button>`:''}${i<a.length-1?`<button data-act="down" data-i="${i}">Move down</button>`:''}${(templates[section]&&(section!=='navigation'||x.link!==undefined))?`<button data-act="delete" data-i="${i}">Delete</button>`:''}</div>${fields(x,i)}</details>`).join('')||'<p>Add the first item to this section.</p>':fields(a)}
 </div><div class="preview"><div class="tools"><b>Live preview</b><button data-act="mobile">${mobile?'Desktop':'Mobile'}</button></div><div class="screen"><iframe sandbox="allow-same-origin" title="Unsaved preview"></iframe></div><p>Use full https:// links. Upload JPG, PNG, WebP, PDF or MP4 up to 12 MB per file. Save a draft before leaving.</p></div></div></div>`
 editor.querySelectorAll('details').forEach(x=>x.ontoggle=()=>{if(x.open){focus=+x.dataset.item;preview()}})
 preview()
}
function preview(){
 const frame=$('iframe');if(!frame||!d)return
 const page=({about:'about',education:'about',skills:'about',certificates:'about',experience:'about',contact:'contact',social:'contact',projects:d.projects[focus]?.visible?d.projects[focus].id:'projects'})[section]||'index'
 const width=mobile?390:1250,scale=Math.min(1,$('.screen').clientWidth/width)
 frame.style.cssText=`width:${width}px;height:${Math.round(540/scale)}px;transform:scale(${scale})`
 frame.srcdoc=`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="./style.css"><style>a,button{pointer-events:none}main{animation:none!important}</style>${portfolio(d,page)}`
}
function status(s){$('.status span').textContent=s}
function changed(){dirty=true;status('Unsaved edits');preview()}
const item=i=>i<0?d[section]:d[section][i]
editor.oninput=e=>{
 const t=e.target,k=t.dataset.key
 if(!k||t.type==='file')return
 item(+t.dataset.index)[k]=t.type==='checkbox'?t.checked:t.value
 changed()
}
function lock(on){busy=on;editor.inert=on}
editor.onchange=async e=>{
 const t=e.target
 if(t.type!=='file'||!t.files.length)return
 const k=t.dataset.key,x=item(+t.dataset.index)
 lock(true)
 try{
 for(const f of t.files){
 if(f.size>12582912||!t.accept.split(',').includes(f.type))throw Error('Check file type and 12 MB limit.')
 status('Uploading '+f.name)
 const {url}=await api('upload',f)
 if(k==='gallery')x.gallery.push(url);else x[k]=url
 dirty=true
 }
 draw();status('Uploaded. Save draft or publish to keep this change.')
 }catch(e){draw();status(e.message)}finally{lock(false)}
}
editor.onclick=async e=>{
 const b=e.target.closest('button');if(!b||busy)return
 const {act,tab,i,n,field}=b.dataset,j=Number(i),list=d[section]
 if(tab){section=tab;focus=0;draw();window.scrollTo(0,0);return}
 if(!act)return
 if(act==='mobile'){mobile=!mobile;b.textContent=mobile?'Desktop':'Mobile';preview();return}
 if(['draft','publish','discard','logout'].includes(act)){
 if(act==='discard'&&!confirm('Replace this draft with the published version?'))return
 if(act==='logout'&&dirty&&!confirm('Sign out and lose unsaved edits?'))return
 if(act==='publish'&&!confirm('Publish all current changes to the portfolio?'))return
 lock(true)
 try{
 const res=await api(act,JSON.stringify({revision:state.revision,content:d}))
 dirty=false
 if(act==='logout'){location.reload();return}
 state.revision=res.revision
 if(act==='publish')state.live=structuredClone(d)
 state.draft=act==='draft'?structuredClone(d):null
 if(act==='discard')d=structuredClone(state.live)
 draw();status(act==='publish'?'Changes published':act==='draft'?'Draft saved':'Draft discarded')
 }catch(e){status(e.message)}finally{lock(false)}
 return
 }
 if(act==='add'){let x=structuredClone(templates[section]);if(section==='projects'||section==='navigation')x.id='project-'+crypto.randomUUID();list.unshift(x);focus=0}
 if(act==='delete'){if(!confirm('Remove this item?'))return;list.splice(j,1);focus=0}
 if(act==='removePhoto')item(j).gallery.splice(+n,1)
 if(act==='clear')item(j)[field]=''
 if(act==='up'||act==='down'){focus=j+(act==='up'?-1:1);[list[j],list[focus]]=[list[focus],list[j]]}
 dirty=true;draw()
}
window.onresize=preview
window.onbeforeunload=e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}}
boot()

let dragged
editor.ondragstart=e=>{const row=e.target.closest('details');if(row){dragged=Number(row.dataset.item);e.dataTransfer.setData('text/plain',String(dragged))}}
editor.ondragover=e=>{if(dragged!=null&&e.target.closest('details'))e.preventDefault()}
editor.ondrop=e=>{
 const row=e.target.closest('details')
 if(!row||dragged==null)return
 e.preventDefault()
 focus=Number(row.dataset.item)
 d[section].splice(focus,0,d[section].splice(dragged,1)[0])
 dragged=null;dirty=true;draw()
}
editor.ondragend=()=>{dragged=null}
