/* Ver en Mi - planificación local y diaria; no requiere conexión ni cuenta. */
(() => {
'use strict';
const el=id=>document.getElementById(id);
const read=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value===null?fallback:value}catch(_){return fallback}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(_){alert('No se pudieron guardar tus cambios en este dispositivo. Revisá el espacio disponible o los permisos de almacenamiento.');return false}};
const safe=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const dateKey=(date)=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const dayNumber=d=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
const mod=(n,m)=>((n%m)+m)%m;
const formatDate=d=>new Intl.DateTimeFormat('es-AR',{weekday:'long',day:'numeric',month:'long'}).format(d);
const today=()=>new Date();
const breakfasts=[
'Avena cocida con leche o bebida vegetal, banana y canela','Tostadas integrales con huevo revuelto y mandarina',
'Yogur natural con avena y fruta de estación','Pan con queso fresco, tomate y fruta',
'Licuado espeso de banana y leche con tostadas','Tortilla sencilla de huevo y espinaca con pan',
'Pan con pasta de maní o queso untable y pera','Avena remojada con manzana y yogur',
'Tostadas con ricota y fruta de estación','Sándwich pequeño de queso y tomate más fruta',
'Yogur natural con durazno y avena','Huevos revueltos con pan y naranja',
'Pan integral con hummus y rodajas de tomate','Avena con leche, pera y semillas opcionales'
];
const snacks=[
'Fruta de estación y yogur natural','Tostadas con queso o hummus','Leche o yogur con banana',
'Mandarina y un puñado pequeño de maní sin sal, si lo tolerás','Pan con ricota y tomate','Yogur y avena',
'Ensalada de frutas sencilla','Tostada con huevo o queso','Manzana y yogur natural',
'Sándwich chico de queso y tomate','Pera con avena y leche','Fruta y pan con hummus',
'Banana y yogur o leche','Tostadas con queso untable y una fruta'
];
const lunches=[
['Guiso de lentejas, arroz y verduras','Guiso de lentejas, arroz y verduras'],
['Arroz con pollo, zanahoria y arvejas','Arroz con garbanzos, zanahoria y arvejas'],
['Tarta de acelga y huevo con ensalada','Tarta de acelga y huevo con ensalada'],
['Fideos con salsa casera de tomate y carne picada magra','Fideos con salsa casera de tomate y lentejas'],
['Polenta con salsa de tomate, verduras y queso','Polenta con salsa de tomate, verduras y queso'],
['Ensalada tibia de papa, huevo, chauchas y tomate','Ensalada tibia de papa, huevo, chauchas y tomate'],
['Guiso suave de porotos con zapallo y arroz','Guiso suave de porotos con zapallo y arroz'],
['Pollo al horno con batata y ensalada','Hamburguesas de garbanzos al horno con batata y ensalada'],
['Tortilla de zapallitos y ensalada de porotos','Tortilla de zapallitos y ensalada de porotos'],
['Arroz salteado con huevo y verduras','Arroz salteado con huevo y verduras'],
['Sándwich completo de pollo, tomate y hojas verdes','Sándwich completo de hummus, huevo, tomate y hojas verdes'],
['Ñoquis con salsa de tomate y ensalada','Ñoquis con salsa de tomate y ensalada'],
['Pastel de papa con carne y verduras','Pastel de papa con lentejas y verduras'],
['Ensalada de garbanzos, huevo, zanahoria y pan','Ensalada de garbanzos, huevo, zanahoria y pan']
];
const dinners=[
['Tortilla de papa y cebolla con ensalada','Tortilla de papa y cebolla con ensalada'],
['Sopa de verduras con pollo desmenuzado y tostadas','Sopa de verduras con porotos y tostadas'],
['Arroz con brócoli, huevo y queso','Arroz con brócoli, huevo y queso'],
['Hamburguesas caseras de carne con verduras asadas','Hamburguesas caseras de lentejas con verduras asadas'],
['Pizza casera con tomate, queso y verduras','Pizza casera con tomate, queso y verduras'],
['Zapallitos rellenos de arroz y pollo','Zapallitos rellenos de arroz y garbanzos'],
['Fideos con verduras salteadas y huevo','Fideos con verduras salteadas y huevo'],
['Milanesas de pollo al horno con puré mixto','Milanesas de berenjena al horno con puré mixto y hummus'],
['Ensalada de lentejas, tomate, papa y huevo','Ensalada de lentejas, tomate, papa y huevo'],
['Tarta de calabaza, cebolla y queso','Tarta de calabaza, cebolla y queso'],
['Salteado de arroz, verduras y pollo','Salteado de arroz, verduras y porotos'],
['Revuelto de zapallitos con huevo y pan','Revuelto de zapallitos con huevo y pan'],
['Fideos con salsa de tomate, atún y verduras','Fideos con salsa de tomate, garbanzos y verduras'],
['Sopa espesa de verduras, papa y legumbres','Sopa espesa de verduras, papa y legumbres']
];
const routines=[
 {title:'Fuerza de piernas',kind:'fuerza',variants:[
  ['Sentarte y levantarte de una silla: {n} veces, sin impulso.','Elevaciones de talones con apoyo: {n} veces.','Pasos laterales junto a una pared: {min} min cómodos.'],
  ['Sentadillas parciales con apoyo: {n} veces.','Puente de glúteos en el suelo, solo si es cómodo: {n} veces.','Marcha de pie a ritmo suave: {min} min.'],
  ['Sentarte lento y levantarte con apoyo: {n} veces.','Elevaciones de talones: {n} veces.','Pasos hacia atrás cortos con apoyo: {n} por lado.'],
  ['Subir y bajar un escalón bajo y estable con apoyo: {n} veces.','Sentarte y levantarte de una silla: {n} veces.','Paso lateral suave: {min} min.']
 ]},
 {title:'Movilidad y postura',kind:'suave',variants:[
  ['Movilidad suave de hombros: {n} círculos.','Girar el tronco suavemente sentado: {n} veces.','Caminar despacio en casa: {min} min.'],
  ['Abrir y cerrar brazos sin dolor: {n} veces.','Movilidad de tobillos sentado: {n} veces.','Caminar al ritmo de una conversación: {min} min.'],
  ['Mover muñecas y codos con suavidad: {n} veces.','Movilidad de cadera junto a una silla: {n} veces.','Respiración pausada: {min} min.'],
  ['Estirar brazos al frente sin dolor: {n} veces.','Balanceo suave de piernas con apoyo: {n} veces.','Paseo tranquilo: {min} min.']
 ]},
 {title:'Caminata y resistencia cómoda',kind:'cardio',variants:[
  ['Caminar a un ritmo que te deje hablar: {min} min.','Marchar sin impacto en el lugar: {min} min.','Movilidad de hombros: {n} veces.'],
  ['Caminata cómoda por casa o vereda segura: {min} min.','Pasos laterales suaves: {min} min.','Movilidad de tobillos: {n} veces.'],
  ['Caminar con pequeñas pausas: {min} min.','Marcha de brazos relajados: {min} min.','Elevar talones con apoyo: {n} veces.'],
  ['Caminar al aire libre si el entorno lo permite: {min} min.','Pasos cortos hacia adelante y atrás: {min} min.','Mover hombros suave: {n} veces.']
 ]},
 {title:'Fuerza de torso',kind:'fuerza',variants:[
  ['Flexiones contra la pared: {n} veces.','Abrir y cerrar brazos sin peso: {n} veces.','Marcha tranquila: {min} min.'],
  ['Empujar suavemente la pared: {n} veces.','Remo de brazos sin carga, llevando codos atrás: {n} veces.','Movilidad de hombros: {n} veces.'],
  ['Flexiones sobre una pared: {n} veces.','Elevar brazos al frente sin carga: {n} veces.','Paso lateral cómodo: {min} min.'],
  ['Flexiones contra pared con buena postura: {n} veces.','Juntar suavemente omóplatos: {n} veces.','Marcha suave: {min} min.']
 ]},
 {title:'Equilibrio y coordinación',kind:'suave',variants:[
  ['Caminar apoyando talón y punta, junto a una pared: {min} min.','Balanceo lateral con manos sobre silla: {n} veces.','Marcha lenta: {min} min.'],
  ['Mantenerse de pie junto a una silla firme, alternando apoyos: {n} veces.','Pasos al costado con apoyo: {n} veces.','Caminar tranquilo: {min} min.'],
  ['Mover el peso entre ambos pies, con apoyo: {n} veces.','Marchar con manos cerca de una silla: {min} min.','Movilidad de tobillos: {n} veces.'],
  ['Caminar en línea imaginaria cerca de una pared: {min} min.','Paso corto hacia atrás con apoyo: {n} veces.','Respiración tranquila: {min} min.']
 ]},
 {title:'Movimiento que disfrutes',kind:'cardio',variants:[
  ['Bailar a ritmo cómodo sin saltos: {min} min.','Caminar en casa o plaza: {min} min.','Movilidad de brazos: {n} veces.'],
  ['Paseo cómodo por un lugar seguro: {min} min.','Marcha suave en casa: {min} min.','Estirar piernas suavemente sin dolor.'],
  ['Caminar con música a un ritmo conversable: {min} min.','Paso lateral coordinado: {min} min.','Movilidad de hombros: {n} veces.'],
  ['Caminata recreativa: {min} min.','Movimientos suaves de brazos y piernas: {n} veces.','Respirar tranquilo y aflojar tensión.']
 ]},
 {title:'Recuperación activa',kind:'descanso',variants:[
  ['Caminar muy suave si tenés ganas: {min} min.','Movilidad de hombros sin dolor: {n} veces.','Descansar y respirar con tranquilidad.'],
  ['Paseo corto y cómodo: {min} min.','Mover tobillos sentado: {n} veces.','Priorizar sueño, agua y recuperación.'],
  ['Marcha suave opcional: {min} min.','Movilidad de manos y brazos: {n} veces.','Escuchar cómo se siente tu cuerpo.'],
  ['Caminata tranquila opcional: {min} min.','Movilidad general suave: {n} veces.','Elegir descanso completo si lo necesitás.']
 ]}
];
const dayIndex=d=>mod(dayNumber(d),28);
const preferences=()=>{
 const profile=read('vf_perfil',{}), p=read('vf_plan_personalizado',null);
 const veg=p? p.alimentacion==='vegetariana':profile.alimentacion==='Vegetariana';
 const budget=p?p.presupuesto==='ajustado':profile.alimentacion==='Económica';
 return {veg,budget,level:read('vem_nivel',p&&p.actividad||'inicial')};
};
// Sugerencias comerciales opcionales, con alternativas caseras.
const productMeals=[["horno","Verduras para horno","Verduras para horno con pollo y arroz","Verduras para horno con garbanzos y arroz"],["mila-berenjena","Milanesas de berenjena","Milanesas de berenjena al horno con arroz, tomate y hummus","Milanesas de berenjena al horno con arroz, tomate y hummus"],["arrollado-zanahoria","Arrollado de zanahoria","Arrollado de zanahoria con ensalada de lentejas y hojas verdes","Arrollado de zanahoria con ensalada de lentejas y hojas verdes"],["tuco","Verduras para tuco","Fideos con tuco de verduras, carne magra y tomate","Fideos con tuco de verduras, lentejas y tomate"],["mix-brocoli","Mix de zapallo y brócoli","Mix de zapallo y brócoli salteado con arroz y huevo","Mix de zapallo y brócoli salteado con arroz y huevo"],["arrollado-acelga","Arrollado de acelga","Arrollado de acelga con paleta y queso, ensalada fresca y pan integral",null],["espinaca","Espinaca lavada y cortada","Tortilla de espinaca con ensalada de tomate y papa hervida","Tortilla de espinaca con ensalada de tomate y papa hervida"],["mila-zapallo","Milanesas de zapallo","Milanesas de zapallo al horno con huevo y ensalada de garbanzos","Milanesas de zapallo al horno con huevo y ensalada de garbanzos"],["mix-zucchini","Mix de zucchini y berenjena","Mix de zucchini y berenjena con pollo y cuscús","Mix de zucchini y berenjena con garbanzos y cuscús"],["arrollado-zapallitos","Arrollado de zapallitos","Arrollado de zapallitos con paleta y queso, ensalada mixta y arroz",null],["batata","Batata en cubos","Batata asada con pescado y ensalada de repollo","Batata asada con porotos y ensalada de repollo"],["ensalada-mixta","Ensalada mixta simple","Ensalada mixta con huevo, lentejas y tostadas integrales","Ensalada mixta con huevo, lentejas y tostadas integrales"],["mix-zanahoria","Mix de zapallitos y zanahoria","Salteado de zapallitos y zanahoria con pollo y arroz","Salteado de zapallitos y zanahoria con huevo y arroz"],["arrollado-papa","Arrollado de papa","Arrollado de papa con paleta y queso, ensalada de tomate y hojas verdes",null],["zapallo","Zapallo en cubos","Sopa de zapallo con lentejas y tostadas","Sopa de zapallo con lentejas y tostadas"],["mix-cebollas","Mix de cebollas","Tortilla de papa con mix de cebollas y ensalada de porotos","Tortilla de papa con mix de cebollas y ensalada de porotos"],["morron","Mix de morrones picados","Arroz con morrones, pollo y arvejas","Arroz con morrones, garbanzos y arvejas"],["mix-zapallitos","Mix de zapallitos","Revuelto de zapallitos, morrón, huevo y cebolla morada con pan integral","Revuelto de zapallitos, morrón, huevo y cebolla morada con pan integral"],["cebolla","Cebolla picada","Guiso de lentejas con cebolla picada, zanahoria y arroz","Guiso de lentejas con cebolla picada, zanahoria y arroz"],["frutas","Ensalada de frutas","Pollo al horno con papas y ensalada verde; ensalada de frutas como postre","Hamburguesas de lentejas con papas y ensalada verde; ensalada de frutas como postre"]];
const economicProducts=["horno","mila-berenjena","tuco","espinaca","mila-zapallo","ensalada-mixta","mix-zanahoria","zapallo","mix-cebollas","morron","mix-zapallitos","cebolla","mix-zucchini","mix-brocoli","batata","frutas"];
const productPair=(date,p)=>{
 const pool=productMeals.filter(row=>(!p.veg||row[3])&&(!p.budget||economicProducts.includes(row[0])));
 const index=mod(dayNumber(date),pool.length);
 const offset=Math.floor(pool.length/2);
 const make=row=>({code:row[0],name:row[1],dish:row[p.veg||p.budget?3:2]||row[2]});
 return {lunch:make(pool[index]),dinner:make(pool[mod(index+offset,pool.length)])};
};
const menuOf=(date,p)=>{
 const idx=dayIndex(date), second=idx>=14?3:0, pair=productPair(date,p);
 return {
  lunchProduct:pair.lunch,dinnerProduct:pair.dinner,
  breakfast:breakfasts[mod(idx,14)],
  lunch:lunches[mod(idx+second,14)][p.veg?1:0],
  snack:snacks[mod(idx*3+Math.floor(idx/14),14)],
  dinner:dinners[mod(idx*5+second,14)][p.veg?1:0]
 };
};
const completeDays=()=>{
 const saved=read('vf_rutina',{});
 return Object.values(saved).filter(v=>Array.isArray(v)&&v.length>=4).length;
};
const stage=()=>Math.min(4,Math.floor(completeDays()/4));
const routineOf=(date,p)=>{
 const t=routines[mod(date.getDay()+6,7)];
 const variant=Math.floor(dayIndex(date)/7);
 const s=stage(), bonus=p.level==='alto'?4:p.level==='medio'?2:0;
 const reps=6+s*2+bonus, minutes=(t.kind==='descanso'?2:3)+Math.min(3,s)+(p.level==='alto'?2:p.level==='medio'?1:0);
 const steps=t.variants[variant].map(x=>x.replaceAll('{n}',String(reps)).replaceAll('{min}',String(minutes)));
 return {title:t.title,kind:t.kind,steps,stage:s,minutes};
};
const mealIcons={
 'Desayuno':'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M4.93 4.93l2.12 2.12m9.9 9.9 2.12 2.12M2 12h3m14 0h3M4.93 19.07l2.12-2.12m9.9-9.9 2.12-2.12"/>',
 'Almuerzo':'<path d="M4 13h16c0 4.5-3.8 8-8 8s-8-3.5-8-8Z"/><path d="M7 13c-1-3 0-4 2-6m5 6c1-3 3-5 5-5"/>',
 'Merienda':'<path d="M4 7h13v8a6.5 6.5 0 0 1-13 0V7Zm13 2h2a3 3 0 0 1 0 6h-2M4 21h16"/>',
 'Cena':'<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/><path d="M17 3v4m-2-2h4"/>'
};
const mealCard=(label,value,product)=>'<div class="meal"><span class="meal-symbol" aria-hidden="true"><svg viewBox="0 0 24 24">'+(mealIcons[label]||mealIcons.Almuerzo)+'</svg></span><div class="meal-text"><span class="pill">'+safe(label)+'</span><h3>'+safe(product?product.dish:value)+'</h3>'+(product?'<div class="vem-meal-product"><small>Idea con productos de Ver en Mi</small><button type="button" data-meal-product="'+safe(product.code)+'">Ver '+safe(product.name)+'</button><details><summary>Otra opción casera</summary><p>'+safe(value)+'</p></details></div>':'')+'</div></div>';
const dateFromKey=key=>{const [y,m,d]=key.split('-').map(Number);return new Date(y,m-1,d)};
function renderMeals(){
 const root=document.querySelector('#comidas > .card');if(!root)return;
 const now=today(),p=preferences(),m=menuOf(now,p);
 root.innerHTML='<div class="menu-intro"><div><div class="eyebrow">TU INSPIRACIÓN DE HOY</div><h2>Comé rico, sentite bien</h2><p class="muted">'+safe(formatDate(now))+' · '+(p.veg?'Opción vegetariana (confirmá ingredientes)':'Menú variado')+(p.budget?' · Enfoque económico':'')+'</p></div><div class="menu-number"><strong>'+String(dayIndex(now)+1)+'</strong><span>de 28</span></div></div>'+
  mealCard('Desayuno',m.breakfast)+mealCard('Almuerzo',m.lunch,m.lunchProduct)+mealCard('Merienda',m.snack)+mealCard('Cena',m.dinner,m.dinnerProduct)+
  '<p class="muted">Son ideas flexibles, no una dieta estricta. Comprar es opcional: podés usar tus propios ingredientes o elegir la alternativa casera. Consultá al comercio por ingredientes, alérgenos y disponibilidad. Ajustá cantidades según tu apetito y necesidades.</p>';
 const shopping=document.querySelector('#comidas > .card:nth-child(2) .muted');
 if(shopping)shopping.textContent='Lista orientativa y económica; revisá alergias y necesidades especiales con un profesional. No uses el menú como dieta médica.';
}
function renderRoutine(){
 const now=today(),p=preferences(),r=routineOf(now,p),container=el('rutina');
 if(!container)return;
 const card=container.parentElement;card.querySelector('h2').textContent='Tu rutina de hoy: '+r.title;
 const pill=card.querySelector('.pill');if(pill)pill.textContent=(r.kind==='descanso'?'Descanso activo opcional':'10–25 min orientativos')+' · Nivel '+(r.stage+1)+' de 5';
 let select=el('vemNivel');
 if(!select){
  select=document.createElement('select');select.id='vemNivel';select.setAttribute('aria-label','Elegir intensidad cómoda');
  select.innerHTML='<option value="inicial">Inicial: suave</option><option value="medio">Intermedio: un poco más</option><option value="alto">Activo: más volumen</option>';
  const label=document.createElement('label');label.htmlFor='vemNivel';label.textContent='Elegí una intensidad que te resulte cómoda';
  container.before(label,select);
  select.addEventListener('change',()=>{
   if(!save('vem_nivel',select.value)){select.value=preferences().level;return}
   renderRoutine();renderHome();
  });
 }
 select.value=p.level;
 const steps=['Entrada en calor: 3 minutos de marcha y movilidad suave.'].concat(r.steps,['Vuelta a la calma: respiración normal y movimientos suaves.']);
 const completed=read('vf_rutina',{})[dateKey(now)]||[];
 container.innerHTML=steps.map((step,i)=>'<label class="item"><input type="checkbox" value="paso-'+i+'" '+(completed.includes('paso-'+i)?'checked':'')+'><span><strong>'+(i+1)+'. '+safe(step)+'</strong></span></label>').join('');
 container.querySelectorAll('input').forEach(input=>input.addEventListener('change',()=>{
  const data=read('vf_rutina',{});
  // Una pantalla abierta durante medianoche no debe guardar la rutina anterior en el día nuevo.
  if(dateKey(today())!==dateKey(now)){renderAll();if(typeof window.cargarHabitos==='function')window.cargarHabitos();return}
  data[dateKey(now)]=Array.from(container.querySelectorAll('input:checked'),x=>x.value);
  if(!save('vf_rutina',data)){
   // No mostrar una casilla como completada si no pudo guardarse.
   const previous=read('vf_rutina',{})[dateKey(today())]||[];
   container.querySelectorAll('input').forEach(box=>{box.checked=previous.includes(box.value)});
   return;
  }
  renderHome();
 }));
 const note=card.querySelector('.muted');
 if(note)note.textContent='Avanzás de nivel después de varios días completados, no por el paso del tiempo. Podés reducir intensidad o descansar. Si tenés dolor de pecho, mareos, dificultad para respirar, enfermedad cardiovascular o indicación médica, no hagas la rutina sin evaluación profesional.';
}
function renderWeek(){
 const sec=el('semana');if(!sec)return;
 Array.from(sec.children).filter(node=>node.classList.contains('card')&&node.querySelector('.pill')&&node!==sec.firstElementChild).forEach(node=>node.remove());
 let dynamic=el('vemSemana');if(!dynamic){dynamic=document.createElement('div');dynamic.id='vemSemana';sec.firstElementChild.after(dynamic)}
 const now=today(),start=new Date(now.getFullYear(),now.getMonth(),now.getDate());start.setDate(start.getDate()-mod(start.getDay()+6,7));
 const p=preferences();let html='';
 for(let i=0;i<7;i++){
  const d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i);
  const m=menuOf(d,p),r=routineOf(d,p),isToday=dateKey(d)===dateKey(now);
  html+='<div class="card '+(isToday?'card-today':'')+'"><span class="pill">'+safe(formatDate(d))+(isToday?' · HOY':'')+'</span>'+
  mealCard('Desayuno',m.breakfast)+mealCard('Almuerzo',m.lunch,m.lunchProduct)+mealCard('Merienda',m.snack)+mealCard('Cena',m.dinner,m.dinnerProduct)+
  '<p class="muted"><strong>Movimiento:</strong> '+safe(r.title)+(r.kind==='descanso'?' (opcional)':'')+'</p></div>';
 }
 const selected=new Map();
 for(let i=0;i<7;i++){const d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i);const m=menuOf(d,p);for(const product of [m.lunchProduct,m.dinnerProduct]){const old=selected.get(product.code);if(old)old.days++;else selected.set(product.code,{...product,days:1})}}
 const shopping=document.createElement('div');shopping.className='card';
 shopping.innerHTML='<h2>Tu lista de compras semanal</h2><p class="muted">Productos sugeridos para los almuerzos y cenas de esta semana. Revisá lo que ya tenés en casa. Las cantidades dependen de las personas y porciones.</p>';
 const list=document.createElement('div');
 const weekKey='vem_lista_'+dateKey(start);const saved=read(weekKey,[]);const checked=new Set(Array.isArray(saved)?saved:[]);
 for(const item of selected.values()){
  const row=document.createElement('div');row.className='item';
  const label=document.createElement('label');label.style.display='flex';label.style.alignItems='center';label.style.gap='8px';label.style.flex='1';
  const box=document.createElement('input');box.type='checkbox';box.checked=checked.has(item.code);
  const text=document.createElement('span');text.textContent=item.name+' · '+item.days+(item.days===1?' comida':' comidas');
  box.onchange=()=>{if(box.checked)checked.add(item.code);else checked.delete(item.code);try{localStorage.setItem(weekKey,JSON.stringify([...checked]))}catch{}};label.append(box,text);
  const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent='Ver';button.dataset.mealProduct=item.code;
  row.append(label,button);list.append(row);
 }
 shopping.append(list);
 const share=document.createElement('button');share.type='button';share.className='secondary';share.textContent='Compartir lista';
 share.onclick=async()=>{const text='Ver en Mi · Compras de la semana del '+formatDate(start)+'\n'+[...selected.values()].filter(x=>!checked.has(x.code)).map(x=>'• '+x.name).join('\n');try{if(navigator.share){await navigator.share({title:'Mi lista de compras',text});return}if(navigator.clipboard){await navigator.clipboard.writeText(text);share.textContent='Lista copiada';return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.href=url;a.download='ver-en-mi-compras-'+dateKey(start)+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)};
 shopping.append(share);dynamic.innerHTML=html;dynamic.prepend(shopping);
 const a=el('avisoPlan');if(a)a.textContent=(p.veg?'Menú vegetariano':'Menú variado')+' · Rotación automática de 28 días';
}
function renderHome(){
 const sec=el('inicio');if(!sec)return;
 let card=el('vemHoy');if(!card){card=document.createElement('div');card.id='vemHoy';card.className='card spotlight';sec.prepend(card)}
 const now=today(),p=preferences(),m=menuOf(now,p),r=routineOf(now,p),done=read('vf_habitos',{})[dateKey(now)]||[];
 const h=el('heroFecha');if(h)h.textContent=formatDate(now);
 const count=Math.min(4,done.length),pct=Math.round(count/4*100);
 const movement='<path d="m6 9-3 3 3 3m12-6 3 3-3 3M7 7v10m10-10v10M7 12h10"/>';
 const calendar='<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18"/>';
 const food='<path d="M4 13h16c0 4.5-3.8 8-8 8s-8-3.5-8-8Zm3 0c-1-3 0-4 2-6"/>';
 const run='<path d="M7 17c3 0 4-2 4-5l2-2m0 0 3 3m-3-3-3-2m7 13-4-4m-4-8-3 3"/><circle cx="15" cy="4" r="2"/>';
 card.innerHTML='<div class="spot-head"><div><div class="spot-headline">HOY · '+safe(formatDate(now))+'</div>'+
  '<h2>Tu día, tu progreso.</h2><p class="muted">Cada pequeño paso vale.</p></div>'+
  '<div class="progress-ring" style="--percent:'+pct+'" role="img" aria-label="'+count+' de 4 hábitos completados"><span>'+count+'<small>de 4 hábitos</small></span></div></div>'+
  '<div class="daily-stats"><div><span class="stat-icon mint"><svg viewBox="0 0 24 24">'+movement+'</svg></span><span><strong>'+(r.stage+1)+'/5</strong><small>Etapa actual</small></span></div>'+
  '<div><span class="stat-icon peach"><svg viewBox="0 0 24 24">'+calendar+'</svg></span><span><strong>'+(dayIndex(now)+1)+'/28</strong><small>Menú del ciclo</small></span></div></div>'+
  '<div class="day-preview-grid"><div class="day-preview"><div class="preview-top"><span class="preview-symbol"><svg viewBox="0 0 24 24">'+food+'</svg></span><small>PARA COMER RICO</small></div><strong>'+safe(m.lunchProduct.dish)+'</strong><div class="vem-meal-product"><button type="button" data-meal-product="'+safe(m.lunchProduct.code)+'">Ver '+safe(m.lunchProduct.name)+'</button><details><summary>Otra opción casera</summary><p>'+safe(m.lunch)+'</p><button type="button" data-go="productos">Ver productos para cocinar</button></details></div></div>'+
  '<div class="day-preview motion"><div class="preview-top"><span class="preview-symbol"><svg viewBox="0 0 24 24">'+run+'</svg></span><small>PARA MOVERTE</small></div><strong>'+safe(r.title)+'</strong></div></div>'+
  '<div class="quick-actions"><button type="button" data-go="comidas">Explorar comidas</button><button type="button" data-go="ejercicio">Ver mi rutina</button></div>'+
  '<p class="spot-note">Planes renovados cada día · Datos guardados en este celular.</p>';
 card.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{const nav=document.querySelector('nav button[data-tab="'+b.dataset.go+'"]');if(nav)nav.click()}));
}
function renderMyPlan(){
 const out=el('resultadoPlan'),p=read('vf_plan_personalizado',null);if(!out||!p||!p.edad)return;
 const m=menuOf(today(),preferences()),r=routineOf(today(),preferences());
 out.innerHTML='<div class="eyebrow">TUS PREFERENCIAS GUARDADAS</div><h2>Tu propuesta para hoy</h2>'+
  '<p class="muted">'+safe(formatDate(today()))+' · Se renueva automáticamente cada día</p>'+
  mealCard('Desayuno',m.breakfast)+mealCard('Almuerzo',m.lunch,m.lunchProduct)+mealCard('Merienda',m.snack)+mealCard('Cena',m.dinner,m.dinnerProduct)+
  '<h3>Movimiento recomendado</h3><p>'+safe(r.title)+' · '+(r.kind==='descanso'?'Recuperación opcional':'Empezá suavemente y descansá si lo necesitás')+'</p>'+
  '<p class="muted">Son sugerencias generales, no indicaciones personalizadas de salud, calorías o tratamiento. Consultá si tenés alergias, enfermedades, embarazo o restricciones.</p>';
 out.classList.remove('hidden');
}
function storeMyPlan(){
 const age=Number(el('ppEdad').value);
 if(!Number.isInteger(age)||age<18||age>100){alert('Ingresá una edad válida entre 18 y 100 años.');return}
 const data={edad:String(age),objetivo:el('ppObjetivo').value,alimentacion:el('ppAlimentacion').value,presupuesto:el('ppPresupuesto').value,actividad:el('ppActividad').value};
 if(!save('vf_plan_personalizado',data))return;
 save('vem_nivel',data.actividad);
 renderAll();renderMyPlan();window.dispatchEvent(new Event('vem-preferences-changed'));
}
function renderProgressSummary(){
 const sec=el('progreso');if(!sec)return;
 let card=el('vemResumenSemanal');if(!card){card=document.createElement('div');card.id='vemResumenSemanal';card.className='card';sec.firstElementChild.after(card)}
 const habits=read('vf_habitos',{}),routines=read('vf_rutina',{}),history=read('vf_historial',[]);
 const now=today();let completed=0,active=0,minutes=0,logged=0;
 const count=(v,max)=>Array.isArray(v)?Math.min(max,new Set(v).size):0;
 for(let i=0;i<7;i++){const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i),key=dateKey(date);completed+=count(habits?.[key],4);if(count(routines?.[key],5)>=4)active++;const record=Array.isArray(history)?history.find(r=>r&&r.fecha===key):null;if(record){logged++;const n=Number(record.movimiento);if(Number.isFinite(n)&&n>=0&&n<=1440)minutes+=n}}
 const pct=Math.round(completed/28*100);
 card.innerHTML='<h2>Tus últimos 7 días</h2><p class="muted">Cada paso cuenta. No necesitás hacerlo perfecto.</p><div class="daily-stats"><div><span><strong>'+completed+'/28</strong><small>Hábitos completados</small></span></div><div><span><strong>'+active+'/7</strong><small>Días con rutina</small></span></div></div><p class="muted">'+minutes+' min de movimiento registrados · '+logged+' días con registro</p><div class="bar" style="background:var(--surface-soft);height:8px;border-radius:12px;overflow:hidden" role="progressbar" aria-label="Hábitos registrados en los últimos siete días" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><div style="height:100%;background:var(--brand);width:'+pct+'%"></div></div>';
}
function enhanceProgress(){
 const history=el('historial');if(!history)return;
 const section=el('progreso'),card=section.querySelector('.card:nth-child(2)');
 if(!el('vemExport')){
  const button=document.createElement('button');button.id='vemExport';button.className='secondary';button.type='button';button.textContent='Exportar mis datos';
  button.addEventListener('click',()=>{
   const data={perfil:read('vf_perfil',{}),habitos:read('vf_habitos',{}),rutinas:read('vf_rutina',{}),historial:read('vf_historial',[]),plan:read('vf_plan_personalizado',null)};
   const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'});
   const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ver-en-mi-mis-datos-'+dateKey(today())+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
  });card.append(button);
  const erase=document.createElement('button');erase.type='button';erase.className='secondary';erase.textContent='Eliminar todos mis datos de bienestar';
  erase.onclick=()=>{if(!confirm('Esto elimina perfil, preferencias de alimentación, hábitos, rutinas, listas semanales de compras e historial de bienestar en este dispositivo. No se puede deshacer. ¿Continuar?'))return;try{const keys=['vf_perfil','vf_habitos','vf_rutina','vf_historial','vf_plan_personalizado','vem_nivel'];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key&&/^vem_lista_\d{4}-\d{2}-\d{2}$/.test(key))keys.push(key)}for(const key of keys)localStorage.removeItem(key);location.reload()}catch{alert('No se pudo completar la eliminación. Revisá los datos del sitio en los ajustes del navegador.')}};
  card.append(erase);
 }
 renderProgressSummary();
}
function renderAll(){renderMeals();renderRoutine();renderWeek();renderHome();renderMyPlan()}
function init(){
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-meal-product]');if(!button)return;
  const nav=document.querySelector('nav button[data-tab="productos"]');if(nav)nav.click();
  if(typeof window.vemOpenProduct==='function')window.vemOpenProduct(button.dataset.mealProduct);
 });
 const toggle=el('tema');
 const moon='<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>';
 const sun='<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>';
 const applyTheme=(mode)=>{
  document.documentElement.dataset.theme=mode;
  if(toggle){toggle.setAttribute('aria-label',mode==='dark'?'Activar modo claro':'Activar modo oscuro');toggle.title=mode==='dark'?'Modo claro':'Modo oscuro';toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(mode==='dark'?sun:moon)+'</svg>'}
 };
 applyTheme(read('vem_tema','light')==='dark'?'dark':'light');
 if(toggle)toggle.addEventListener('click',()=>{const mode=document.documentElement.dataset.theme==='dark'?'light':'dark';save('vem_tema',mode);applyTheme(mode)});
 const create=el('crearPlan');if(create){create.textContent='Guardar preferencias y ver mi día';create.addEventListener('click',storeMyPlan)}
 const p=read('vf_plan_personalizado',null);
 if(p&&p.edad)renderMyPlan();
 document.querySelectorAll('#habitos input').forEach(input=>input.addEventListener('change',renderHome));
 const guardar=el('guardar');if(guardar)guardar.addEventListener('click',()=>{renderAll();window.dispatchEvent(new Event('vem-preferences-changed'))});
 const registrar=el('registrar');if(registrar)registrar.addEventListener('click',()=>{renderHome();renderRoutine();renderProgressSummary()});
 const borrar=el('borrar');if(borrar)borrar.addEventListener('click',()=>{renderHome();renderProgressSummary()});
 document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>{
   document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-current',x===b?'page':'false'));
   window.scrollTo(0,0);
   if(b.dataset.tab==='progreso'){if(typeof window.mostrarHistorial==='function')window.mostrarHistorial();renderProgressSummary()}
   if(b.dataset.tab==='personalizado')renderMyPlan();
 }));
 enhanceProgress();renderAll();
 let previous=dateKey(today());const check=()=>{const next=dateKey(today());if(next!==previous){previous=next;renderAll();if(typeof window.cargarHabitos==='function')window.cargarHabitos()}};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 window.addEventListener('focus',check);setInterval(check,60000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
