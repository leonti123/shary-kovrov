'use strict'
;(()=>{
  if(previewPage)return
  const MASTER_URL='https://script.google.com/macros/s/AKfycbwWm20rBkegfXnDWpYkS540OWrmXJ8pYnXqCRAiwFLfycSR5bEuLWYEyPz4ibvzGNoE/exec'
  const key='shary-kovrov-master-v1'
  let editor=false,site,photoURL
  const sessionKey = key + '-session'
  let token, db, base, files = {}, busy = false, writingFailed = false
  let pending = Promise.resolve(), messageTimer
  const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')

const LISTS={items:['name'],cats:['name'],reviews:['name','text'],faq:['q','a'],gallery:['name','img'],heroes:['name'],zones:['name']};
function photoPaths(data){
 return Object.values(data.photos).concat(...Object.keys(LISTS).map(k=>data[k].map(r=>r.img))).filter(Boolean)
}
function validData(data){
 const flat=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>/^[a-zA-Z0-9]{1,48}$/.test(k)&&k!=='constructor'&&['string','boolean'].includes(typeof o[k])&&String(o[k]).length<=4000);
 if(!data||data.v!==1||!['texts','contacts','photos','prices','show','theme'].every(k=>flat(data[k])))return false;
 const c=data.contacts;
 if(!/^[78]?\d{10}$/.test(String(c.phone).replace(/\D/g,''))||![c.vk,c.reviews].every(url=>/^https:\/\/(?:www\.)?vk\.(?:com|ru)\/[^\s]+$/i.test(url))||c.avito&&!/^https:\/\/(?:www\.)?avito\.ru\/[^\s]+$/i.test(c.avito))return false;
 if(!['fee','free'].every(k=>/^\d{1,7}$/.test(data.prices[k]))||!Object.values(data.theme).every(v=>/^#[0-9a-f]{6}$/i.test(v)))return false;
 for(const k in LISTS){
   const rows=data[k],ids=new Set()
   if(!Array.isArray(rows)||rows.length>1000)return false
   for(const r of rows){
    if(!flat(r)||!(/^[a-z0-9_-]{1,48}$/i.test(r.id))||ids.has(r.id)||!LISTS[k].every(f=>typeof r[f]==='string'&&r[f].trim()))return false
    ids.add(r.id)
   }
 }
 const cats=new Set(data.cats.map(r=>r.id))
 if(!data.zones.length||!data.cats.length||data.heroes.length!==5||!data.items.every(r=>typeof r.cat==='string'&&r.cat.split(',').every(t=>cats.has(t))&&/^\d{0,7}$/.test(r.price)))return false
 return photoPaths(data).every(p=>/^img\/[a-z0-9_-]+\.(?:jpg|webp)$/.test(p)||/^img\/u\/[a-f0-9]{32}\.jpg$/.test(p))
}
  function el(tag, text, cls) {
    const node = document.createElement(tag)
    if (text != null) node.textContent = text
    if (cls) node.className = cls
    return node
  }
  function button(label, fn, cls) {
    const b = el('button',label,cls)
    b.type = 'button'
    b.onclick = fn
    return b
  }
  const ui = el('div',null,'master-ui')
  const frame=el('iframe',null,'master-frame')
  frame.title='Предпросмотр черновика'
  frame.hidden=true
  document.body.append(frame)
  const sheet = el('section',null,'master-sheet')
  sheet.setAttribute('role','dialog')
  sheet.setAttribute('aria-labelledby','master-title')
  const bar = el('div',null,'master-bar')
  const counter = el('span')
  new ResizeObserver(()=>frame.style.setProperty('--bar-height',bar.offsetHeight+'px')).observe(bar)
  const publish = button('Опубликовать на сайте',save,'master-primary')
  const status = el('div',null,'master-status')
  status.setAttribute('role','status')
  const tools = el('div',null,'master-tools')
  tools.append(button('Меню',menuPage),button('Посмотреть',previewDraft),button('Выйти',exit))
  bar.append(tools,counter,publish)
  sheet.hidden = bar.hidden = true
  ui.append(sheet,status,bar)
  document.body.append(ui)

  // При открытой экранной клавиатуре панель остаётся над ней.
  function fitViewport() {
    const view = window.visualViewport
    if (!view || view.scale!==1) return
    ui.style.setProperty('--master-height',view.height+'px')
    ui.style.bottom = Math.max(0,innerHeight-view.height-view.offsetTop)+'px'
  }
  window.visualViewport?.addEventListener('resize',fitViewport)
  window.visualViewport?.addEventListener('scroll',fitViewport)
  fitViewport()

  function message(text,keep=false) {
    clearTimeout(messageTimer)
    status.textContent = text
    if (!keep) messageTimer = setTimeout(()=>status.textContent='',6000)
  }
  function lockPage(locked) {
    for (const child of document.body.children) if (child !== ui) child.inert = locked
    document.documentElement.classList.toggle('master-locked',locked)
  }
  function close() {
    if (busy) return
    sheet.hidden = true
    sheet.replaceChildren()
    lockPage(false)
    if (!editor && location.hash==='#master') history.replaceState(null,'',location.pathname+location.search)
  }
  function page(title,back) {
    const top = el('div',null,'master-top')
    const heading = el('h2',title)
    heading.id = 'master-title'
    heading.tabIndex = -1
    if (back) top.append(button('Назад',back))
    top.append(heading,button('Закрыть',()=>{if(editor)previewDraft();else close()}))
    const body = el('div',null,'master-body')
    sheet.replaceChildren(top,body)
    sheet.hidden = false
    lockPage(true)
    heading.focus({preventScroll:true})
    fitViewport()
    return body
  }
  ui.onclick = e=>{if(e.target===ui&&!busy)(editor?previewDraft():close())}
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && !sheet.hidden&&!busy)(editor?previewDraft():close())})

  // Фото храним отдельно от текста, чтобы при вводе каждой буквы не переписывать мегабайты.
  function openDB() {
    return new Promise((resolve,reject)=>{
      const req = indexedDB.open(key,1)
      req.onupgradeneeded = ()=>req.result.createObjectStore('editor')
      req.onerror = ()=>reject(req.error)
      req.onsuccess = ()=>resolve(req.result)
    })
  }
  function readDraft() {
    return new Promise((resolve,reject)=>{
      const tx = db.transaction('editor'), store = tx.objectStore('editor')
      const meta = store.get('meta'), photos = store.get('photos')
      tx.oncomplete = ()=>resolve({...meta.result,files:photos.result || {}})
      tx.onabort = ()=>reject(tx.error)
    })
  }
  function storeDraft(withPhotos=false) {
    pending = new Promise((resolve,reject)=>{
      const tx = db.transaction('editor','readwrite'), store = tx.objectStore('editor')
      store.put({site,base},'meta')
      if (withPhotos || writingFailed) store.put(files,'photos')
      tx.oncomplete = resolve
      tx.onabort = ()=>reject(tx.error)
    }).then(()=>{writingFailed=false}).catch(()=>{
      writingFailed = true
      message('Мало места или недоступна память браузера. Не закрывайте страницу, правки остались только на экране.',true)
    })
  }

  function referenced(data=site){return new Set(photoPaths(data))}
  function changes() {
    let count = 0
    for (const k of ['texts','contacts','photos','prices','show','theme']) {
      for (const name in site[k]) if (site[k][name] !== base[k][name]) count++
    }
    for (const k in LISTS) {
      const was = new Map(base[k].map(row=>[row.id,row]))
      for (const row of site[k]) {
        if (JSON.stringify(row)!==JSON.stringify(was.get(row.id))) count++
        was.delete(row.id)
      }
      count += was.size
      const ids = site[k].map(row=>row.id)
      if (!was.size && ids.length===base[k].length && ids.some((id,i)=>id!==base[k][i].id)) count++
    }
    return count
  }
  function updateCount() {
    counter.textContent = 'Не опубликовано: '+changes()
  }
  function changed(withPhotos=false) {
    const paths = referenced()
    for (const path in files) if (!paths.has(path)) {
      delete files[path]
      withPhotos = true
    }
    updateCount()
    storeDraft(withPhotos)
  }
  async function api(data) {
    const res = await fetch(MASTER_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify(data),signal:AbortSignal.timeout(120000)})
    if (!res.ok) throw Error()
    return res.json()
  }
  async function enter() {
    db = await openDB()
    const draft = await readDraft()
    // После публикации Pages ещё пару минут может отдавать прошлую версию.
    const restore = draft.site && (draft.site.rev>original.rev ||
      JSON.stringify(draft.site)!==JSON.stringify(draft.base))
    site = restore ? draft.site : structuredClone(original)
    base = restore ? draft.base : original
    files = restore ? draft.files : {}
    if (site.rev===original.rev) {
      for (const path of referenced(original)) delete files[path]
    }
    sessionStorage.setItem(sessionKey,token)
    photoURL = path=>files[path] ? 'data:image/jpeg;base64,'+files[path] : path

    editor=true
    document.body.classList.add('master-active')
    updateCount();bar.hidden=false
    window.previewKovrov=()=>({site,files})
    menuPage()
    if(site.rev<original.rev)message('Сайт обновили на другом устройстве. Проверьте черновик перед публикацией.',true)
    else if(changes())message('Восстановлен неопубликованный черновик.')
  }
  function login() {
    const body = page('Вход для мастера')
    const form = el('form'), label = el('label','Пароль мастера'), input = el('input')
    input.type = 'password'
    input.required = true
    input.autocomplete = 'current-password'
    const submit = el('button','Войти','master-primary')

    label.append(input)
    form.append(label,submit)
    body.append(form)
    input.focus({preventScroll:true})
    form.onsubmit = async e=>{
      e.preventDefault()
      submit.disabled = true
      try {
        const res = await api({a:'login',pw:input.value})
        if (!form.isConnected) return
        if (!res.ok) return message(res.err==='locked'?'Слишком много попыток. Повторите через 15 минут.':res.err==='not_configured'?'Вход ещё не настроен.':'Неверный пароль.')
        input.value = ''
        token = res.token
        await enter()
      } catch { message(token?'Разрешите хранение данных в браузере.':'Не удалось войти. Проверьте интернет.') }
      finally { submit.disabled = false }
    }
  }
  async function start() {
    if (editor) return menuPage()
    try {
      token = sessionStorage.getItem(sessionKey)
      if (token && (await api({a:'check',token})).ok) return await enter()
    } catch {}
    token = null
    login()
  }
  async function exit() {
    if (busy) return
    await pending
    if (writingFailed && !confirm('Черновик не сохранился. Выйти и потерять правки?')) return
    sessionStorage.removeItem(sessionKey)
    history.replaceState(null,'',location.pathname+location.search)
    location.reload()
  }
  function setBusy(value) {
    busy = value
    sheet.inert = bar.inert = value
    if (sheet.hidden) lockPage(value)
  }
  async function compress(file) {
    const source = new Image()
    const src = URL.createObjectURL(file)
    try {
      source.src = src
      await source.decode()
      const ratio = Math.min(1,1600/Math.max(source.naturalWidth,source.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1,Math.round(source.naturalWidth*ratio))
      canvas.height = Math.max(1,Math.round(source.naturalHeight*ratio))
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#fff'
      ctx.fillRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(source,0,0,canvas.width,canvas.height)
      for (const q of [.86,.76,.62]) {
        const b64 = canvas.toDataURL('image/jpeg',q).split(',')[1]
        if (b64 && b64.length<=3000000) return b64
      }
      throw Error()
    } finally { URL.revokeObjectURL(src) }
  }
  function pickFiles(multiple,fn,done) {
    const input = el('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.multiple = multiple
    input.onchange = async ()=>{
      if (!input.files.length || busy) return
      setBusy(true)
      message('Готовим фото…',true)
      let ok = 0
      try {
        for (const file of [...input.files].slice(0,20)) {
          try {
            const path = 'img/u/'+uid()+'.jpg'
            files[path] = await compress(file)
            fn(path)
            ok++
          } catch {}
        }
        changed(true)

        message(ok ? (ok>1 ? 'Добавлено фото: '+ok : 'Фото готово') : 'Не удалось открыть фото. Попробуйте JPG или PNG.')
      } finally { setBusy(false); done?.() }
    }
    input.click()
  }
  function photo(row,name,preview) {
    pickFiles(false,path=>{
      row[name] = path
      if (preview) { preview.hidden = false;preview.src = photoURL(path); if(!preview.parentElement.dataset.main)preview.nextSibling.textContent="Заменить фото" }
    })
  }
  function photoButton(body,row,name,label) {
    const img = el('img')
    img.alt = ''
    img.hidden = !row[name]
    if (row[name]) img.src = photoURL(row[name])
    const b = button(label,()=>photo(row,name,img),'master-row')
    if(row===site.photos)b.dataset.main='1'
    b.prepend(img)
    body.append(b)
    return img
  }
  function field(body,label,row,name,refresh,type='text',hint) {
    if (type==='check') {
      const wrap = el('label',null,'master-check'), input = el('input')
      input.type = 'checkbox'
      input.checked = !!row[name]
      input.onchange = ()=>{row[name] = input.checked;refresh?.();changed()}
      wrap.append(input,label)
      body.append(wrap)
      return input
    }
    const wrap = el('label',label)
    const options = Array.isArray(type)
    const input = el(options?'select':type==='long'?'textarea':'input')
    if (options) for (const item of type) input.add(new Option(item.name,item.id))
    else if (type==='price') {
      input.inputMode = 'numeric'
      input.maxLength = 9
    } else if (type==='long') input.rows = 4
    else input.type = type
    if (hint) input.placeholder = hint
    input.value = row[name] ?? ''
    input[options?'onchange':'oninput'] = ()=>{
      if(type==='price'){
        input.value=input.value.replace(/[^\d]/g,'').slice(0,7)
        if(input.value)input.value=String(Number(input.value))
      }
      row[name] = input.value
      refresh?.()
      changed()
    }
    wrap.append(input)
    body.append(wrap)
    return input
  }
  const sections={
   items:['Товары','Добавить товар'],cats:['Категории','Добавить категорию'],gallery:['Галерея','Добавить набор'],
   heroes:['Герои конструктора'],zones:['Зоны доставки','Добавить зону'],reviews:['Отзывы','Добавить отзыв'],faq:['Вопросы и ответы','Добавить вопрос']
  }
  function menuPage(){
    const body=page('Режим мастера')
    const links=[
      ['Товары · '+site.items.length,()=>list('items')],['Категории',()=>list('cats')],
      ['Доставка и заказ',delivery],['Телефон, адрес и ссылки',contactPage],
      ['Шапка и первый экран',()=>copyPage('Шапка и первый экран',['title',...range(0,7),...range(9,15)])],
      ['Герои конструктора',()=>list('heroes')],['Галерея',()=>list('gallery')],
      ['О мастере и фотографии',mainPhotos],['Отзывы',()=>list('reviews')],['Вопросы и ответы',()=>list('faq')],
      ['Тексты и кнопки',()=>copyPage('Тексты и кнопки',[...range(16,20),'t31','t32','t33','builder','builderNote','galleryNote','letter','letterNote','itemNote','example','add','search'])],
      ['Разделы и цвета',design],['Как работать',help]
    ]
    for(const [name,fn] of links)body.append(button(name,fn,'master-row'))
    body.append(button('Сбросить черновик',async()=>{
      if(!confirm('Убрать все неопубликованные изменения на этом устройстве?'))return
      site=structuredClone(base.rev>original.rev?base:original);base=structuredClone(site);files={}
      changed(true);close();message('Черновик сброшен')
    },'master-delete'))
  }
  function help(){
    const b=page('Как работать',menuPage)
    for(const [h,t] of [
      ['1. Меню','В разделе «Товары» нажмите на нужный товар или добавьте новый. Можно выбрать несколько категорий. Пустая цена означает расчёт по запросу.'],
      ['2. Фотографии','Выберите фото с телефона. Оно уменьшится автоматически. Удалять товар необязательно, его можно временно скрыть.'],
      ['3. Предпросмотр','Нажмите «Готово», затем «Посмотреть». Это ваш черновик. До публикации его видно только здесь. С черновика заявки не отправляются.'],
      ['4. Публикация','Нажмите «Опубликовать на сайте» и дождитесь подтверждения. Через несколько минут обновите сайт. Если его уже изменили на другом устройстве, сохраните свои тексты отдельно и сбросьте устаревший черновик.'],
      ['5. Выход','Нажмите «Выйти». Черновик останется в этом браузере. На чужом телефоне сбросьте неопубликованные правки перед выходом.']
    ])b.append(el('strong',h),el('p',t))
  }
  function previewDraft(){
    if(busy)return
    message('')
    if(!valid())return
    close()
    frame.hidden=false
    frame.src=location.pathname+'?preview'
    document.documentElement.classList.add('master-preview')
  }
  const range=(i,j)=>Array.from({length:j-i+1},(_,x)=>'t'+(i+x))
  const labels={title:'Название вкладки',shipping:'Доставка на первом экране',local:'Где действует тариф',free:'Бесплатная доставка. Вместо {сумма} подставится порог',cartNote:'Подсказка к заказу',builder:'Заголовок конструктора',builderNote:'Пояснение к эскизу',letter:'Кнопка примерки',letterNote:'Пояснение к надписи',itemNote:'Подсказка о наличии',galleryNote:'Пояснение в галерее',award:'Заголовок фотографии награды',example:'Кнопка в галерее',add:'Добавление в заказ',submit:'Кнопка отправки',search:'Поиск',comment:'Пример пожелания',t9:'Заголовок',t10:'Город',t11:'Описание',t23:'Имя мастера',t24:'Рассказ о себе',t25:'Второй абзац',t26:'Подсказка',t29:'Как заказать',t32:'Рейтинг и подпись ссылки'}
  function copyFields(b,keys){
    for(const k of keys)field(b,labels[k]||original.texts[k],site.texts,k,null,original.texts[k].length>40?'long':'text')
  }
  function done(b,fn=menuPage){b.append(button('Готово',fn,'master-primary'))}
  function copyPage(name,keys){
    const b=page(name,menuPage);copyFields(b,keys);done(b)
  }
  function contactPage(){
    const b=page('Контакты',menuPage)
    for(const [k,l] of Object.entries({phone:'Телефон',address:'Адрес',vk:'Группа ВКонтакте',reviews:'Отзывы ВКонтакте',avito:'Профиль на Авито (по желанию)'}))field(b,l,site.contacts,k)
    done(b)
  }
  function delivery(){
    const b=page('Доставка и заказ',menuPage)
    field(b,'Доставка от, ₽',site.prices,'fee',null,'price')
    field(b,'Бесплатно при заказе от, ₽ (0 отключает акцию)',site.prices,'free',null,'price')
    b.append(el('p','Тариф применяется к первой зоне. Для остальных стоимость уточняется при заказе.'),button('Зоны доставки',()=>list('zones')))
    copyFields(b,['shipping','local','free',...range(28,30),'cartNote','submit','comment'])
    done(b)
  }
  function mainPhotos(){
    const b=page('О мастере и фото',menuPage)
    for(const [k,label] of Object.entries({logo:'Логотип',portrait:'Фото в блоке о мастере',award:'Награда',letter:'Шар для примерки, крупно по центру'}))photoButton(b,site.photos,k,label)
    copyFields(b,[...range(21,27),'award']);done(b)
  }
  function design(){
    const b=page('Разделы и цвета',menuPage)
    for(const [k,l] of Object.entries({strip:'Полоса доставки',builder:'Конструктор',gallery:'Галерея',about:'О мастере',award:'Награда',reviews:'Отзывы'}))field(b,l,site.show,k,null,'check')
    for(const [k,l] of Object.entries({ink:'Текст и подвал',teal:'Акцент',cream:'Фон страницы',peach:'Фон галереи'}))field(b,l,site.theme,k,null,'color')
    done(b)
  }
  function list(k,query='',pos=0){
    const [title,add]=sections[k],body=page(title,k==='zones'?delivery:menuPage)
    const rows=site[k]
    if(add)body.append(button(add,()=>{
      const row={id:uid(),name:'',hidden:false}
      if(k==='items')Object.assign(row,{cat:(site.cats.find(c=>!c.hidden)||site.cats[0]).id,price:'',minimum:false,img:'',text:''})
      if(k==='gallery')Object.assign(row,{img:'',text:''})
      if(k==='faq')Object.assign(row,{q:'',a:''})
      rows.splice(k==='zones'||k==='faq'?rows.length:0,0,row)
      changed();edit(k,row,()=>list(k))
    },'master-primary'))
    if(k==='heroes')body.append(el('p','Первый герой показывается на главной. Для замены лучше взять фото одной фигурки на светлом фоне.'))
    if(k==='cats')body.append(el('p','Если скрыть категорию, её товары останутся в других выбранных категориях.'))
    const search=el('input');search.type='search';search.placeholder='Поиск';search.value=query
    if(k==='items'||rows.length>8)body.append(search)
    const block=el('div',null,'master-list');body.append(block)
    function draw(){
      block.replaceChildren()
      for(const row of rows){
        const title=(row.hidden?'Скрыто · ':'')+(row.q||row.name||'Без названия')+(row.price?' · '+(row.minimum?'от ':'')+numText(row.price):'')
        if(!title.toLowerCase().includes(search.value.trim().toLowerCase()))continue
        const btn=button(title,()=>{const y=body.scrollTop;edit(k,row,()=>list(k,search.value,y))},'master-row')
        if(row.img){const img=el('img');img.loading='lazy';img.src=photoURL(row.img);btn.prepend(img)}
        block.append(btn)
      }
    }
    search.oninput=draw;draw();body.scrollTop=pos
  }
  function edit(k,row,back){
    const b=page(sections[k][0],back),rows=site[k],i=rows.indexOf(row),fixed=k==='heroes'||k==='zones'&&i===0||row.id==='q0'||row.ref==='9477036'
    const isCustom=row.ref==='9477036'
    if('img' in row&&!isCustom){
      photoButton(b,row,'img',row.img?'Заменить фото':'Выбрать фото')
      if(row.img&&k!=='gallery')b.append(button(k==='heroes'?'Вернуть исходное фото':'Убрать фото',()=>{row.img='';changed(true);edit(k,row,back)}))
    }
    if(k==='faq'){
      field(b,'Вопрос',row,'q')
      if(row.id==='q0')b.append(el('p','Суммы подставляются из раздела «Доставка и заказ».'))
      field(b,'Ответ',row,'a',null,'long')
    }else field(b,k==='reviews'?'Имя автора':'Название',row,'name')
    if(k==='heroes'){
      field(b,'Цена фигурки с гелием, ₽',row,'price',null,'price','По запросу')
      b.append(el('p','Укажите цену одной фигурки без фонтана. Если оставить поле пустым, сайт рассчитает только шары. Цены шаров берутся из товаров «Воздушные шары пастель», «Металлик и перламутр» и «Латексные шары хром».'))
    }
    if(k==='items'){
      field(b,'Цена, ₽ (пусто, если по запросу)',row,'price',null,'price')
      field(b,'Показывать «от» перед ценой',row,'minimum',null,'check')
      b.append(el('strong','Категории'))
      for(const cat of site.cats){
        const temp={value:row.cat.split(',').includes(cat.id)}
        field(b,cat.name,temp,'value',()=>{
          const ids=new Set(row.cat.split(',').filter(Boolean))
          if(temp.value)ids.add(cat.id);else ids.delete(cat.id)
          row.cat=[...ids].join(',')
        },'check')
      }
    }
    if(['items','gallery','reviews'].includes(k))field(b,k==='reviews'?'Отзыв':'Описание',row,'text',null,'long')
    if(!['zones','heroes'].includes(k))field(b,'Временно скрыть',row,'hidden',null,'check')
    done(b,back)
    if(!fixed){
      const offset=['faq','zones'].includes(k)?1:0
      const move=to=>{rows.splice(i,1);rows.splice(to,0,row);changed();edit(k,row,back)}
      if(i>offset)b.append(button('В начало списка',()=>move(offset)),button('На позицию выше',()=>move(i-1)))
      if(i<rows.length-1)b.append(button('На позицию ниже',()=>move(i+1)))
      b.append(button('Удалить',()=>{
        if(k==='cats'&&(rows.length===1||site.items.some(x=>x.cat.split(',').includes(row.id))))return message('Перенесите товары в другую категорию или скройте эту.')
        if(!confirm('Удалить запись? Изменение вступит в силу после публикации.'))return
        rows.splice(i,1);changed(true);back()
      },'master-delete'))
    }
  }
  function valid(){
    for(const k of Object.keys(sections)){
      const row=site[k].find(r=>!LISTS[k].every(f=>r[f]?.trim())||k==='items'&&!r.cat)
      if(row){edit(k,row,()=>list(k));message('Заполните обязательные поля. Товару нужна категория, набору в галерее нужен снимок.');return false}
    }
    if(!site.cats.some(r=>!r.hidden)){message('Оставьте хотя бы одну видимую категорию.');return false}
    if(!validData(site)){message('Проверьте телефон, ссылки, суммы доставки и длину текстов.');return false}
    return true
  }
  async function save() {
    if (busy) return

    if (!changes()) return message('Все правки уже опубликованы.')
    if (!valid()) return
    setBusy(true)
    message('Публикуем, не закрывайте страницу…',true)
    try {
      const published = referenced(base)
      const result = await api({a:'save',base:site.rev,token,data:site,
        files:Object.entries(files).filter(([path])=>!published.has(path)).map(([path,b64])=>({path,b64}))})
      if (!result.ok) {
        const errors = {
          auth:'Вход истёк. Нажмите «Выйти» и войдите снова, правки сохранятся.',
          conflict:'Сайт уже обновили с другого устройства. Черновик остался здесь.',
          too_big:'Слишком много данных за раз. Опубликуйте часть фото, потом остальные.',
          too_many_files:'Слишком много новых фото за раз. Опубликуйте часть, потом остальные.',
          bad_file:'Не получилось с новыми фото. Замените их и попробуйте снова.',
          bad_data:'Проверьте заполнение полей.',
          no_gh_token:'Публикация ещё не подключена.'
        }
        return message(errors[result.err] || 'Не удалось опубликовать. Попробуйте ещё раз.',true)
      }
      if(!Number.isSafeInteger(result.rev)||result.rev!==site.rev+1)throw Error()
      site.rev = result.rev
      base = structuredClone(site)
      updateCount()
      storeDraft(true)
      message('Опубликовано! Через 1–2 минуты все увидят изменения.',true)
    } catch { message('Нет ответа от сервера. Проверьте интернет и обновите страницу, черновик сохранён.',true) }
    finally { setBusy(false) }
  }
  $('#master-open').addEventListener('click',e=>{
    e.preventDefault()
    if (location.hash!=='#master') history.replaceState(null,'','#master')
    start()
  })
  addEventListener('hashchange',()=>{if(location.hash==='#master') start()})
  if (location.hash==='#master') start()
})()
