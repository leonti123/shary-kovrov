  const LEAD_URL = "https://script.google.com/macros/s/AKfycby3_mdaCfx-Kv0MWD1RiwXnmTO47GtAS9zrH0WZsPcyeEGYHIRrXQjAU_EtMCfIypOW/exec";
const $=s=>document.querySelector(s)
const dialog=$('#modal'), box=$('#content')
const clean=s=>s.trim().replace(/\s+/g,' ')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const back='M308 203L312 158Q268 181 249 151L256 148L294 139L311 108L315 92L304 70Q290 54 289 85Q280 96 279 73Q282 35 314 49L336 84L373 82Q387 26 417 48Q438 73 426 81Q421 82 418 66Q402 41 392 86L410 120Q456 122 470 114Q469 149 409 154L405 161L414 214Q423 238 457 242L472 251L488 275L506 309L519 367L508 403L497 432L484 442L481 492Q500 563 432 582L405 633L410 687L404 695L383 693L384 645L405 578Q368 557 340 577L361 634L373 691L351 685L347 638L316 579Q264 562 267 510'
const goat=back+'L267 453L282 449L283 416Q271 399 256 405Q223 409 222 381L222 333L235 290L251 270L257 271L265 255L295 242Z'
const whole=back+'L269 538Q197 561 162 477L149 489Q87 543 28 466Q-9 395 68 350C24 290 47 218 105 195C48 116 107 34 182 52C226 62 254 109 252 146L248 153L250 166Q244 194 216 224Q258 180 308 202Z'
const forms=[
 ['Стильный козёл','goat','215 36 310 666',540,720,goat,'245 33 230 227'],
 ['Корги','corgi','156 131 136 193',450,450,'M170 195L167 143Q170 138 206 170L244 170Q278 136 283 139L280 196Q302 255 262 268Q273 332 238 314L222 310Q176 332 185 269Q149 254 170 195','154 134 141 143'],
 ['Львёнок','lion','215 198 201 231',450,622.5,'M226 304L231 285Q219 265 238 245Q245 218 266 220Q285 192 306 214Q331 196 347 226Q381 221 376 263Q386 279 371 306Q389 327 357 342L340 361L349 390Q357 380 382 398L400 395L415 402L389 411L356 394L345 415L320 419L279 409L239 396L252 346Q228 339 226 304','222 197 164 167'],
 ['Мишка-пилот','bear','169 104 138 170',450,385.4,'M177 140Q177 98 211 115L270 111Q302 101 300 135Q308 205 261 223L267 248L259 251L264 260L252 268L232 260L222 268L210 261L216 249L207 245L218 223Q160 198 177 140','169 97 140 140'],
 ['Денежный хомяк','hamster','121 84 179 370',360,480,'M159 139Q115 110 161 90L191 109L239 110Q271 72 293 112Q300 138 269 142Q288 205 249 208Q306 257 262 289L266 380L258 402L266 416L250 421L264 445L207 434L216 413L177 399L174 419L127 410L146 390L131 373L147 279Q111 243 171 205Q135 193 159 139','134 68 165 166']
]
const colors=[['Красный','#dc1924'],['Золотой','#d6a049'],['Розовый','#f498b3'],['Голубой','#7db7e7'],['Бирюзовый','#0ebbbc'],['Белый','#fffdf6'],['Чёрный','#242235']]
let serial=0, settings={hero:0,num:5,colors:[0,1]}, saved=null
function figure(i,mode='face'){
 const [label,pic,view,w,h,path,face]=forms[i],id='cut'+serial++,full=mode==='full'
 const d=(full?whole:path)+'Z'
 return `<svg class="art" role="img" aria-label="${label}" viewBox="${full?'0 12 540 715':mode==='face'?face:view}"><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>
 ${full?'<g fill="none" stroke="#ad1722" stroke-width="4"><path d="M114 493L179 741M152 450L190 741M210 530L203 741M239 540L211 741M366 685Q396 697 363 741"/><path d="M117 503q37 28-2 57t13 34M228 538q-46 17-11 60t-3 35"/></g>':''}
 <image href="img/${pic}.webp" width="${w}" height="${h}" clip-path="url(#${id})"/></svg>`
}
function figures(id,state){
 $(id).innerHTML=forms.map(([name],i)=>`<button data-hero="${i}" aria-label="${name}" title="${name}" aria-pressed="${state.hero===i}">${figure(i)}</button>`).join('')
}
// Reuse the studio's balloon shape, folds and window reflections in each colour.
const tones=[
 ['490714','9c0717','df1425','f6393c','ffac9f'],
 ['352411','825125','d7a051','ffd981','fff9e2'],
 ['803455','d47191','f399bc','ffbeda','ffeafb'],
 ['274474','5487bc','8cbfeb','aedcff','f8fdff'],
 ['003f48','007f8b','08bcbf','35e0d8','c7fffc'],
 ['827873','c5b8b2','efe5de','fffdf7','ffffff'],
 ['06060a','12121b','282831','4e4d59','b7c1ce']
]
function tint(index,id){
 const channels=['R','G','B'].map((ch,i)=>{
   const values=['08080b',...tones[index],'ffffff','ffffff','ffffff'].map(rgb=>(parseInt(rgb.slice(2*i,2*i+2),16)/255).toFixed(3))
   return `<feFunc${ch} type="table" tableValues="${values.join(' ')}"/>`
 })
 return `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>${channels.join('')}</feComponentTransfer></filter>`
}
function preview(s){
 const coords={
 3:[[109,98],[58,192],[159,203]],
 5:[[107,72],[61,148],[153,151],[68,232],[163,239]],
 7:[[106,68],[57,139],[157,139],[58,223],[156,226],[102,295],[106,187]],
 9:[[103,66],[60,129],[155,128],[54,210],[160,212],[64,289],[151,293],[107,162],[108,247]]
 }[s.num]
 const key='set'+serial++
 const palette=s.colors.map(i=>tint(i,key+'t'+i)).join('')
 let ties='',balls=''
 const knot=112
 coords.forEach(([x,y],i)=>{
   const color=s.colors[i%s.colors.length],r=colors[color][1]
   const angle=Math.atan2(x-knot,395-y)
   const endX=x-57*Math.sin(angle),endY=y+57*Math.cos(angle)
   ties+=`<path d="M${endX} ${endY} Q${(endX+knot)/2+(i%3-1)*7} ${(endY+395)/2} 112 395" stroke="${r}" stroke-width="1.45"/>`
   const metallic=color===1
   const photo=metallic?`<image href="img/corgi.webp" width="450" height="450" clip-path="url(#${key}gold)" transform="scale(1.47 1.47) translate(-369 -125)"/>`:
    `<g transform="scale(.53) translate(-105 -190)" clip-path="url(#${key}shape)"><image href="img/latex.webp" width="800" height="600" filter="url(#${key}t${color})"/></g>`
   balls+=`<g transform="translate(${x} ${y}) rotate(${angle*180/Math.PI+(metallic?0:-6)})">
    <path d="M${metallic?0:-12} 52l-4 9 10 1-4-10" fill="${r}"/>${photo}</g>`
 })
 return `<svg class="art composition" viewBox="0 0 427 420" aria-label="${desc(s)}" role="img">
 <defs>${palette}
 <clipPath id="${key}shape"><path d="M82 301C59 300 38 257 20 217C-7 152 36 78 103 78C157 78 202 118 199 180C197 235 146 274 107 296Q96 303 82 301Z"/></clipPath>
 <clipPath id="${key}gold"><path d="M369 166C355 161 334 148 335 125C335 103 349 86 368 86C391 86 404 106 403 125C401 147 383 159 369 166Z"/></clipPath>
 </defs><g stroke="#837065" fill="none">${ties}<path d="M112 395q-28-18-22-4t39 0q1-14-17 4l-10 25m10-25 16 26" stroke-width="3" stroke="${colors[s.colors[0]][1]}"/><path d="M316 208Q318 330 316 420" stroke-width="1.6"/></g>
 ${balls}${figure(s.hero,'main').replace('<svg ','<svg x="215" y="46" width="201" height="318" style="overflow:hidden" ')}</svg>`
}
function desc(s){return forms[s.hero][0]+', фонтан из '+s.num+' шаров, '+s.colors.map(i=>colors[i][0].toLowerCase()).join(' + ')}
function show(){
 figures('#heroes',settings)
 $('#showcase').innerHTML=settings.hero===0&&settings.num===5&&settings.colors.join()==='0,1'?figure(0,'full'):preview(settings)
 $('.tag span').textContent=forms[settings.hero][0]
 $('.tag').hidden=!!settings.hero||settings.num!==5||settings.colors.join()!=='0,1'
}
show()
$('.hero').insertAdjacentHTML('afterbegin',`<div class="confetti" aria-hidden="true"><svg class="art ribbon" viewBox="0 0 1440 630" preserveAspectRatio="none" fill="none" stroke="white" stroke-width="7" stroke-linecap="round"><path d="M-25 150Q84 175 33 211T70 273M640 -22c-14 112 131 19 94 79s-76 25 31 70M1456 303q-143-54-87 5t-60 39q-47-7 12 73M353 660q0-87 48-39t55-63"/><path stroke-width="5" d="M1265 152l23-30m-15 58 47-8m-52 29 24 16M780 310l-30-10m36 39-39 19"/></svg>${[[5,15,1],[42,8,2],[47,50,1],[3,69,2],[52,79,0],[95,12,0],[91,74,1],[54,25,2],[87,9,2],[97,91,2],[33,86,0],[50,66,2],[6,92,0],[93,45,2],[17,5,0],[82,90,1]].map(([x,y,c],i)=>`<i style="left:${x}%;top:${y}%;background:${['#fdb529','#0eb8c3','#ff8353'][c]};width:${i%2?7:10}px;height:${i%2?18:10}px;transform:rotate(${i*43}deg)"></i>`).join('')}</div>`)
function openModal(html,big=false){
 dialog.classList.toggle('big',big);box.innerHTML=html;if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('.close').focus({preventScroll:true})
}
function builder(){
 openModal(`<h2 id="heading">Соберите свой набор</h2><div class="builder"><div class="picker"></div><div>
 <h3 id="who"></h3><div class="figures" id="people"></div>
 <h3>Сколько шаров в фонтане?</h3><div class="numbers"></div>
 <h3>Цвета шаров · до трёх</h3><div class="swatches"></div>
 <p class="note" id="palette" aria-live="polite"></p>
 <button class="outline" id="compare"></button>
 <button class="primary" id="addSet">Добавить в заказ</button></div></div>
 <p class="note">На эскизе цвета и размеры примерные. Наличие фигурки и стоимость уточнит Мария.</p>`,true)
 refresh()
}
function refresh(){
 const s=settings
 $('.picker').classList.toggle('single',!saved)
 $('.picker').innerHTML=(saved?`<div class="saved">${preview(saved)}<p>${desc(saved)}</p><button class="outline" id="restore">Выбрать левый</button></div>`:'')+`<div>${preview(s)}${saved?'<p>'+desc(s)+'</p><button class="outline" id="keep">Выбрать правый</button>':''}</div>`
 $('#who').textContent='Фигурка · '+forms[s.hero][0];figures('#people',s)
 $('.numbers').innerHTML=[3,5,7,9].map(n=>`<button data-num="${n}" aria-pressed="${s.num===n}">${n}</button>`).join('')
 $('.swatches').innerHTML=colors.map(([name,c],i)=>`<button title="${name}" aria-label="${name}" aria-pressed="${s.colors.includes(i)}" data-color="${i}" style="background:${c}"></button>`).join('')
 $('#palette').textContent=s.colors.map(i=>colors[i][0]).join(' + ')
 $('#compare').textContent=saved?'Закрыть сравнение':'Сравнить с другим вариантом'
 $('#addSet').textContent=saved?'Добавить правый вариант':'Добавить в заказ'
}
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽'
function photoText(p){
 return p[0]==='9477036'?'Ваша надпись':''
}
function inscription(value){
 const words=value.split(' ').flatMap(w=>w.match(/.{1,14}/gu)||[]),lines=[]
 const longest=Math.max(...words.map(w=>w.length))
 const max=Math.max(11,longest,Math.ceil(Math.sqrt(value.length*3.4)))
 for(let word of words){
   const last=lines.length-1
   if(!lines.length||lines[last].length+1+word.length>max)lines.push(word)
   else lines[last]+=' '+word
 }
 const size=Math.min(24,105/lines.length,174/Math.max(...lines.map(l=>l.length)))
 return `<svg class="art scriptBall" viewBox="0 0 260 296" aria-hidden="true">
 <image href="img/ivory.webp" x="-337" y="-141" width="600" height="800"/>
 <text x="130" y="${149-(lines.length-1)*size*.57}" transform="rotate(-6 130 150)" font-size="${size}" fill="#442633" text-anchor="middle">${lines.map((l,i)=>`<tspan x="130" dy="${i?size*1.14:0}">${esc(l)}</tspan>`).join('')}</text></svg>`
}
const gallery=[
 ['love','Для любимых','Большое сердце с надписью и фонтан из красных сердец.','858'],
 ['gold','Чёрный с золотом','Два фонтана с золотой и серебряной звёздами.','873'],
 ['party','Девичник','Кольцо с бриллиантом, фонтаны из сердец и шары под потолком.','899'],
 ['lion','Львёнок в короне','Золотой львёнок и фонтан в тёплых оранжевых тонах.','901'],
 ['ivory','Шоколад и айвори','Сердца, большой светлый шар и фонтан в шоколадных оттенках.','940'],
 ['corgi','Корги','Два фонтана из белых, золотых и оранжевых шаров. Между ними — корги.','934']
]
const reel=$('.reel')
reel.innerHTML=gallery.map(([pic,title],i)=>`<button data-work="${i}"><img src="img/${pic}.webp" alt=""><span>${title}<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#arrow"/></svg></span></button>`).join('')
function shift(direction){
 const items=[...reel.children], last=reel.scrollWidth-reel.clientWidth
 const atEnd=last-reel.scrollLeft<2
 const nearest=items.reduce((a,b)=>Math.abs(a.offsetLeft-reel.scrollLeft)<Math.abs(b.offsetLeft-reel.scrollLeft)?a:b)
 let target=items[items.indexOf(nearest)+direction]?.offsetLeft??0
 if(direction>0&&atEnd)target=0
 if(direction<0&&reel.scrollLeft<2)target=last
 reel.scrollTo({left:target,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function work(n){
 const i=(n+gallery.length)%gallery.length,[pic,title,caption]=gallery[i]
 openModal(`<div class="detail galleryView"><img src="img/${pic}.webp" alt="${title}"><div>
 <div class="turns"><button data-next="${i-1}" aria-label="Назад">←</button><span>${i+1} / ${gallery.length}</span><button data-next="${i+1}" aria-label="Вперёд">→</button></div>
 <h2 id="heading">${title}</h2><p>${caption}</p><p class="note">Подберём цвета и количество шаров. Стоимость уточним по телефону.</p>
 <button class="primary" data-example="${i}">Хочу такой набор</button></div></div>`,true)
}
function award(){
 openModal('<h2 id="heading">Сделано в Коврове</h2><img class="diploma" src="img/prize.webp" alt="Вручение грамоты победителя премии 2026 года">')
}
let group=-1,limit=8
const valueOfPrice=value=>Number(value.replace(/\D/g,''))
const price=p=>valueOfPrice(p[2])
const category=$('#category')
category.innerHTML=['Все категории',...groups].map((t,i)=>`<option value="${i-1}">${t}</option>`).join('')
category.onchange=()=>{group=+category.value;limit=8;render()}
function productCard(i){
 const p=products[i],[id,t,c,k,pic]=p, lettering=photoText(p)
 const visual=pic?`<img src="img/${pic}.webp" alt="">`:lettering?inscription(lettering):''
 return `<button class="card ${visual?'':'priceRow'}" data-id="${i}">${visual}<span class="info"><b>${id==='9477036'?'Примерить надпись':esc(t)}</b><strong>${c||'Уточнить цену'}</strong></span></button>`
}
function render(){
 category.value=group
 $('.filters').innerHTML=['Все',...groups].map((t,i)=>`<button data-group="${i-1}" aria-pressed="${i-1===group}">${t}</button>`).join('')
 const norm=t=>t.toLowerCase().replaceAll('ё','е'),query=norm(clean($('.find input').value)),sort=$('.sort select').selectedIndex
 const list=products.map((p,i)=>i).filter(i=>{
 let p=products[i];return (group<0||p[3].includes(group))&&query.split(' ').every(q=>norm([p[1],...p[3].map(k=>groups[k]),p[5]].join(' ')).includes(q))})
 if(sort)list.sort((i,j)=>{let a=price(products[i]),b=price(products[j]);return !a||!b?!!b-!!a:sort===1?a-b:b-a})
 else list.sort((a,b)=>Number(!!(products[b][4]||photoText(products[b])))-Number(!!(products[a][4]||photoText(products[a]))))
 if(!sort&&(query||group===groups.indexOf('Надписи')))list.sort((a,b)=>{const rank=i=>norm(products[i][1])===query?2:products[i][0]==='9477036'?1:0;return rank(b)-rank(a)})
 $('#amount').textContent='Найдено '+list.length
 if(!query&&!sort&&group===-1){
   const personal=list.findIndex(i=>products[i][0]==='9477036')
   list.splice(7,0,list.splice(personal,1)[0])
 }
 const visible=list.slice(0,limit)
 $('.items').innerHTML=visible.map(productCard).join('')||'<p class="none">По этому запросу ничего не нашлось. Попробуйте другое название или категорию.</p>'
 $('#more').hidden=list.length>0&&limit>=list.length;$('#more').textContent=list.length?'Показать ещё '+Math.min(12,list.length-limit):'Сбросить фильтры'
}
render()
$('.find input').oninput=$('.sort select').onchange=()=>{limit=8;render()}
function detail(i){
 let p=products[i],[id,t,c,k,pic,d]=p,hero=['goat','corgi','lion','bear','money'].indexOf(pic)
 const text=photoText(p),custom=id==='9477036'
 const media=pic?`<img src="img/${pic}.webp" alt="${esc(t)}">`:text?`<div id="letter">${inscription(text)}</div>`:''
 const msg=text?'Выберите гелиевый шар отдельно. Здесь указана стоимость надписи. Шрифт и цвет согласуем.':!pic&&k.includes(groups.indexOf('Шары поштучно'))?'Рисунок и доступные цвета подтвердим при заказе.':'Состав и наличие подтвердим по телефону.'
 openModal(`<div class="${media?'detail':''}">${media}<div><h2 id="heading">${esc(t)}</h2><strong class="price">${c||'Стоимость по запросу'}</strong>${d?'<p>'+d+'</p>':''}${custom?'<label class="personal">Текст на шаре<textarea rows="2" id="message" maxlength="48" required placeholder="С днём рождения, Маша!"></textarea></label>':''}<p class="note">${msg}</p><button class="primary" data-add="${i}">Добавить в заказ</button>${hero>=0?`<button class="outline" data-change="${hero}">Собрать с этой фигуркой</button>`:''}</div></div>`,!!media)
 if(custom)$('#message').oninput=e=>{e.target.setCustomValidity('');$('#letter').innerHTML=inscription(clean(e.target.value)||text)}
}
let order=[],sending=false
const form=document.createElement('form')
form.innerHTML=`<p class="demoNote">Демо сайта. Заявка придёт только разработчику Леонтию. Используйте тестовые данные.</p>
<div class="field"><label>Имя *<input name="name" required minlength="2" maxlength="60" autocomplete="given-name"></label><label>Телефон *<input name="phone" required type="tel" autocomplete="tel" maxlength="22" placeholder="+7 999 000-00-00"></label><label>Желаемая дата<input name="day" type="date"></label><label>Время<input name="hour" type="time"></label>
<label class="full">Доставка<select name="delivery"><option>По Коврову</option><option>Ковровский район</option><option>Доброград</option><option>Обсудить с Марией</option></select></label>
<label class="full">Пожелания<textarea name="comment" rows="2" maxlength="500" placeholder="Например, имя на шаре или цвет цифры"></textarea></label></div>
<input type="hidden" name="website"><div class="warn" role="alert"></div><button class="primary">Отправить заявку</button><button type="button" id="cancel">Вернуться к покупкам</button>`
const fields=form.elements
fields.day.min=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date())
form.oninput=e=>e.target.setCustomValidity('')
function badge(){
 let n=order.reduce((a,b)=>a+b.qty,0)
 $('.basket b').textContent=n;document.body.classList.toggle('hasOrder',n>0);$('.basket').setAttribute('aria-label','Открыть заказ, позиций '+n)
}
function add(t,id,c='',pic='',set=null){
 let found=order.find(r=>r.id===id&&r.t===t)
 if(found)found.qty++;else order.push({t,id,c,qty:1,pic,set})
 cart()
}
function cart(){
 if(sending)return
 badge();openModal('<h2 id="heading">Ваш заказ</h2><div id="rows"></div><div id="total" aria-live="polite"></div><p class="note">Мария позвонит и подтвердит дату, время и стоимость.</p>')
 box.append(form);rows()
}
function estimate(){
 let amount=0,unknown=0,minimum=false
 for(const item of order){
  const value=valueOfPrice(item.c)
  if(!value)unknown+=item.qty
  else {amount+=value*item.qty;minimum ||= item.c.startsWith('от ')}
 }
 const local=fields.delivery.value==='По Коврову'
 const fee=!local?null:amount>=3000?0:unknown||minimum?null:300
 const shipping=!local?'Уточним':fee===0?'Бесплатно':'от 300 ₽'
 const known=(minimum?'от ':'')+money(amount)
 const total=order.length&&fee!==null&&!unknown?((minimum||fee>0?'от ':'')+money(amount+fee)):''
 const label=(!local?'Стоимость доставки уточним':fee===0?'Бесплатная доставка':'Доставка '+shipping)+(local&&(fee===null||!order.length)?' (при заказе от 3 000 ₽ бесплатно)':'')+(total?', предварительно '+total:amount?', по известным ценам '+known:'')
 return {amount,unknown,fee,known,shipping,total,label}
}
function totals(){
 const target=$('#total')
 if(!target)return
 const {amount,unknown,fee,known,shipping,total}=estimate()
 const local=fields.delivery.value==='По Коврову'
 const rest=local&&amount<3000?(fee===null||!order.length?'При заказе от 3 000 ₽ по Коврову бесплатно.':'До бесплатной доставки '+money(3000-amount)):''
 target.innerHTML=`${order.length?`<div><span>${unknown?'По известным ценам':'Товары'}</span><b>${amount?known:'Уточним'}</b></div>`:''}
 ${unknown?`<div><span>Отдельный расчёт</span><b>${unknown} шт.</b></div>`:''}
 <div><span>Доставка</span><b>${shipping}</b></div>
 ${total?`<div class="grand"><strong>Предварительно</strong><strong>${total}</strong></div>`:''}
 ${rest?'<small>'+rest+'</small>':''}
 ${unknown?'<small>В сумму не входят позиции с индивидуальным расчётом.</small>':''}`
}
fields.delivery.addEventListener('change',totals)
function row(r,i){
 const {t,c,qty,pic,set}=r
 const inscriptionText=t.match(/^Надпись на шар «(.+)»$/)?.[1]
 const icon=inscriptionText?inscription(inscriptionText):pic?`<img src="img/${pic}.webp" alt="">`:set?preview(set):''
 const subtotal=c&&qty>1?(c.startsWith('от ')?'от ':'')+money(valueOfPrice(c)*qty):''
 return `<div class="basketrow">${icon?'<div class="mini">'+icon+'</div>':''}<div class="cartTitle"><b>${esc(t)}</b><span>${c||'Цена по запросу'}${subtotal?' × '+qty+' = '+subtotal:''}</span></div><div class="counter"><button data-delta="-1" data-i="${i}" aria-label="${qty===1?'Удалить':'Уменьшить'} ${esc(t)}">${qty===1?'×':'−'}</button>${qty}<button data-delta="1" data-i="${i}" aria-label="Добавить ещё ${esc(t)}">+</button></div></div>`
}
function rows(){
 badge()
 $('#rows').innerHTML=order.length?order.map(row).join('')+'<button class="continue" id="continue">+ Добавить ещё шары</button>':'<p>Можно описать идею в пожеланиях или выбрать шары из каталога.</p><button class="outline" id="choose">Выбрать шары</button>'
 totals()
}
form.onsubmit=async e=>{
 e.preventDefault();if(sending)return
 let v=Object.fromEntries(new FormData(form)),name=clean(v.name),phone=clean(v.phone)
 if(name.length<2||!/[а-яёa-z]/i.test(name))fields.name.setCustomValidity('Введите имя')
 if(!/^[+\d ()-]+$/.test(phone)||!/^([78])?\d{10}$/.test(phone.replace(/\D/g,'')))fields.phone.setCustomValidity('Проверьте номер телефона')
 if(!form.reportValidity())return
 let details=['Макет shary-kovrov',...order.map(r=>r.t+' ('+r.id+') × '+r.qty+(r.c?' · '+r.c:'')),v.day&&'Дата '+v.day.split('-').reverse().join('.'),v.hour&&'Время '+v.hour,v.delivery,estimate().label].filter(Boolean).join(', ')
 let btn=form.querySelector('button'),warning=form.querySelector('.warn')
 if(details.length>3000){warning.textContent='Разделите заказ на две заявки.';return}
 sending=true;warning.textContent='';btn.disabled=true;btn.textContent='Отправляем…';form.inert=true;$('#rows').inert=true;$('.close').disabled=true
 try{
 const res=await fetch(LEAD_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({site:location.hostname,name,phone,details,comment:clean(v.comment),website:v.website}),signal:AbortSignal.timeout(22000)})
 if(!res.ok||!(await res.json()).ok)throw Error()
 order=[];badge();form.reset();saved=null
 openModal('<h2 id="heading">Спасибо, заявка принята!</h2><p>Тестовая заявка отправлена разработчику. Заказ в студии не оформлен.</p><button class="primary" id="done">Вернуться на сайт</button>')
 }catch{warning.innerHTML='Не удалось подтвердить отправку. Данные сохранены в форме. Попробуйте ещё раз или позвоните по номеру <a href="tel:+79913196824">+7 991 319-68-24</a>.'}
 finally{sending=false;form.inert=false;if($('#rows'))$('#rows').inert=false;$('.close').disabled=false;btn.disabled=false;btn.textContent='Отправить заявку'}
}
dialog.oncancel=e=>{if(sending)e.preventDefault()}
function menu(open){$('nav').classList.toggle('open',open);$('.burger').setAttribute('aria-expanded',open)}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false)
 if(dialog.open&&$('.galleryView')){
   if(e.key==='ArrowRight')$('.turns [data-next]:last-child').click()
   if(e.key==='ArrowLeft')$('.turns [data-next]:first-child').click()
 }
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button'),d=b?.dataset
 if(e.target===dialog){let r=dialog.getBoundingClientRect();if(!sending&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()}
 if(b?.matches('.burger')){menu(!$('nav').classList.contains('open'));return}
 menu(false)
 if(!b||sending)return
 if(b.matches('.close,#done,#cancel'))dialog.close()
 if('build'in d)builder()
 if('work'in d)work(+d.work)
 if('next'in d)work(+d.next)
 if('shift'in d)shift(+d.shift)
 if('award'in d)award()
 if('example'in d){const [pic,title,,post]=gallery[+d.example];add('Набор «'+title+'»','пост '+post,'',pic)}
 if('hero'in d){settings.hero=+d.hero;if(!dialog.open){saved=null;settings.colors=[[0,1],[1,5],[1,0],[3,5],[6,1]][settings.hero];settings.num=5;}show();if(dialog.open)refresh();$(dialog.open?'#people [aria-pressed=true]':'#heroes [aria-pressed=true]').focus({preventScroll:true})}
 if('num'in d){settings.num=+d.num;refresh();$('.numbers [aria-pressed=true]').focus({preventScroll:true})}
 if('color'in d){
 let a=settings.colors,i=+d.color
 if(a.includes(i)){if(a.length>1)a.splice(a.indexOf(i),1)}else{if(a.length===3)a.shift();a.push(i)}
 refresh();$('.swatches').children[i].focus({preventScroll:true})
 }
 if(b.id==='compare'){if(saved)saved=null;else{saved=structuredClone(settings);settings.colors=settings.colors.join()==='3,5'?[0,1]:[3,5]}refresh()}
 if(b.id==='restore'||b.id==='keep'){if(b.id==='restore')settings=saved;saved=null;refresh()}
 if(b.id==='addSet'){add(desc(settings),'конструктор','','',structuredClone(settings));saved=null}
 if('group'in d){group=+d.group;limit=8;render();$('.filters [aria-pressed=true]').focus({preventScroll:true})}
 if(b.id==='more'){if(!$('.items .card')){group=-1;$('.find input').value='';limit=8}else limit+=12;render()}
 if('id'in d)detail(+d.id)
 if('change'in d){settings={hero:+d.change,num:5,colors:[[0,1],[1,5],[1,0],[3,5],[6,1]][+d.change]};saved=null;builder()}
 if('add'in d){
   let [id,t,c,,pic]=products[d.add]
   if(id==='9477036'){
     const input=$('#message'),txt=clean(input.value)
     if(!txt){input.setCustomValidity('Введите текст для надписи');input.reportValidity();return}
     t+=' «'+txt+'»'
   }
   add(t,id,c,pic)
 }
 if('cart'in d)cart()
 if('delta'in d){if(!(order[d.i].qty+=+d.delta))order.splice(+d.i,1);rows()}
 if(b.id==='choose'||b.id==='continue'){dialog.close();$('#catalog').scrollIntoView()}
})
dialog.onclose=()=>{show();box.replaceChildren()}
