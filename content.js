'use strict'
const previewPage=window!==parent && location.search==='?preview'
const source=previewPage?parent.previewKovrov():{site:window.SITE_DATA,files:{}}
const original=source.site, T=original.texts, contacts=original.contacts
const picURL=p=>source.files[p]?'data:image/jpeg;base64,'+source.files[p]:p
const catalogCats=original.cats.filter(x=>!x.hidden)
const groups=catalogCats.map(x=>x.name)
const numText=n=>Number(n).toLocaleString('ru-RU')+' ₽'
const feeStart=Number(original.prices.fee), threshold=Number(original.prices.free)||Infinity
const feeText=feeStart?'от '+numText(feeStart):'Бесплатно'
const freeText=threshold<Infinity&&feeStart?T.free.replaceAll('{сумма}',numText(threshold)):''
const itemsLive=original.items.filter(r=>!r.hidden&&r.cat.split(',').some(t=>catalogCats.some(x=>x.id===t)))
const products=itemsLive.map(r=>[r.ref||r.id,r.name,r.price?(r.minimum?'от ':'')+numText(r.price):'',r.cat.split(',').map(t=>catalogCats.findIndex(x=>x.id===t)).filter(i=>i>=0),r.img,r.text])
const gallery=original.gallery.filter(r=>!r.hidden).map(r=>[r.img,r.name,r.text,r.post||r.id])
const dial='tel:+'+contacts.phone.replace(/\D/g,'').replace(/^(?:8(?=\d{10}$)|(?=\d{10}$))/,'7')
;(()=>{
 const qs=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const keys={"Воздушное":"t0","Настроение":"t1","Каталог":"t2","Конструктор":"t3","Работы":"t4","Доставка":"t5","Отзывы":"t6","Контакты":"t7","0":"t8","Гелиевые шары":"t9","в Коврове":"t10","Выберите героя и соберите к нему фонтан из шаров. Сравните два набора рядом.":"t11","Собрать свой набор":"t12","В каталог":"t13","Выберите героя":"t14","Условия":"t15","Каталог шаров":"t16","По умолчанию":"t17","Сначала дешевле":"t18","Сначала дороже":"t19","Наборы с гелием":"t20","На ярмарке в Коврове ↗":"t21","Меня зовут":"t22","Мария":"t23","Я собираю наборы гелиевых шаров в Коврове. На выписку можно выбрать пастельные шары с серебряными звёздами, а на день рождения добавить к фонтану цифру или любимого героя.":"t24","В 2026 году мы впервые участвовали в ярмарке «Сделано в Коврове» и победили в своей номинации.":"t25","Расскажите, кого хотите удивить. Подберу шары под ваш праздник и бюджет.":"t26","Подобрать шары":"t27","Доставка и заказ":"t28","Выберите шары поштучно или добавьте в заказ целый набор. Укажите дату и время. Я перезвоню, чтобы согласовать состав, стоимость и доставку.":"t29","Оставить заявку":"t30","Отзывы покупателей":"t31","★ 5,0 · 3 отзыва в ВК ↗":"t32","Группа ВКонтакте ↗":"t33"}
 const it=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
 while(it.nextNode()){
  const n=it.currentNode,t=n.data.trim(),k=keys[t]
  if(k&&k!=='t8')n.data=n.data.replace(t,()=>T[k])
 }
 document.title=T.title
 for(const [k,v] of Object.entries(original.theme))document.documentElement.style.setProperty('--'+k,v)
 for(const a of all('a[href^="tel:"]')){
   a.href=dial;a.setAttribute('aria-label','Позвонить '+contacts.phone)
   ;(a.querySelector('span')||a).textContent=contacts.phone
 }
 qs('footer .wrap>span').textContent=contacts.address
 qs('footer .outline').href=contacts.vk
 qs('#reviews a').href=contacts.reviews
 if(contacts.avito){
   const a=qs('footer .outline').cloneNode(false);a.textContent='Авито ↗';a.href=contacts.avito;qs('footer .social-links').append(a)
 }
 qs('.strip strong').textContent=T.shipping+' '+feeText.toLowerCase()
 qs('.find input').placeholder=T.search
 for(const e of all('.brand img'))e.src=picURL(original.photos.logo)
 qs('link[rel=icon]').href=picURL(original.photos.logo)
 qs('.portrait').src=picURL(original.photos.portrait);qs('.portrait').alt=T.t23
 qs('.award img').src=picURL(original.photos.award);qs('.award img').alt=T.award
 for(const r of original.faq.filter(x=>!x.hidden)){
  const d=document.createElement('details'),q=document.createElement('summary'),a=document.createElement('p')
  q.textContent=r.q;a.textContent=(r.id==='q0'?[T.local+' '+feeText.toLowerCase()+'.',freeText,r.a].filter(Boolean).join(' '):r.a)
  d.open=!qs('.faq details');d.append(q,a);qs('.faq').append(d)
 }
 for(const r of original.reviews.filter(x=>!x.hidden)){
  const b=document.createElement('blockquote'),c=document.createElement('cite')
  c.textContent=r.name;b.append('«'+r.text+'»',c);qs('.quotes').append(b)
 }
 const show=original.show
 for(const k of ['about','gallery','reviews']){
  const hide=!show[k]||k==='gallery'&&!gallery.length||k==='reviews'&&!qs('.quotes cite')
  qs('#'+k).hidden=hide
  if(qs('nav a[href="#'+k+'"]'))qs('nav a[href="#'+k+'"]').hidden=hide
 }
 qs('.award').hidden=!show.award;qs('.strip').hidden=!show.strip
 for(const e of all('[data-build],.choose'))e.hidden=!show.builder
 if(!show.builder)qs('.hero').classList.add('still')
 for(const e of all('[data-shift]'))e.hidden=gallery.length<2
 if(previewPage)qs('.master-link').hidden=true
})()
