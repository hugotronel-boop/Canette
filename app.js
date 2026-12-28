"use strict";
const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog'), nav=$('nav'), header=$('header')
const cats=['Tous','Sacs','Vêtements','Accessoires','Maison & déco','Bébé & enfant','Peluches & jouets']
const levels=['Débutant','Intermédiaire','Avancé'], statuses=['À faire','En cours','En pause','Terminé'], colors=['#beafff','#ffacd3','#93e7c2','#9fd8ff','#ffc595','#ffdf77']
const uid=()=>crypto.randomUUID(), today=()=>new Date().toISOString().slice(0,10), euro=n=>Number(n).toLocaleString('fr-FR',{style:'currency',currency:'EUR'}), esc=v=>String(v??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[k]))
const imgSrc=s=>/^data:image\/(png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=]+$/i.test(s)?s:''
const picture=(s,alt='Illustration')=>imgSrc(s)?'<img alt="'+esc(alt)+'" src="'+s+'">':''
const time=m=>m>=60?Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):''):m+' min'
const clock=s=>[Math.floor(s/3600),Math.floor(s/60)%60,Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':')
const I=icon, B=(action,label,cls='btn',title='')=>`<button type="button" class="${cls}" data-a="${esc(action)}" ${title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':''}>${label}</button>`
const R=(a,k,title,c='')=>B(a,I(k),'round '+c,title), tag=(t,c='')=>'<span class="tag '+c+'">'+t+'</span>'
const F=(name,title,v='',type='text',extra='')=>`<label class="field">${title}<input type="${type}" name="${name}" value="${esc(v)}" ${extra}></label>`
const T=(name,title,v='')=>`<label class="field">${title}<textarea name="${name}">${esc(v)}</textarea></label>`
const S=(name,title,options,v)=>`<label class="field">${title}<select name="${name}">${options.map(o=>'<option '+(o===v?'selected':'')+'>'+esc(o)+'</option>').join('')}</select></label>`
const check=(n,t,b=false,a='')=>`<label class="row"><input type="checkbox" name="${n}" ${b?'checked':''} data-check="${esc(a)}">${esc(t)}</label>`
const form=(a,html,t="Enregistrer")=>`<form class="stack" data-form="${a}">${html}<button class="btn yellow">${t}</button></form>`
const opts=(a,k,t)=>B(a,I(k)+esc(t)+I('next',17),'option')
const topbar=(title,back,action='')=>`<div class="between title">${R(back,'back','Retour')}<h2 class="grow">${esc(title)}</h2>${action}</div>`
let timeout
function toast(t){clearTimeout(timeout);$('#toast').textContent=t;timeout=setTimeout(()=>$('#toast').textContent='',4000)}
function modal(t,html){dialog.innerHTML='<div class="between"><h2>'+esc(t)+'</h2>'+R('close','x','Fermer')+'</div>'+html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function fail(err){console.error(err);const txt=err.name==='QuotaExceededError'?'Stockage plein. Exporte une sauvegarde et libère de l’espace.':err.message||'Opération impossible.';if(dialog.open){dialog.querySelector('.error')?.remove();dialog.insertAdjacentHTML('afterbegin','<p class="error">'+esc(txt)+'</p>');dialog.scrollTop=0}else toast(txt)}
function fresh(empty=false){
 const patterns=[
 ['cabas','Cabas fleuri',1,0,90,'36 × 38 cm','Toile de coton | 50 | cm\nSangle 3 cm | 130 | cm\nFil assorti | 1 | bobine','Découper le tissu | Lave et repasse la toile. Coupe deux rectangles de 38 × 43 cm dans le droit-fil et deux anses de 65 cm.\nPréparer les ourlets | Sur le haut de chaque rectangle, replie 1 cm puis 3 cm vers l’envers. Marque les plis au fer et pique près du bord intérieur.\nFixer les anses | Sur l’envers, centre chaque extrémité à 10 cm du bord latéral. Replie le bout sur 1 cm, épingle sur l’ourlet et pique un carré avec une croix. Vérifie que la sangle reste à plat.\nAssembler le cabas | Place les faces endroit contre endroit. Pique les côtés et le fond à 1 cm, avec un point d’arrêt aux extrémités. Surfile les bords ensemble.\nSoigner les finitions | Retourne ton cabas, forme les angles et repasse les coutures. Vérifie la solidité de chaque anse.'],
 ['haut','Blouse Poppy',2,1,150,'Taille à préciser','Coton léger | 150 | cm\nBoutons | 4 | pièce','Préparer la blouse | Ajoute un patron de blouse à ta taille dans la fiche avant la coupe.\nAssembler les pièces | Suis les repères et les valeurs de couture du patron choisi pour les épaules, les manches et les côtés.\nTerminer la blouse | Ajuste la longueur après essayage, puis termine les ourlets et la fermeture.'],
 ['trousse','Trousse lilas',3,0,45,'20 × 12 cm','Coton | 30 | cm\nFermeture de 20 cm | 1 | pièce','Couper la toile | Coupe deux rectangles de 22 × 14 cm. Surfile les bords.\nPoser le zip | Pose le zip endroit contre endroit sur un grand bord. Pique au pied à fermeture, retourne et surpique. Répète sur l’autre côté du zip.\nFermer la trousse | Ouvre le zip à moitié. Assemble les trois autres côtés endroit contre endroit à 1 cm. Dégarnis les angles, puis retourne.'],
 ['coussin','Coussin Daisy',4,0,40,'40 × 40 cm','Coton | 50 | cm\nCoussin 40 cm | 1 | pièce','Couper les pièces | Coupe un carré de 42 cm et deux dos de 42 × 28 cm.\nOurler les dos | Sur un côté de 42 cm de chaque dos, fais un double repli de 1 cm puis pique.\nAssembler la housse | Place les dos sur le devant, endroit contre endroit, ourlets superposés au centre. Couds le tour à 1 cm. Surfile, retourne et insère le coussin.'],
 ['bavoir','Bavoir nuage',5,0,35,'À préciser','Éponge | 35 | cm','Préparer le gabarit | Ajoute un gabarit de bavoir à la fiche. Reporte-le sur le coton et l’éponge en vérifiant les marges.\nAssembler | Épingle les tissus endroit contre endroit et couds en laissant une ouverture.\nRetourner | Crante les courbes, retourne puis surpique pour fermer l’ouverture.'],
 ['doudou','Doudou ourson',6,1,120,'Décoration','Polaire | 40 | cm','Préparer la forme | Dessine la silhouette de ton ourson sur papier et reporte-la deux fois en miroir sur le tissu avec une marge de 1 cm.\nCoudre | Brode le visage. Assemble endroit contre endroit à 1 cm en gardant une ouverture.\nRembourrer | Crante les courbes et retourne. Garnis de ouate puis ferme au point invisible.']
 ].map(([art,name,cat,level,min,size,materials,steps],i)=>({id:uid(),art,name,yardage:i===0?'Unique | 110 | 50\nUnique | 140 | 50':'',cat:cats[cat],level:levels[level],min,size,materials,steps:parseSteps(steps),fav:i===1,color:i,created:Date.now()-i,versions:[],docs:[],sample:true,margin:'1 cm inclus',description:i===0?'Cabas plat en toile, sans doublure. Prototype à tester.':"Fiche d’exemple modifiable, sans PDF.",cut:i===0?'Deux rectangles de 38 × 43 cm côte à côte sur une laize de 110 cm, droit-fil parallèle aux 43 cm. Deux sangles de 65 cm. Repli de 1 puis 3 cm en haut.':''}))
 const demo=project(patterns[0]);demo.i=2;demo.demo=true
 return {patterns:empty?[]:patterns,projects:empty?[]:[demo],stock:[],profiles:[],shopping:[],prefs:{unit:'cm',paper:'A4',margin:'1 cm',reminders:true},created:Date.now()}
}
function parseSteps(s){return s.split('\n').filter(l=>l.trim()).map((l,i)=>{const [t,...b]=l.split('|');return {title:b.length?t.trim():'Étape '+(i+1),text:b.length?b.join('|').trim():t.trim()}})}
function project(p){return {id:uid(),pid:p.id,name:p.name,source:{...p,versions:[]},status:'En cours',i:0,notes:{},pics:[],checked:{},spent:0,start:today(),updated:Date.now(),cost:0}}
let db,d,filter={},q='',category='Tous',fav=false,arch=false,route,key,pat,pr,step,wake
const get=(ls,id)=>ls.find(p=>p.id===id)
function save(data=d){return new Promise((ok,no)=>{const tx=db.transaction('atelier','readwrite');tx.oncomplete=ok;tx.onabort=()=>no(tx.error||Error('Échec de l’enregistrement'));tx.objectStore('atelier').put(data,'data')})}
const req=indexedDB.open('canette-atelier',1)
req.onupgradeneeded=()=>req.result.createObjectStore('atelier')
req.onerror=()=>main.textContent='Stockage local indisponible. Autorise les données de site puis recharge Canette.'
req.onsuccess=()=>{db=req.result;const read=db.transaction('atelier').objectStore('atelier').get('data');read.onsuccess=async()=>{d=read.result||fresh();if(!read.result)await save();render()}}
function go(s){dialog.close();if(location.hash==='#'+s)render();else location.hash=s}
onhashchange=()=>{dialog.close();render();window.scrollTo(0,0)}
const cover=p=>picture(p.photo,p.name)||garment(p.art||['','cabas','haut','trousse','coussin','bavoir','doudou'][cats.indexOf(p.cat)])
const bg=p=>colors[p.color]||colors[0]
const heart=p=>B('fav:'+p.id,I('heart',19,p.fav?'#ff648b':'none'),'round fav',p.fav?'Retirer des favoris':'Ajouter aux favoris')
function card(p){return `<article class="card">${B('detail:'+p.id,`<span class="cover" style="background:${bg(p)}">${cover(p)}</span><span class="cardbody"><strong>${esc(p.name)}</strong><span class="meta">${tag(esc(p.level),levels.indexOf(p.level)===0?'mint':p.level==='Avancé'?'pink':'yellow')}${I('clock',15)} ${time(p.min)}</span></span>`,'cardlink')}${heart(p)}</article>`}
function hero(p){return `<section class="hero"><div class="heroArt"><svg class="stitches" viewBox="0 0 540 240" fill="none" stroke="#191619" stroke-width="2.4"><path d="M-25 225C96 204 18 105 93 132S8 233 76 47M361 155C453 207 513 214 479 170S402 241 575 210" stroke-dasharray="7 7"/><path d="M45 75 119 6Q129 6 120 17Z" fill="#fffbed"/><path d="M107 20l10-9"/></svg>${cover(p.source)}</div><div class="heroText">${tag('<i class="dot"></i> En cours','mint')}<h2>${esc(p.name)}</h2><p>Étape ${p.i+1} sur ${p.source.steps.length}<span class="stepName">${esc(p.source.steps[p.i].title)}</span></p>${B('cook:'+p.id,'Reprendre '+I('next',19),'btn dark')}</div></section>`}
const empty=(title,action='add',label='Ajouter un patron')=>`<div class="stack empty">${drawing(daisy(120,100,3,'#ff95c7'))}<h3>${title}</h3>${B(action,label,'btn yellow')}</div>`
function list(){const norm=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 let ls=d.patterns.filter(p=>!!p.arch===arch&&(!fav||p.fav)&&(category==='Tous'||p.cat===category)&&norm([p.name,p.cat,p.description,p.keywords].join(' ')).includes(norm(q))&&(!levels.includes(filter.level)||p.level===filter.level)&&(!+filter.max||p.min<=+filter.max)&&(!statuses.includes(filter.status)||d.projects.some(j=>j.pid===p.id&&j.status===filter.status)||(filter.status==='À faire'&&!d.projects.some(j=>j.pid===p.id))))
 ls.sort((a,b)=>filter.sort==='Nom A–Z'?a.name.localeCompare(b.name,'fr'):filter.sort==='Difficulté'?levels.indexOf(a.level)-levels.indexOf(b.level):filter.sort==='Durée'?a.min-b.min:b.created-a.created)
 $('#cards').innerHTML=ls.length?'<div class="grid">'+ls.map(card).join('')+'</div>':d.patterns.length?empty('Aucun patron trouvé','clear','Réinitialiser les filtres'):empty('Ta bibliothèque est prête')
}
function home(){
 const active=d.projects.filter(j=>j.status==='En cours'&&j.source.steps[j.i]).sort((a,b)=>b.updated-a.updated)[0]
 main.innerHTML=(active&&!fav&&!arch?hero(active):'')+`<div class="headline"><h1>${arch?'Archives':fav?'Mes favoris':'Mes patrons'}</h1><label class="search">${I('search')}<input type="search" id="query" placeholder="Rechercher…" aria-label="Rechercher un patron" value="${esc(q)}"></label>${B('filters',I('filter',18)+'Filtres','btn '+(Object.keys(filter).length||arch?'pink':''))}</div><div class="categories">${cats.map((c,i)=>B('cat:'+i,I(['grid','bag','shirt','cut','home','baby','star'][i],16)+c,'chip '+(category===c?'active':''))).join('')}</div><div id="cards"></div>`
 list();$('#query').oninput=e=>{q=e.target.value;list()}
 if(d.prefs.reminders&&Date.now()-(d.lastSave||d.created)>7*864e5)main.insertAdjacentHTML('afterbegin',B('backup','Pense à sauvegarder ton atelier →','btn pink stretch title'))
}
function render(){
 if(!d)return
 ;[route,key]=(location.hash.slice(1)||'home').split(':')
 pat=get(d.patterns,key);pr=get(d.projects,key);step=pr?.source.steps[pr.i]
 if((route==='detail'&&!pat)||(['cook','work'].includes(route)&&!pr))return go('home')
 if(route==='cook'&&!step)return go('work:'+key)
 document.documentElement.classList.toggle('big',!!d.prefs.big)
 header.innerHTML=B('home','<img src="bobine.svg" alt="">Canette','brand')+'<div class="row">'+B('favorites',I('heart',21,fav?'#ff6892':'none'),'round '+(fav?'pink':''),'Favoris')+R('settings','gear','Réglages')+'</div>'
 const tabs=['home','projects','add','stock','settings']
 nav.innerHTML=tabs.map((a,i)=>B(a,'<span>'+I(['home','cut','plus','box','gear'][i],i===2?27:22)+'</span>'+['Accueil','Projets','Ajouter','Stock','Réglages'][i],(a===(route==='work'?'projects':route==='detail'?'home':route)?'on ':'')+(i===2?'add':''))).join('')
 nav.style.display=header.style.display=route==='cook'?'none':'flex'
 main.className=route==='home'?'':'narrow stack'
 if(route!=='cook')release()
 ;({home,detail,add,projects,work,cook,stock,settings}[route]||home)()
 tick()
}
function filters(){modal('Filtrer et trier',form('filters',S('level','Difficulté',['Toutes',...levels],filter.level)+S('status','Avancement',['Tous',...statuses],filter.status)+F('max','Durée maximale en minutes',filter.max,'number','min="1"')+S('sort','Trier par',["Date d’ajout","Nom A–Z","Difficulté","Durée"],filter.sort)+check('arch','Afficher les archives uniquement',arch),'Appliquer')+B('clear','Tout réinitialiser'))}
function add(){main.innerHTML='<h1 class="title">Ajouter un patron</h1><section class="panel">'+opts('import','box','Importer un ZIP')+opts('new','edit','Créer une fiche')+opts('pdf','plus','Ajouter un PDF')+'</section><p>Les patrons et leurs fichiers restent sur cet appareil. Pense à exporter ta bibliothèque dans Réglages.</p>'}
function lengthUnit(n){return d.prefs.unit==='pouces'?(n/2.54).toLocaleString('fr-FR',{maximumFractionDigits:2})+' pouces':n.toLocaleString('fr-FR')+' cm'}
function dimensions(value){return d.prefs.unit==='pouces'?String(value).replace(/(\d+(?:[.,]\d+)?(?:\s*[x×]\s*\d+(?:[.,]\d+)?)*)\s*cm\b/gi,(_,nums)=>nums.split(/[x×]/).map(s=>lengthUnit(+s.trim().replace(',','.')).replace(' pouces','')).join(' × ')+' pouces'):value}
function yardages(p){return String(p.yardage||'').split('\n').map(l=>{let [size,w,n]=l.split('|');return {label:size+' · '+lengthUnit(+w),n:+n,w:+w}}).filter(o=>o.n>0&&o.w>0)}
function detail(){const p=pat,js=d.projects.filter(j=>j.pid===key)
 main.innerHTML=topbar(p.cat,'home',heart(p)+R('manage','more','Gérer le patron'))+`<div class="pic" style="background:${bg(p)}">${cover(p)}${R('zoom','zoom','Agrandir')}</div><h1>${esc(p.name)}</h1><div class="actions">${tag(esc(p.level),'mint')}${tag(I('clock',15)+time(p.min),'yellow')}${tag(esc(dimensions(p.size||'Taille libre')),'lilac')}</div><p>${esc(p.description)}</p>${B('start',I('plus')+(js.length?'Nouvelle réalisation':'Commencer la couture'),'btn yellow')}${js.map(projectRow).join('')}<section class="panel stack"><h3>Coupe et dimensions</h3><p>Marges · ${esc(dimensions(p.margin||'Non précisées'))}\n${esc(p.cut)}</p>${B('print',I('edit')+'Patron et impression')}</section><section class="panel stack"><h3>Fournitures</h3>${materials(p)}${p.yardage?B('fabric','Calculer le métrage'):''}</section>${B('edit','Modifier la fiche')}`
}
function manage(){modal('Gérer ce patron',opts('edit','edit','Modifier')+opts('copy','plus','Dupliquer')+opts('versions','clock','Historique des versions')+opts('archive','box',pat.arch?'Désarchiver':'Archiver')+opts('export','next','Exporter le ZIP')+opts('delete','x','Supprimer'))}
const upload=(name,label,accept='image/*',multi=false)=>F(name,label,'','file','accept="'+accept+'" '+(multi?'multiple':''))
function editor(p={},pdf=false){
 modal(p.id?'Modifier le patron':'Nouveau patron',form('pattern',F('name','Nom du patron',p.name,'text','required maxlength="100"')+(pdf?upload('pdf','Patron PDF','.pdf'): '')+upload('photo','Image de couverture')+S('cat','Catégorie',cats.slice(1),p.cat)+T('description','Description',p.description)+F('keywords','Mots-clés',p.keywords)+S('level','Niveau',levels,p.level)+F('min','Durée en minutes',p.min||60,'number','min="1" required')+F('size','Tailles ou dimensions finales',p.size)+F('margin','Marges de couture',p.margin||d.prefs.margin)+T('cut','Liste des pièces et plan de coupe',p.cut)+T('yardage','Métrage par ligne (taille | laize en cm | longueur en cm)',p.yardage)+T('materials','Fournitures · une par ligne (nom | quantité | unité)',p.materials)+T('steps','Étapes · une par ligne (titre | explication)',p.steps?.map(s=>s.title+' | '+s.text).join('\n'))+upload('illus','Images des étapes dans l’ordre','image/*',true)+(!pdf?upload('pdf','Ajouter un PDF','.pdf'):'')+S('paper','Format du PDF',['A4','A3'],d.prefs.paper)+F('pdfsize','Taille associée au PDF',p.size||'Unique')+(p.docs||[]).map((doc,i)=>check('drop'+i,'Retirer le PDF '+doc.name)).join('')))
}
function printDocs(){const p=pat,docs=[...p.docs]
 if(p.art==='cabas'&&(p.sample||p.builtin))for(let paper of ['A4','A3'])docs.push({name:'Cabas fleuri',paper,size:'Unique',src:'cabas-'+paper+'.pdf'})
 docs.sort((a,b)=>Number(b.paper===d.prefs.paper)-Number(a.paper===d.prefs.paper))
 modal('Patron et impression','<p>Choisis ta taille et ton papier. Dans le lecteur PDF, imprime à 100 % sans ajustement. Vérifie le carré de 5 × 5 cm avant d’assembler les feuilles selon les repères du fichier.</p>'+docs.map(o=>`<a class="btn yellow" target="_blank" rel="noopener" href="${o.src?.startsWith('data:application/pdf;base64,')?URL.createObjectURL(dataBlob(o.src)):['cabas-A4.pdf','cabas-A3.pdf'].includes(o.src)?o.src:'#'}">${esc(o.paper+' · '+o.size+' · '+o.name)} ${I('next')}</a>`).join('')+(docs.length?'':'<p>Aucun PDF joint à cette fiche.</p>')+B('edit','Ajouter un PDF'))}
function fromFile(file){if(!file?.size)return Promise.resolve('');return new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>{let s=f.result;if(!imgSrc(s)&&!s.startsWith('data:application/pdf;base64,'))return no(Error('Utilise un PDF ou une image JPEG, PNG ou WebP.'));ok(s)};f.onerror=no;f.readAsDataURL(file)})}
function dataBlob(s){return new Blob([Uint8Array.from(atob(s.split(',')[1]),ch=>ch.charCodeAt(0))],{type:s.slice(5,s.indexOf(';'))})}

function percent(j){return j.status==='Terminé'?100:Math.round(100*j.i/(j.source.steps.length||1))}
function projectRow(j){return B('work:'+j.id,`<span class="thumb" style="background:${bg(j.source)}">${cover(j.source)}</span><span class="grow">${esc(j.name)}<small>${esc(j.status)} · ${percent(j)} %${j.demo?' · Exemple':''}</small><span class="track"><i style="width:${percent(j)}%"></i></span></span>${I('next')}`,'project')}
function projects(){main.innerHTML=(d.prefs.reminders&&d.projects.some(j=>j.status==='En pause')?'<p>'+d.projects.filter(j=>j.status==='En pause').length+' projet(s) en pause à reprendre.</p>':'')+'<h1 class="title">Mes réalisations</h1>'+ (d.projects.length?statuses.map(s=>{const ls=d.projects.filter(j=>j.status===s);return ls.length?'<h3>'+s+'</h3>'+ls.map(projectRow).join(''):''}).join(''):empty('Crée une réalisation depuis un patron','home','Voir les patrons'))+B('home','Choisir un patron','btn yellow')}
const elapsed=j=>j.spent+(j.running?(Date.now()-j.running)/1000:0)
function pause(j){j.spent=elapsed(j);delete j.running}
function sessionButton(){return B('session',I(pr.running?'pause':'play',16)+'<span id="elapsed">'+clock(elapsed(pr))+'</span>','btn '+(pr.running?'pink':''),pr.running?'Arrêter le chronomètre':'Chronométrer la séance')}
function work(){const j=pr
 main.innerHTML=topbar('Réalisation','projects',R('delProject','x','Supprimer la réalisation'))+'<h1>'+esc(j.name)+'</h1><div class="between">'+tag(esc(j.status)+' · '+percent(j)+' %','mint')+sessionButton()+'</div>'+(j.source.steps.length?B('cook:'+key,j.status==='Terminé'?'Revoir la couture':"Ouvrir le mode couture "+I('next'),'btn yellow'):'<p>Cette version du patron n’a pas d’étapes. Ajoute-les à la fiche avant de démarrer une autre réalisation.</p>')+
 '<section class="panel stack">'+form('work',F('name','Nom de la réalisation',j.name,'text','required')+S('status','Statut',statuses,j.status)+F('size','Taille ou profil de mesures',j.size)+F('start','Début',j.start,'date')+F('end','Fin',j.end,'date')+F('cost','Coût réel (€)',j.cost,'number','min="0" step="0.01"')+S('rating','Évaluation',['Non notée','1 ★','2 ★','3 ★','4 ★','5 ★'],j.rating)+T('journal','Journal de couture',j.journal)+upload('photos','Ajouter des photos','image/*',true))+'</section><h2>Album photo</h2>'+album(j.pics)+Object.entries(j.notes).map(([i,n])=>n?'<p>Étape '+(+i+1)+' · '+esc(n)+'</p>':'').join('')+B('materials','Fournitures et stock')+(get(d.patterns,j.pid)?B('detail:'+j.pid,'Ouvrir le patron actuel'):'')
}
function album(arr){return arr.length?'<div class="album">'+arr.map(o=>B('view:'+pr.pics.indexOf(o),picture(o.src,'Photo de la réalisation'),'','Agrandir la photo')).join('')+'</div>':'<small>Aucune photo pour le moment.</small>'}
function stepPic(){return picture(step.image,step.title)||(pr.source.sample?diagram(pr.source.art,pr.i,pr.source.steps.length):cover(pr.source))}
function arc(j){
 const path="M12 108 C42 -18 278 -18 308 108",v=percent(j)
 return `<section class="arc"><svg viewBox="0 0 320 118" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" stroke="#31846b" stroke-width="10" stroke-dasharray="2 12" stroke-linecap="round" fill="none"/><path d="${path}" pathLength="100" stroke="#191619" stroke-width="14" stroke-dasharray="${v} 101" stroke-linecap="round" fill="none"/><path id="progress" d="${path}" pathLength="100" stroke="#ffda4f" stroke-width="9" stroke-dasharray="${v} 101" stroke-linecap="round" fill="none"/><circle id="bead" r="10" fill="#ff91c7" stroke="#191619" stroke-width="3"/></svg><strong>${v} %</strong><div class="control">${j.i?R('previous','back','Étape précédente'):'<span style="width:44px"></span>'}${B(j.status==='Terminé'?'work:'+key:'forward',j.status==='Terminé'?'Voir le projet':j.i===j.source.steps.length-1?'Terminer '+I('check'):'Étape suivante '+I('next',16),'btn yellow')}${R('steps','grid','Toutes les étapes')}</div></section>`
}
function cook(){const j=pr
 main.innerHTML=`<article class="cook stack">${topbar(j.name,'work:'+key,tag('Étape '+(j.i+1)+' / '+j.source.steps.length,'pink'))}<div class="pic" style="background:${bg(j.source)}">${stepPic()}${R('zoom','zoom','Zoom sur l’illustration')}</div><h1>${esc(step.title)}</h1><p>${esc(step.text)}</p><div class="cookTools">${['timer','note','photos','materials','wake'].map((a,i)=>B(a,I(['clock','edit','photo','box','star'][i],22)+['Minuteur','Notes','Photos','Matériel',wake?'Écran actif':'Écran'][i])).join('')}</div>${arc(j)}<div class="between">${sessionButton()}<small id="countdown">${j.demo?'Projet d’exemple':'Progression enregistrée'}</small></div></article>`
 const path=$('#progress'),point=path.getPointAtLength(path.getTotalLength()*percent(j)/100)
 $('#bead').setAttribute('cx',point.x);$('#bead').setAttribute('cy',point.y)
}
function release(){wake?.release();wake=null}
function tick(){
 if(!d)return
 const c=$('#elapsed');if(c&&pr)c.textContent=clock(elapsed(pr))
 d.projects.forEach(j=>{if(!j.until)return
 const left=Math.ceil((j.until-Date.now())/1000)
 if(j===pr)for(let k of ['#countdown','#remaining'])if($(k))$(k).textContent=left>0?'Minuteur '+clock(left):'Temps écoulé !'
 if(left<=0){delete j.until;toast('Minuteur terminé · '+j.name);save().catch(fail);navigator.vibrate?.([150,100,150])}
 })
}
setInterval(tick,500)
function lines(p){return (p.materials||'').split('\n').filter(Boolean).map(l=>{let [name,n,u]=l.split('|').map(v=>v.trim());return {name,n:Math.max(0,Number(n)||1),u:u||'pièce'}})}
function match(m){return d.stock.find(s=>s.name.toLowerCase()===m.name.toLowerCase()&&s.u===m.u)}
function materials(p,j){
 let sum=0,unknown=0
 const rows=lines(p).map((m,i)=>{const s=match(m);if(s)sum+=+s.price*m.n;else unknown++
 let t=m.name+' · '+m.n+' '+m.u
 return '<div class="stack compact">'+(j?check('check'+i,t,j.checked[i],'supply:'+i):'<p>'+esc(t)+'</p>')+'<small>'+ (s?'En stock · '+s.n+' '+esc(s.u):'Aucun stock associé')+'</small></div>'}).join('')
 return rows?rows+'<p>Coût estimé · '+euro(sum)+(unknown?' (hors '+unknown+' article(s) sans prix)':'')+'</p>':'<p>Aucune fourniture renseignée.</p>'
}
function stock(){main.innerHTML='<div class="between title"><h1>Mon stock</h1>'+B('newStock',I('plus')+'Ajouter','btn yellow')+'</div>'+d.stock.map(s=>B('item:'+s.id,'<span class="thumb mint">'+(picture(s.photo)||I('box',33))+'</span><span class="grow">'+esc(s.name)+'<small>'+s.n+' '+esc(s.u)+' · '+euro(s.price)+' / '+esc(s.u)+'</small></span>'+I('edit'),'project')).join('')+(!d.stock.length?'<p>Ajoute tes tissus et accessoires avec leurs quantités et prix pour estimer le coût de chaque patron.</p>':'')+'<section class="stack panel"><h2>Liste de courses</h2>'+d.shopping.map((s,i)=>'<div class="between">'+check('shop'+i,s.name,s.done,'shop:'+i)+R('removeShop:'+i,'x','Retirer')+'</div>').join('')+form('shopping',F('name','Article et quantité','','text','required'),'Ajouter à la liste')+'</section>'}
function stockForm(s={}){modal('Fourniture',form('stock',F('id','',s.id,'hidden')+F('name','Nom',s.name,'text','required')+F('n','Quantité',s.n,'number','min="0" step="any" required')+F('u','Unité (cm, pièce, bobine…)',s.u||'cm','text','required')+F('price','Prix par unité en €',s.price||0,'number','min="0" step="any"')+F('info','Matière, couleur et laize',s.info)+upload('photo','Photo'))+(s.id?B('delStock:'+s.id,'Supprimer','btn danger'):''))}
function settings(){main.innerHTML='<h1 class="title">Réglages</h1><section class="panel">'+opts('preferences','filter','Préférences et lecture')+opts('profiles','shirt','Profils de mensurations')+opts('machine','cut','Machine à coudre')+opts('archives','box','Patrons archivés')+'</section><section class="panel stack"><h2>Données locales</h2><p>Environ '+(new Blob([JSON.stringify(d)]).size/1048576).toFixed(2)+' Mo de données personnelles sur cet appareil.</p><small>Dernier export complet · '+(d.lastSave?new Date(d.lastSave).toLocaleDateString('fr-FR'):'Aucun')+'</small>'+B('backup','Sauvegarder en ZIP','btn mint')+B('restore','Restaurer une sauvegarde')+'<small>Enregistre le ZIP dans Fichiers, hors de l’application. Les sauvegardes ne sont pas chiffrées.</small></section>'+B('samples','Retirer les exemples')+B('reset','Réinitialiser Canette','btn danger')+'<small>Canette · Version 1.0 · Sans compte ni synchronisation</small>'}
function profiles(){modal('Mensurations',d.profiles.map(o=>opts('profile:'+o.id,'shirt',o.name)).join('')+B('profile','Créer un profil','btn yellow'))}
function profile(o={}){modal('Profil',form('profile',F('id','',o.id,'hidden')+F('name','Prénom ou nom du profil',o.name,'text','required')+S('units','Unité',['cm','pouces'],o.units||d.prefs.unit)+['Poitrine','Taille','Hanches','Stature','Entrejambe'].map((t,i)=>F('v'+i,t,o['v'+i],'number','min="0" step="0.01"')).join('')+T('notes','Autres mesures',o.notes))+(o.id?B('delProfile:'+o.id,'Supprimer le profil','btn danger'):''))}

async function commit(msg='',to=''){await save();dialog.close();if(to)go(to);else render();if(msg)toast(msg)}
async function action(a){
 const [op,id]=a.split(':'),j=pr,p=pat
 switch(op){
 case 'close':return dialog.close()
 case 'home':case 'clear':q='';fav=false;arch=false;category='Tous';filter={};return go('home')
 case 'favorites':fav=!fav;arch=false;category='Tous';q='';return go('home')
 case 'archives':arch=true;fav=false;category='Tous';filter={};q='';return go('home')
 case 'cat':category=cats[id];document.querySelectorAll('.chip').forEach((el,i)=>el.classList.toggle('active',i===+id));return list()
 case 'filters':return filters()
 case 'fav':{const item=get(d.patterns,id);item.fav=!item.fav;return commit()}
 case 'new':return editor()
 case 'pdf':return editor({},true)
 case 'edit':return editor(p)
 case 'manage':return manage()
 case 'print':return printDocs()
 case 'fabric':{const rows=yardages(p);if(!rows.length)throw Error('Indique les métrages dans la fiche.');return modal('Besoin en tissu',form('yardage',S('row','Taille et laize',rows.map(o=>o.label))+F('qty','Nombre de réalisations',1,'number','min="1" required'),'Calculer')+'<p id="result">Calcul selon les métrages renseignés dans la fiche.</p>')}
 case 'copy':{const c=structuredClone(p);Object.assign(c,{id:uid(),name:p.name+' (copie)',arch:false,versions:[],created:Date.now(),sample:false});if(p.sample&&p.art==='cabas')c.builtin=true;d.patterns.unshift(c);return commit('Copie créée','detail:'+c.id)}
 case 'archive':p.arch=!p.arch;return commit('Patron '+(p.arch?'archivé':'désarchivé'),'home')
 case 'delete':if(confirm('Supprimer ce patron et ses versions ? Les réalisations seront conservées.')){d.patterns=d.patterns.filter(o=>o!==p);return commit('Patron supprimé','home')}return
 case 'versions':return modal('Anciennes versions',p.versions.length?p.versions.map((v,i)=>opts('version:'+i,'clock',v.name+' · '+new Date(v.saved).toLocaleString('fr-FR'))).join(''):'<p>La première modification créera une version.</p>')
 case 'version':if(confirm('Revenir à cette version ?')){const v=p.versions[id];Object.assign(p,v,{versions:[{...p,versions:[],saved:Date.now()},...p.versions.filter(o=>o!==v)]});return commit('Version restaurée')}return
 case 'start':return modal('Nouvelle réalisation',form('start',F('name','Nom du projet',p.name,'text','required')+F('size','Taille ou dimensions',p.size)+S('person','Mensurations',['Sans profil',...d.profiles.map(o=>o.name)])+S('status','Statut',['En cours','À faire']),'Créer la réalisation'))
 case 'delProject':if(confirm('Supprimer cette réalisation avec ses photos et son journal ?')){d.projects=d.projects.filter(o=>o!==j);return commit('Réalisation supprimée','projects')}return
 case 'zoom':return modal('Illustration','<div class="zoom">'+(j?stepPic():cover(p))+'</div><small>Fais glisser l’image pour l’explorer.</small>')
 case 'view':return modal('Photo',picture(j.pics[id].src).replace('<img','<img style="max-width:100%"')+B('delPhoto:'+id,'Retirer la photo'))
 case 'delPhoto':if(confirm('Retirer cette photo ?')){j.pics.splice(+id,1);return commit()}return
 case 'session':if(j.running)pause(j);else j.running=Date.now();await save();if(route==='work'){const b=$('#elapsed').parentElement;b.outerHTML=sessionButton();return}return render()
 case 'steps':return modal('Étapes',j.source.steps.map((s,i)=>opts('jump:'+i,i<j.i||j.status==='Terminé'?'check':'next',(i+1)+'. '+s.title)).join('')+'<small>La sélection modifie le point de reprise.</small>')
 case 'previous':case 'jump':case 'forward':
 j.updated=Date.now()
 if(op==='forward'&&j.i===j.source.steps.length-1){j.status='Terminé';j.end=today();pause(j);delete j.until;return commit('Bravo, réalisation terminée !')}
 j.i=op==='jump'?+id:op==='forward'?j.i+1:Math.max(0,j.i-1);j.status='En cours';j.end='';window.scrollTo(0,0);return commit()
 case 'timer':return modal('Minuteur','<p id="remaining">Le rappel fonctionne quand Canette est ouvert.</p>'+form('timer',F('minutes','Minutes',5,'number','min="0.1" max="1440" step="0.1" required'),'Lancer')+(j.until?B('stopTimer','Arrêter'):''))
 case 'stopTimer':delete j.until;return commit()
 case 'note':return modal('Étape '+(j.i+1),form('note',T('text','Ma note',j.notes[j.i])))
 case 'photos':return modal('Étape '+(j.i+1),album(j.pics.filter(o=>o.i===j.i))+form('photos',upload('photos','Photo de cette étape','image/*',true),'Ajouter à l’album'))
 case 'wake':if(wake){release();render();return}
 try{wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',e=>{if(wake===e.target){wake=null;render()}});render();toast('Écran maintenu allumé')}catch{toast('Maintien de l’écran indisponible sur cet appareil')}return
 case 'materials':return modal('Préparation',materials(j.source,j)+'<small>Les fournitures sont associées par nom et unité identiques.</small>'+B('missing','Ajouter les manques aux courses')+B('deduct',j.used?'Stock déjà déduit':'Déduire du stock','btn yellow'))
 case 'missing':{let count=0;lines(j.source).forEach((m,i)=>{const n=m.n-(match(m)?.n||0),name=m.name+' · '+n+' '+m.u;if(n>0&&!j.checked[i]&&!d.shopping.some(o=>o.name===name&&!o.done)){d.shopping.push({name});count++}});return commit(count?count+' article(s) ajouté(s)':'Rien à ajouter')}
 case 'deduct':{if(j.used)return modal('Déjà déduit','<p>Les quantités ont déjà été retirées pour cette réalisation.</p>')
 const amounts=new Map();for(let m of lines(j.source)){let s=match(m);if(!s)continue;amounts.set(s,(amounts.get(s)||0)+m.n)}
 if(!amounts.size||[...amounts].some(([s,n])=>n>s.n))return modal('Stock insuffisant','<p>Vérifie les noms, unités et quantités dans Stock. Aucune déduction effectuée.</p>')
 if(confirm('Déduire les articles associés ?\n'+[...amounts].map(([s,n])=>s.name+' · '+n+' '+s.u).join('\n'))){amounts.forEach((v,s)=>s.n-=v);j.used=true;return commit('Stock mis à jour')}return}
 case 'item':case 'newStock':return stockForm(get(d.stock,id))
 case 'removeShop':d.shopping.splice(+id,1);return commit()
 case 'preferences':return modal('Préférences',form('prefs',S('unit','Unité par défaut',['cm','pouces'],d.prefs.unit)+S('paper','Papier préféré',['A4','A3'],d.prefs.paper)+F('margin','Marge préférée',d.prefs.margin)+check('reminders','Rappels de sauvegarde',d.prefs.reminders)+check('big','Lecture agrandie',d.prefs.big)))
 case 'machine':return modal('Ma machine',form('machine',F('brand','Marque',d.machine?.brand)+F('model','Modèle',d.machine?.model)+T('needles','Aiguilles',d.machine?.needles)+T('settings','Réglages favoris',d.machine?.settings)))
 case 'profiles':return profiles()
 case 'profile':return profile(get(d.profiles,id))
 case 'delProfile':case 'delStock':if(confirm('Supprimer cette fiche ?')){const l=op==='delProfile'?'profiles':'stock';d[l]=d[l].filter(o=>o.id!==id);return commit()}return
 case 'samples':if(confirm('Retirer les patrons d’exemple non modifiés et le projet de démonstration ?')){d.patterns=d.patterns.filter(o=>!o.sample||o.versions.length);d.projects=d.projects.filter(o=>!o.demo);return commit('Exemples retirés')}return
 case 'reset':if(confirm('Supprimer toutes les données de Canette sur cet appareil ?')&&confirm('Cette opération est définitive. Confirmer l’effacement ?')){await save(fresh(true));location.replace(location.pathname);location.reload()}return
 case 'backup':case 'export':await pack(op==='export'?p:null);if(op==='backup'){d.lastSave=Date.now();await save();render()}return
 case 'import':case 'restore':return modal(op==='import'?'Importer un patron':'Restaurer',form(op,upload('zip','Fichier ZIP','.zip'),'Vérifier le ZIP'))
 case 'apply':return applyImport(id)
 default:return go(a)
 }
}
async function submit(f){
 const fd=new FormData(f),v=Object.fromEntries(fd),op=f.dataset.form
 const photos=async()=>{for(const file of fd.getAll('photos'))if(file.size)pr.pics.push({src:await fromFile(file),i:op==='photos'?pr.i:null})}
 switch(op){
 case 'yardage':{const row=yardages(pat).find(r=>r.label===v.row);$('#result').textContent='Prévoir '+lengthUnit(row.n*Number(v.qty))+' de tissu au total.';return}
 case 'filters':arch=!!v.arch;filter=v;dialog.close();return render()
 case 'pattern':{
 let old=pat||{id:uid(),created:Date.now(),docs:[],versions:[],color:cats.indexOf(v.cat)-1},docs=old.docs.filter((o,i)=>!v['drop'+i])
 if(v.pdf.size)docs.push({name:v.pdf.name,src:await fromFile(v.pdf),size:v.pdfsize,paper:v.paper})
 const steps=parseSteps(v.steps),imgs=fd.getAll('illus')
 for(let [i,s] of steps.entries())s.image=await fromFile(imgs[i])||old.steps?.[i]?.image||''
 const item={...old,steps,docs,photo:await fromFile(v.photo)||old.photo||'',min:+v.min}
 for(let k of ['name','cat','description','keywords','level','size','margin','cut','materials','yardage'])item[k]=v[k].trim()
 if(!item.name)throw Error('Indique le nom du patron.')
 if(pat){item.versions=[{...pat,saved:Date.now(),versions:[]},...pat.versions];Object.assign(pat,item)}else d.patterns.unshift(item)
 return commit('Patron enregistré','detail:'+item.id)}
 case 'start':{let o=project(pat);Object.assign(o,v);if(v.person!=='Sans profil')o.size+=' · '+v.person;d.projects.unshift(o);return commit('Réalisation créée',(o.status==='En cours'&&o.source.steps.length?'cook:':'work:')+o.id)}
 case 'work':await photos();delete v.photos;Object.assign(pr,v,{updated:Date.now(),demo:false});if(pr.status!=='En cours')pause(pr);if(pr.status==='Terminé')pr.end||=today();return commit('Journal enregistré')
 case 'note':pr.notes[pr.i]=v.text;pr.demo=false;break
 case 'photos':await photos();pr.demo=false;break
 case 'timer':pr.until=Date.now()+v.minutes*60000;break
 case 'stock':case 'profile':{const arr=op==='stock'?d.stock:d.profiles,old=get(arr,v.id);if(op==='stock'){v.photo=await fromFile(v.photo)||old?.photo||'';v.n=+v.n;v.price=+v.price}if(old)Object.assign(old,v);else arr.push({...v,id:uid()});break}
 case 'shopping':d.shopping.push(v);break
 case 'prefs':d.prefs={...v,reminders:!!v.reminders,big:!!v.big};break
 case 'machine':d.machine=v;break
 case 'restore':case 'import':return previewZip(v.zip,op)
 }
 return commit('Enregistré')
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)action(b.dataset.a).catch(fail)})
document.addEventListener('submit',e=>{e.preventDefault();const button=e.submitter;if(button)button.disabled=true;submit(e.target).catch(fail).finally(()=>{if(button)button.disabled=false})})
document.addEventListener('change',e=>{const a=e.target.dataset.check;if(!a)return;const [k,i]=a.split(':');if(k==='shop')d.shopping[i].done=e.target.checked;else pr.checked[i]=e.target.checked;save().catch(fail)})
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})

