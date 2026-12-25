// Only the public project URL and publishable key belong in config.js.
const base=CONFIG.url.trim().replace(/\/$/,'')
const key=CONFIG.publishableKey.trim()
let session=null
function configured(){
 if(!base&&!key)return false
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base)||!key.startsWith('sb_publishable_'))
   throw Error('Check your Supabase project URL and publishable key in config.js.')
 return true
}
async function send(path,body,token){
 const headers={apikey:key}
 if(token)headers.Authorization='Bearer '+token
 const file=body instanceof Blob
 if(body!==undefined)headers['Content-Type']=file?body.type:'application/json'
 const r=await fetch(base+path,{method:body===undefined?'GET':'POST',headers,body:file?body:JSON.stringify(body),cache:'no-store'})
 const data=await r.json().catch(()=>null)
 if(!r.ok)throw Error(data?.message||data?.msg||data?.error_description||'Unable to complete request. Check Supabase settings.')
 return data
}
async function seed(){
 const r=await fetch('./start.json')
 if(!r.ok)throw Error('Missing starter content.')
 return r.json()
}
async function loadPortfolio(){
 if(!configured())return seed()
 const rows=await send('/rest/v1/kk_site?id=eq.1&select=content')
 if(!rows.length)throw Error('Check setup.sql.')
 return rows[0].content??seed()
}
async function authenticate(mode,params){
 session=await send('/auth/v1/token?grant_type='+mode,params)
 session.until=Date.now()+session.expires_in*1000
}
async function api(action,body){
 if(!configured())throw Error('Connect Supabase first. See README.md in the ZIP.')
 if(action==='login'){
  await authenticate('password',body)
  return
 }
 if(!session)throw Object.assign(Error('Sign in'),{status:401})
 if(Date.now()+60000>=session.until)
   await authenticate('refresh_token',{refresh_token:session.refresh_token})
 const token=session.access_token
 if(action==='logout'){
   try{await send('/auth/v1/logout?scope=local',{},token)}finally{session=null;location.reload()}
   return
 }
 if(action==='editor'){
   const rows=await send('/rest/v1/kk_editor?select=revision,live,draft',undefined,token)
   if(!rows.length){session=null;throw Object.assign(Error('Owner access required'),{status:401})}
   return {...rows[0],local:true,live:rows[0].live??await seed()}
 }
 if(action==='upload'){
   const ext={'image/png':'png','image/webp':'webp','image/jpeg':'jpg','application/pdf':'pdf','video/mp4':'mp4'}[body.type]
   if(!ext||!body.size||body.size>12582912)throw Error('Check file format and 12 MB limit.')
   const name='kk-media/'+crypto.randomUUID()+'.'+ext
   await send('/storage/v1/object/'+name,body,token)
   return {url:base+'/storage/v1/object/public/'+name}
 }
 const {revision,content}=JSON.parse(body)
 const rev=await send('/rest/v1/rpc/kk_save',{operation:action,expected:revision,payload:content},token)
 return {revision:rev}
}
