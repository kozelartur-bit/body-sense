const $ = id => document.getElementById(id)
const modal = document.querySelector('dialog')
const icon = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
const heart = icon('M12 21 3 12C-2 5 7 0 12 6 17 0 26 5 21 12Z')
const chevron = icon('M9 5l7 7-7 7')
const bag = icon('M4 7h16l1 14H3L4 7M8 9V6a4 4 0 0 1 8 0v3')
const zoom = icon('M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6')
const insta = '<a class="black" target="_blank" rel="noopener" href="https://www.instagram.com/bodysense.by/">Открыть Instagram</a>'
const pic = file => 'looks/'+file+'.webp'
const num = i => String(i+1).padStart(2,'0')
const label = l => l.name+' · '+l.color
const find = id => looks.find(l => l.id===id)
const saved = key => {
  try {
    const ids = JSON.parse(localStorage.getItem('bs-'+key+'-v2'))
    return Array.isArray(ids) ? ids.filter(find) : []
  } catch { return [] }
}
let current = 0, photo = 0
let fav = saved('fav'), cart = saved('cart')
const preferences = new Map()
const save = () => {
  try {
    localStorage.setItem('bs-cart-v2', JSON.stringify(cart))
    localStorage.setItem('bs-fav-v2', JSON.stringify(fav))
  } catch {}
  $('likes').innerHTML=heart+(fav.length || '')
  $('bag').innerHTML=bag+'('+cart.length+')'
  $('favorite').innerHTML=heart
  const on = fav.includes(looks[current].id)
  $('favorite').setAttribute('aria-pressed',String(on))
  $('favorite').setAttribute('aria-label',on?'Убрать из избранного':'В избранное')
  $('add').innerHTML=bag+(cart.includes(looks[current].id)?'В корзине':'Добавить в корзину')
}
const slides = looks.map((look,i) => {
  const b=document.createElement('button')
  b.className='model'
  b.innerHTML='<img draggable="false" alt="'+label(look)+'"><span class="zoom">'+zoom+'</span>'
  b.onclick=() => i===current ? openPhoto() : show(i)
  $('stage').append(b)
  return b
})
function show(i) {
  current=(i+looks.length)%looks.length
  photo=0
  slides.forEach((b,k) => {
    let d=k-current
    if(d>looks.length/2) d-=looks.length
    if(d< -looks.length/2) d+=looks.length
    const a=Math.abs(d)
    if(a<=2) b.firstChild.src=pic(looks[k].images[0])
    b.tabIndex=a>1 ? -1 : 0
    b.setAttribute('aria-hidden',String(a>1))
    b.setAttribute('aria-label',(d?'Открыть образ ':'Увеличить фото ')+label(looks[k]))
    b.dataset.d=Math.min(2,Math.max(-2,d))
  })
  const l=looks[current]
  $('number').textContent='ОБРАЗ '+num(current)
  $('counter').innerHTML=num(current)+' <span class="muted"> / '+looks.length+'</span>'
  $('info').innerHTML='<h2>'+l.tone.replace('Grey','Light Grey')+'</h2><h3>'+l.name+'</h3><p>'+l.description+'</p>'
  $('color').innerHTML='Цвет <span>'+l.color+'</span>'
  $('swatches').replaceChildren()
  looks.forEach((alt,k) => {
    if(alt.group!==l.group) return
    const b=document.createElement('button')
    b.style.setProperty('--tone',alt.hex)
    b.title=alt.color
    b.setAttribute('aria-label',alt.color)
    b.setAttribute('aria-pressed',String(current===k))
    b.onclick=()=>{show(k);$('swatches').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
    $('swatches').append(b)
  })
  $('photos').innerHTML=l.images.map((f,j)=>'<button aria-label="Фото '+(j+1)+'"><img alt="" src="'+pic(f)+'"></button>').join('')
  const thumbs=Array.from($('photos').children)
  thumbs.forEach((b,k)=>b.onclick=()=>k===photo ? openPhoto() : setPhoto(k))
  $('photos').scrollLeft=0
  $('sizes').textContent=l.id==='long-Black'?'Размеры в подборке — XS–S и M':''
  setPhoto(0)
  save()
}
function setPhoto(n) {
  const l=looks[current]
  photo=(n+l.images.length)%l.images.length
  const img=slides[current].firstChild
  img.src=pic(l.images[photo])

  Array.from($('photos').children).forEach((b,j)=>b.setAttribute('aria-pressed',String(photo===j)))
  if($('full')){
    $('full').src=img.src
    $('zoomCount').textContent=(photo+1)+' / '+l.images.length
  }
}
function panel(title,html,mode='') {
  modal.className=mode
  $('title').textContent=title
  $('content').innerHTML=html
  if(!modal.open) modal.showModal()
  modal.scrollTop=0
}
function openPhoto(){
  const l=looks[current]
  panel(l.tone,'<div class="big"><img id="full" alt="'+label(l)+'"></div><div class="controls"><button id="lastPhoto" aria-label="Предыдущее фото">'+chevron+'</button><span id="zoomCount"></span><button id="nextPhoto" aria-label="Следующее фото">'+chevron+'</button></div>','zoomed')
  $('lastPhoto').onclick=()=>setPhoto(photo-1)
  $('nextPhoto').onclick=()=>setPhoto(photo+1)
  $('lastPhoto').parentElement.hidden=l.images.length===1
  swipe($('full'),d=>setPhoto(photo+d))
  setPhoto(photo)
}
function swipe(el,move) {
  let start
  el.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]})
  el.addEventListener('pointercancel',()=>start=null)
  el.addEventListener('pointerup',e=>{
    if(!start) return
    const dx=start[0]-e.clientX, dy=start[1]-e.clientY
    start=null
    if(Math.abs(dx)>35 && Math.abs(dx)>Math.abs(dy)){
      move(Math.sign(dx))
      const cancel=e=>{e.preventDefault();e.stopPropagation()}
      el.addEventListener('click',cancel,{once:true,capture:true})
      setTimeout(()=>el.removeEventListener('click',cancel,true),300)
    }
  })
}
swipe($('stage'),d=>show(current+d))
let last=0
$('stage').onwheel=e=>{
  if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)) return
  e.preventDefault()
  if(Date.now()-last>650){show(current+Math.sign(e.deltaX));last=Date.now()}
}
for(const [id,d] of [['prev',-1],['next',1]]) {
  $(id).innerHTML=chevron
  $(id).onclick=()=>show(current+d)
}
document.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  const step=e.key==='ArrowLeft'?-1:1
  if(!modal.open)show(current+step)
  else if(modal.classList.contains('zoomed')) setPhoto(photo+step)
}
$('closeDialog').onclick=()=>modal.close()
modal.onclick=e=>{
  if(e.target===modal && e.clientX<modal.getBoundingClientRect().left)modal.close()
}
modal.onclose=()=>{
  $('content').replaceChildren()
  const b=$('photos').querySelector('[aria-pressed=true]')
  if(b) $('photos').scrollLeft=b.offsetLeft-30
}
$('favorite').onclick=()=>{
  const id=looks[current].id
  fav=fav.includes(id)?fav.filter(x=>x!==id):[...fav,id]
  save()
}
function catalog(favorites=false) {
  const items=favorites?fav.map(find):looks
  if(!items.length){
    panel('Избранное','<p>Нажми на сердечко рядом с названием образа, чтобы сохранить его здесь.</p><button class="black" id="browse">Открыть каталог</button>')
    $('browse').onclick=()=>catalog()
    return
  }
  const filters=['Все',...new Set(items.map(l=>l.category))]
  panel(favorites?'Избранное':'Каталог','<div id="filters"></div><div id="grid"></div>','catalog')
  const applyFilter=key=>{
    $('grid').innerHTML=items.filter(l=>key==='Все'||l.category===key).map(l=>
      '<button class="card" data-id="'+l.id+'"><img loading="lazy" src="'+pic(l.images[0])+'" alt=""><span>'+l.name+'</span><span class="muted">'+l.color+'</span></button>').join('')
    $('grid').querySelectorAll('button').forEach(b=>b.onclick=()=>{
      modal.close()
      show(looks.indexOf(find(b.dataset.id)))
      window.scrollTo(0,0)
    })
    for(const b of $('filters').children)b.setAttribute('aria-pressed',String(b.textContent===key))
  }
  if(filters.length>2) filters.forEach(f=>{
    const b=document.createElement('button')
    b.textContent=f
    b.onclick=()=>applyFilter(f)
    $('filters').append(b)
  })
  applyFilter('Все')
}
$('catalog').onclick=()=>catalog()
$('likes').onclick=()=>catalog(true)
$('looks').onclick=()=>show(0)
$('about').onclick=()=>panel('Body Sense','<img class="about" src="looks/box.webp" alt="Упаковка Body Sense"><p>Для дома, города, путешествий. В коллекции Body Sense — комплекты из вискозы, майки и шорты в рубчик, худи и широкие брюки.</p><p>Заказы, подбор размера и вопросы о доставке — в Instagram @bodysense.by.</p><p>Онлайн с 10:00 до 22:00</p>'+insta+'<p class="muted">УНП 291587020</p>')
$('menu').onclick=()=>{
  panel('Меню',['looks','catalog','about'].map(id=>'<button class="entry" data-link="'+id+'">'+$(id).textContent+'</button>').join(''))
  document.querySelectorAll('[data-link]').forEach(b=>b.onclick=()=>{
    if(b.dataset.link==='looks') modal.close()
    $(b.dataset.link).click()
  })
}
$('add').onclick=()=>{
  const id=looks[current].id
  if(!cart.includes(id))cart.push(id)
  save()
  basket()
}
$('bag').onclick=basket
$('direct').onclick=()=>requestOrder([looks[current].id])
function basket(){
  if(!cart.length){
    panel('Корзина','<p>Корзина пока пуста.</p><button class="black" id="browse">Открыть каталог</button>')
    $('browse').onclick=()=>catalog()
    return
  }
  const rows=cart.map(find).map(l=>
    '<div class="entry"><img src="'+pic(l.images[0])+'" alt=""><div><span>'+l.name+'</span><p class="muted">'+l.color+'</p><input data-size="'+l.id+'" aria-label="Желаемый размер — '+label(l)+'" placeholder="Указать размер" maxlength="24"></div><button aria-label="Удалить '+label(l)+'" data-remove="'+l.id+'">×</button></div>'
  ).join('')
  panel('Корзина',rows+'<p class="muted">Можно указать желаемые размеры. Цену и наличие подтвердит Body Sense в Direct.</p><button class="black" id="order">Уточнить цену и наличие</button><button class="secondary" id="continue">Продолжить выбор</button>')
  document.querySelectorAll('[data-size]').forEach(input=>{
    input.value=preferences.get(input.dataset.size)||''
    input.oninput=()=>preferences.set(input.dataset.size,input.value.trim())
  })
  document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{
    cart=cart.filter(id=>id!==b.dataset.remove)
    save()
    basket()
  })
  $('order').onclick=()=>requestOrder(cart,true)
  $('continue').onclick=()=>modal.close()
}
function requestOrder(ids,fromCart=false){
  const items=ids.map(find)
  const discount=items.filter(l=>l.group!=='zip').length>1
  panel('Запрос в Direct','<p>Скопируй сообщение и отправь его в Instagram @bodysense.by.</p><textarea aria-label="Текст сообщения"></textarea><button class="black" id="copy">Скопировать сообщение</button>'+insta+(fromCart?'<button class="secondary" id="back">Вернуться в корзину</button>':''))
  const field=document.querySelector('textarea')
  field.value='Здравствуйте! Подскажите, пожалуйста, стоимость и наличие.\n\n'+items.map(l=>{
    const size=preferences.get(l.id)
    return '• '+label(l)+(size?' · '+size:'')
  }).join('\n')+(discount?'\n\nДействует ли сейчас скидка 15% на второй костюм?':'')
  $('copy').onclick=async()=>{
    field.select()
    let ok=false
    try {await navigator.clipboard.writeText(field.value);ok=true}
    catch {ok=document.execCommand('copy')}
    $('copy').textContent=ok?'Скопировано':'Выделено — скопируй текст вручную'
  }
  if(fromCart)$('back').onclick=basket
}
show(0)
