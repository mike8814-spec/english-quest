// English Adventure voice proxy: Netlify Blobs shared persistent MP3 cache.
// Keep ELEVENLABS_API_KEY in Netlify environment variables, never in the browser.
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || '1a9OkPvNNsDQ9YkyhCEt'; // The Friendly Neighbor (official ElevenLabs share)
const MODEL = 'eleven_multilingual_v2';
const SETTINGS = {stability:0.55,similarity_boost:0.75};
const inflight = new Map();
const FRIENDLY_NAME='The Friendly Neighbor',FRIENDLY_SHARED_ID='1a9OkPvNNsDQ9YkyhCEt',FRIENDLY_OWNER='779d91788b0d9e364d32e0a0e4273ec722b92887fa710d82f50b2d034a9fb97b';
let resolvedVoice=null,voiceLookup=null;
async function resolveVoice(apiKey){
 if(VOICE_ID!==FRIENDLY_SHARED_ID)return VOICE_ID;
 if(resolvedVoice)return resolvedVoice;
 if(!voiceLookup)voiceLookup=(async()=>{
  const listed=await fetch('https://api.elevenlabs.io/v2/voices?search='+encodeURIComponent(FRIENDLY_NAME)+'&page_size=100',{headers:{'xi-api-key':apiKey}});
  if(listed.ok){const data=await listed.json(),match=data.voices?.find(v=>v.name?.trim().toLowerCase()===FRIENDLY_NAME.toLowerCase());if(match?.voice_id)return match.voice_id}
  const added=await fetch('https://api.elevenlabs.io/v1/voices/add/'+FRIENDLY_OWNER+'/'+FRIENDLY_SHARED_ID,{method:'POST',headers:{'xi-api-key':apiKey,'Content-Type':'application/json'},body:JSON.stringify({new_name:FRIENDLY_NAME})});
  if(added.ok){const data=await added.json();if(data.voice_id)return data.voice_id}
  let code='voice_not_available';try{const data=await added.json();code=data.detail?.status||code}catch{}
  if(code==='voice_already_exists')return FRIENDLY_SHARED_ID;
  console.error('Friendly Neighbor setup failed',added.status,code);throw Error(code);
 })().then(id=>{resolvedVoice=id;return id}).catch(e=>{voiceLookup=null;throw e});
 return voiceLookup;
}
const headers = {'Content-Type':'audio/mpeg','Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff','X-Voice-Id':VOICE_ID};
function cacheKey(text,voice=VOICE_ID){return createHash('sha256').update(JSON.stringify({text,voice,model:MODEL,settings:SETTINGS,rate:'playback-only'})).digest('hex')+'.mp3'}
async function generate(text,key,voice=VOICE_ID){
 const apiKey=process.env.ELEVENLABS_API_KEY;
 if(!apiKey)return new Response('Voice key not configured',{status:503});
 const r=await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_128`,{
  method:'POST',headers:{'xi-api-key':apiKey,'Content-Type':'application/json'},
  body:JSON.stringify({text,model_id:MODEL,voice_settings:SETTINGS})
 });
 if(!r.ok){let code='voice_service_error';try{const data=await r.json();if(typeof data.detail?.status==='string')code=data.detail.status}catch{}console.error('ElevenLabs TTS error',r.status,code,voice);return Response.json({error:code,upstream_status:r.status},{status:502})}
 const bytes=await r.arrayBuffer();
 // Cache write failure must not prevent playback.
 try{await getStore('english-adventure-voice').set(key,new Uint8Array(bytes),{metadata:{voice}})}catch(e){console.warn('Voice blob write failed',e?.message)}
 console.log('ElevenLabs generated',key);
 return new Response(bytes,{status:200,headers:{...headers,'X-Voice-Id':voice}});
}
export default async (request)=>{
 if(request.method!=='GET'&&request.method!=='POST')return new Response('Method not allowed',{status:405});
 if(request.method==='GET'&&new URL(request.url).searchParams.get('status')==='1')return Response.json({provider:'ElevenLabs',voice_id:VOICE_ID,voice_name:VOICE_ID==='1a9OkPvNNsDQ9YkyhCEt'?'The Friendly Neighbor':'Configured voice',configured:!!process.env.ELEVENLABS_API_KEY},{headers:{'Cache-Control':'no-store'}});
 const origin=request.headers.get('origin'),host=request.headers.get('host');
 if(origin){try{if(new URL(origin).host!==host)return new Response('Forbidden',{status:403})}catch{return new Response('Forbidden',{status:403})}}
 let text='';
 if(request.method==='GET')text=new URL(request.url).searchParams.get('text')||'';
 else{let data;try{data=await request.json()}catch{return new Response('Invalid JSON',{status:400})}text=data?.text||''}
 if(typeof text!=='string'||!text.trim()||text.trim().length>450)return new Response('Invalid text length',{status:400});
 text=text.trim();
 try{
  const apiKey=process.env.ELEVENLABS_API_KEY;if(!apiKey)return new Response('Voice key not configured',{status:503});
  const voice=await resolveVoice(apiKey),key=cacheKey(text,voice);
  try{const cached=await getStore('english-adventure-voice').get(key,{type:'arrayBuffer'});
   if(cached){console.log('Voice cache hit',key);return new Response(cached,{status:200,headers:{...headers,'X-Voice-Id':voice}})}
  }catch(e){console.warn('Voice blob read failed',e?.message)}
  if(!inflight.has(key))inflight.set(key,generate(text,key,voice).finally(()=>inflight.delete(key)));
  const response=await inflight.get(key);return response.clone();
 }catch(e){console.error('Voice request failed',e?.message);return new Response('Voice unavailable',{status:502})}
};
