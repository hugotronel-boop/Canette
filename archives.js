"use strict";
// ZIP standard, sans chiffrement. Écriture STORE, lecture STORE et Deflate.
const utf=new TextEncoder(),decoder=new TextDecoder(), maxZip=160*1024*1024
const table=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?(i>>>1)^0xedb88320:i>>>1;return i})
function crc(bytes){let n=0xffffffff;for(let b of bytes)n=table[(n^b)&255]^(n>>>8);return (~n)>>>0}
function zip(files){
 const blocks=[],index=[];let offset=0,len=0
 for(const [name,data] of files){
 const path=utf.encode(name),local=new DataView(new ArrayBuffer(30)),central=new DataView(new ArrayBuffer(46)),sum=crc(data)
 local.setUint32(0,0x04034b50,true);central.setUint32(0,0x02014b50,true);central.setUint16(4,20,true)
 for(const [h,s] of [[local,0],[central,2]]){
 h.setUint16(4+s,20,true);h.setUint16(6+s,2048,true);h.setUint16(12+s,33,true);h.setUint32(14+s,sum,true);h.setUint32(18+s,data.length,true);h.setUint32(22+s,data.length,true);h.setUint16(26+s,path.length,true)
 }
 central.setUint32(42,offset,true);index.push(central,path);blocks.push(local,path,data)
 offset+=30+path.length+data.length;len+=46+path.length
 }
 const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.size,true);end.setUint16(10,files.size,true);end.setUint32(12,len,true);end.setUint32(16,offset,true)
 if(offset+len+22>maxZip||files.size>2000)throw Error('Archive trop volumineuse. Exporte les patrons séparément.')
 return new Blob([...blocks,...index,end],{type:'application/zip'})
}
function ensure(ok){if(!ok)throw Error('Fichier invalide, incomplet ou incompatible avec Canette.')}
async function unzip(file){
 ensure(file.size>21&&file.size<=maxZip)
 const buf=await file.arrayBuffer(),bytes=new Uint8Array(buf),view=new DataView(buf)
 const u=i=>view.getUint16(i,true),v=i=>view.getUint32(i,true)
 let end=buf.byteLength-22
 while(end>0&&end>buf.byteLength-65558&&v(end)!==0x06054b50)end--
 ensure(end>0&&v(end)===0x06054b50&&u(end+10)<=2000)
 let off=v(end+16),total=0
 const files=new Map()
 for(let n=0;n<u(end+10);n++){
 ensure(v(off)===0x02014b50&&!(u(off+8)&1))
 const method=u(off+10),len=v(off+20),size=v(off+24),name=decoder.decode(bytes.subarray(off+46,off+46+u(off+28))),start=v(off+42)
 total+=size;ensure(total<=maxZip&&v(start)===0x04034b50&&[0,8].includes(method)&&!files.has(name)&&!name.split('/').includes('..')&&!name.startsWith('/'))
 const pos=start+30+u(start+26)+u(start+28);ensure(pos+len<=end)
 let data=bytes.subarray(pos,pos+len)
 if(method===8){
 const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
 data=new Uint8Array(size);let i=0
 while(true){let {done,value}=await reader.read();if(done)break;if(i+value.length>size){await reader.cancel();ensure(false)}data.set(value,i);i+=value.length}ensure(i===size)
 }
 ensure(data.length===size&&crc(data)===v(off+16))
 files.set(name,data);off+=46+u(off+28)+u(off+30)+u(off+32)
 }
 return files
}
async function archive(p){
 const entries=new Map()
 if(!p)entries.set('sauvegarde.json',utf.encode(JSON.stringify({version:1,data:d})))
 else{
 const item=structuredClone(p)
 async function extract(o,k,path){if(!o[k])return;const blob=dataBlob(o[k]);const name=path+'.'+blob.type.split('/')[1];entries.set(name,new Uint8Array(await blob.arrayBuffer()));o[k]=name}
 await extract(item,'photo','photos/couverture')
 for(let [i,s] of item.steps.entries())await extract(s,'image','etapes/'+(i+1))
 for(let [i,s] of item.docs.entries())await extract(s,'src','patron-'+(i+1))
 if((item.sample||item.builtin)&&item.art==='cabas'){
 for(const paper of ['A4','A3']){let src='cabas-'+paper+'.pdf',r=await fetch(src);ensure(r.ok);entries.set(src,new Uint8Array(await r.arrayBuffer()));item.docs.push({src,paper,size:'Unique',name:'Cabas fleuri'})}
 }
 delete item.sample;delete item.builtin
 entries.set('projet.json',utf.encode(JSON.stringify(item,null,2)))
 }
 return zip(entries)
}
async function pack(p){
 const blob=await archive(p),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(p?'Patron-'+p.name:'Canette-'+today())+'.zip';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);dialog.close();toast('ZIP préparé. Conserve-le dans Fichiers.')
}
function validatePattern(p,depth=0){
 ensure(p&&typeof p.name==='string'&&p.name.trim()&&cats.slice(1).includes(p.cat)&&levels.includes(p.level)&&Array.isArray(p.steps)&&Array.isArray(p.docs)&&Array.isArray(p.versions)&&Number.isFinite(p.min)&&p.min>=0&&typeof (p.materials||'')==='string'&&depth<3)
 ensure(!p.photo||imgSrc(p.photo))
 for(const s of p.steps)ensure(typeof s.title==='string'&&typeof s.text==='string'&&(!s.image||imgSrc(s.image)))
 for(const f of p.docs)ensure(typeof f.src==='string'&&/^data:application\/pdf;base64,JVBER/.test(f.src))
 for(const v of p.versions)validatePattern(v,depth+1)
}
function validateData(z){
 ensure(z&&z.prefs&&typeof z.prefs==='object'&&Array.isArray(z.shopping)&&z.shopping.every(o=>typeof o.name==='string'))
 for(const l of ['patterns','projects','stock','profiles']){
 ensure(Array.isArray(z[l])&&z[l].every(o=>typeof o.id==='string'&&/^[\w-]+$/.test(o.id)&&typeof o.name==='string')&&new Set(z[l].map(o=>o.id)).size===z[l].length)}
 z.patterns.forEach(p=>validatePattern(p))
 z.projects.forEach(j=>{validatePattern(j.source);ensure(Number.isInteger(j.i)&&j.i>=0&&j.i<Math.max(j.source.steps.length,1)&&statuses.includes(j.status)&&j.checked&&j.notes&&Array.isArray(j.pics)&&j.pics.every(o=>imgSrc(o.src)))})
 z.stock.forEach(s=>ensure(Number.isFinite(s.n)&&Number.isFinite(s.price)&&typeof s.u==='string'))
}
let pending
async function readArchive(file,op){
 const files=await unzip(file),json=files.get(op==='import'?'projet.json':'sauvegarde.json')
 if(!json)throw Error(op==='import'?'Il manque projet.json. Pour une sauvegarde, passe par Réglages.':'Le fichier sauvegarde.json est absent.')
 const parsed=JSON.parse(decoder.decode(json),(k,v)=>{ensure(!['__proto__','constructor','prototype'].includes(k));return v})
 if(op==='restore'){ensure(parsed.version===1);validateData(parsed.data);return parsed.data}
 const p={steps:[],docs:[],level:levels[0],cat:'Accessoires',min:60,versions:[],...parsed,id:uid(),sample:false,builtin:false,created:Date.now(),arch:false}
 async function resolve(o,k){
 const path=o[k];if(!path||path.startsWith('data:'))return
 const type=({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',pdf:'application/pdf',avif:'image/avif',gif:'image/gif'})[path.split('.').pop().toLowerCase()]
 ensure(files.has(path)&&type);o[k]=await fromFile(new Blob([files.get(path)],{type}))
 }
 await resolve(p,'photo')
 for(const s of p.steps)await resolve(s,'image')
 for(const s of p.docs)await resolve(s,'src')
 validatePattern(p);return p
}
async function previewZip(file,op){
 pending=null;const z=await readArchive(file,op);pending=z
 if(op==='import')modal('Vérifier le patron','<h3>'+esc(z.name)+'</h3><p>'+esc(z.cat)+' · '+z.steps.length+' étape(s) · '+z.docs.length+' PDF</p>'+B('apply:item','Importer la fiche','btn yellow'))
 else modal('Vérifier la sauvegarde','<p>'+z.patterns.length+' patron(s), '+z.projects.length+' réalisation(s), '+z.stock.length+' article(s) et '+z.profiles.length+' profil(s).</p><p>La fusion conserve tes données actuelles en cas de doublon. Le remplacement écrase tout le contenu local.</p>'+B('apply:merge','Fusionner','btn yellow')+B('apply:replace','Remplacer la bibliothèque','btn danger'))
}
async function applyImport(mode){
 if(!pending)return
 if(mode==='replace'&&!confirm('Remplacer définitivement toutes les données locales par cette sauvegarde ?'))return
 const next=mode==='replace'?pending:structuredClone(d)
 if(mode==='item')next.patterns.unshift(pending)
 if(mode==='merge'){
 for(let k of ['patterns','projects','profiles','stock'])for(let o of pending[k])if(!get(next[k],o.id))next[k].push(o)
 for(const o of pending.shopping)if(!next.shopping.some(v=>v.name===o.name))next.shopping.push(o)
 }
 validateData(next);await save(next);d=next;const id=pending.id;pending=null;dialog.close();go(mode==='item'?'detail:'+id:'home');toast('Importation terminée')
}
