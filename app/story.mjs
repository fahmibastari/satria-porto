// MotionSites' reversible pull-back. Pre-decoded WebP contact sheets keep
// scrolling independent of network seeking, autoplay rules and WebCodecs.
export const clamp = n => Math.max(0, Math.min(1, n))
export function windowAt(s, start, end) {
  const t = clamp((s - start) / (end - start))
  return t*t*(3-2*t)
}
export function timeline(s) {
  return {
    exit: windowAt(s, 0, .27),
    pull: windowAt(s, .11, .87),
    frame: Math.round(15 * windowAt(s, .015, .71)),
    enter: windowAt(s, .61, .93),
  }
}

export function mountStory(track, film) {
  const screen = track.querySelector('.screen')
  const stage = screen.querySelector('.frame')
  const canvas = stage.querySelector('canvas')
  const context = canvas.getContext('2d')
  const hero = screen.querySelector('.intro')
  const caption = screen.querySelector('.caption')
  const sheet = new Image()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const saveData = navigator.connection?.saveData
  let raf=0, prev=0, progress=0, target=0, painted=-1, live=true
  let width, height, distance
  // Horizontal position of the rider within each frame, measured from the source.
  const rider = [.71,.68,.64,.61,.57,.53,.49,.45,.41,.36,.32,.28,.26,.22,.18,.5]
  function tick(now) {
    raf=0
    const dt = Math.min(64, now-prev)
    prev=now
    progress += (target-progress)*(1-Math.exp(-dt/93))
    if(Math.abs(target-progress)<.0003) progress=target
    const {exit,pull,frame,enter} = timeline(progress)
    const mobile = width < 700
    const w = Math.min(width*(mobile ? .79 : .52),height*.89)
    const h = mobile ? Math.min(w*.85, height*.45) : w*9/16
    const cw = width+(w-width)*pull, ch=height+(h-height)*pull
    stage.style.width = cw+'px'
    stage.style.height = ch+'px'
    stage.style.setProperty('--gap', (mobile?7:14)*pull+'px')
    screen.style.setProperty('--exit', exit)
    screen.style.setProperty('--pull', pull)
    screen.style.setProperty('--enter', enter)
    hero.inert=exit>.96
    caption.inert=enter<.1
    if(!saveData && !reduced.matches && frame>0 && !sheet.src) {
      sheet.src='/media/'+(film.id==='ride'?'scrub':film.id+'-scrub')+'.webp'
    }
    if (frame>0 && sheet.naturalWidth && frame!==painted) {
      const sw=sheet.naturalWidth/4, sh=sheet.naturalHeight/4
      if (canvas.width!==sw || canvas.height!==sh) {canvas.width=sw;canvas.height=sh}
      context.drawImage(sheet,frame%4*sw,Math.floor(frame/4)*sh,sw,sh,0,0,sw,sh)
      painted=frame
    }
    if (film.id==='ride' && mobile && painted>=0) {
      const overflow = ch*16/9-cw
      const anchor = .77-.27*windowAt(progress,0,.43)
      const focus = overflow>1 ? clamp((rider[painted]*ch*16/9 - anchor*cw)/overflow) : .5
      canvas.style.setProperty('--mobile-focus',focus*100+'%')
    }
    canvas.style.opacity=frame && painted>=0 ? 1 : 0
    if(progress!==target) request()
  }
  function request() {
    if(!raf && live) raf=requestAnimationFrame(tick)
  }
  function scroll() {
    target = reduced.matches ? 0 : clamp(-track.getBoundingClientRect().top/distance)
    if(reduced.matches) progress=0
    request()
  }
  function resize() {
    width=screen.clientWidth
    height=screen.clientHeight
    distance=Math.max(1,track.offsetHeight-height)
    scroll()
  }
  sheet.onload=request
  resize()
  progress=target
  addEventListener('scroll',scroll,{passive:true})
  addEventListener('resize',resize)
  reduced.addEventListener('change',resize)
  return ()=>{
    live=false
    cancelAnimationFrame(raf)
    sheet.onload=null
    removeEventListener('scroll',scroll)
    removeEventListener('resize',resize)
    reduced.removeEventListener('change',resize)
  }
}
