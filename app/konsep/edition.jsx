'use client'

import {useState,useEffect,useRef} from 'react'
import {archive,categories,driveLink,embedLink,fashion,gallery,grades,gradeSteps,marriott,media,number,youtubeLink} from '../films.mjs'
import {Arrow,Play,Seal,Star,Lettering,Portrait} from './print'
import s from './edition.module.css'

const films=Object.fromEntries(gallery.map(({film})=>[film.id,film]))
const reel={id:'paper-reel',title:'Showreel',type:'Silent edit · 00:20',hero:'surf'}
const chapters=[[0,'ride'],[4.5,'fashion'],[7,'djp'],[10,'wedding'],[14,'newyear'],[18,'ride']]
const lineup=[...gallery.map(item=>item.film).filter(f=>!f.external),marriott]

function Cover({open}){
  const paper=useRef(null)
  useEffect(()=>{
    const el=paper.current
    const reduce=matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0
    const draw=()=>{
      frame=0
      const t=reduce.matches?0:Math.max(0,Math.min(scrollY/el.offsetHeight,1))
      el.style.setProperty('--scroll',t.toFixed(4))
    }
    const update=()=>{if(!frame)frame=requestAnimationFrame(draw)}
    draw()
    addEventListener('scroll',update,{passive:true})
    reduce.addEventListener('change',update)
    return ()=>{
      removeEventListener('scroll',update)
      reduce.removeEventListener('change',update)
      cancelAnimationFrame(frame)
    }
  },[])
  return <section className={s.cover} ref={paper} id="top">
    <div className={s.bar}>
      <a href="#top" aria-label="Aldi Satria" className={s.seal}><Seal/></a>
      <span className={s.place}>Bandar Lampung, ID</span>
      <div role="navigation" aria-label="Portfolio" className={s.links}>
        <a href="#films">Films</a><a href="#color">Color</a><a href="#about">About</a><a href="#contact">Contact <Arrow angle={-45}/></a>
      </div>
    </div>
    <div className={s.art}>
      <div className={s.sun}/>
      <div className={s.dots}/>
      <div className={s.slash}/>
      <div className={s.cut}><Portrait/></div>
      <svg className={s.rays} viewBox="0 0 140 110" aria-hidden="true">
        <path d="M10 61 35 5 40 7 14 64ZM38 76 101 16 107 23 41 80ZM62 94 133 70 135 79 64 99Z" fill="currentColor"/>
      </svg>
      <div className={s.type}>
        <h1 aria-label="Aldi Satria"><Lettering/></h1>
        <Star className={s.burst}/>
        <svg className={s.mark} viewBox="0 0 380 50" aria-hidden="true">
          <path d="M7 34Q117 4 363 6 171 17 49 42 139 28 277 29" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
      </div>
      <div className={s.role}>Video Editor <em>&amp;</em> Videographer</div>
      <div className={s.action}>
        <button className={s.ticket} onClick={()=>open(reel)}><Play/>Play showreel<span>00:20</span></button>
        <svg className={s.loop} viewBox="0 0 145 80" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M138 6C118 41 82 59 70 39S91 9 92 35Q93 69 10 60M31 44 7 60 27 74"/>
        </svg>
      </div>
      <div className={s.strip} aria-label="Featured films">
        {[['ride','coast'],['newyear','newyear'],['fashion','fashion']].map(([id,img],i)=>
          <button key={id} aria-label={'Play '+films[id].title} onClick={()=>open(films[id])}>
            <img src={media(img)} alt=""/><span>{number(i+1)} A</span>
          </button>)}
      </div>
      <a href="#films" aria-label="Scroll to films" className={s.scroll}><Arrow angle={90}/>Scroll to films</a>
      <span className={s.edition}>AS–01 / Cut on Paper</span>
    </div>
  </section>
}

function Film({film,index,open,active}){
  const [missing,setMissing]=useState(false)
  const [started,setStarted]=useState(false)
  const [paused,setPaused]=useState(false)
  const preview=useRef(null)
  useEffect(()=>{
    const v=preview.current
    if(!v || active || paused || !window.IntersectionObserver)return
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let visible=false
    const update=()=>{
      if(!visible || document.hidden || motion.matches || navigator.connection?.saveData){v.pause();return}
      if(!v.hasAttribute('src'))v.src=media(film.preview,'mp4')
      v.play().catch(()=>{})
    }
    const obs=new IntersectionObserver(([entry])=>{
      visible=entry.intersectionRatio>=.4
      update()
    },{threshold:.4})
    obs.observe(v)
    motion.addEventListener('change',update)
    document.addEventListener('visibilitychange',update)
    return ()=>{
      obs.disconnect()
      v.pause()
      motion.removeEventListener('change',update)
      document.removeEventListener('visibilitychange',update)
    }
  },[active,film,paused])
  const Element=film.external?'a':'button'
  const props=film.external?{href:youtubeLink(film),target:'_blank',rel:'noreferrer'}:{onClick:()=>open(film)}
  return <div className={s.film} data-id={film.id}>
    <Element {...props} className={s.filmLink} aria-label={'Watch '+film.title+(film.external?' on YouTube':'')}>
    <span className={s.still}>
      {missing ? <b>{film.title}</b> : <img loading="lazy" alt="" src={film.youtube?'https://i.ytimg.com/vi/'+film.youtube+'/hqdefault.jpg':media(film.id)}
        onError={()=>setMissing(true)} onLoad={e=>{if(e.currentTarget.naturalWidth<180)setMissing(true)}}/>}
      {film.preview && <video ref={preview} muted loop playsInline preload="none" style={{opacity:started?1:0}} onPlaying={()=>setStarted(true)} aria-hidden="true"/>}
      <span className={s.stamp}>{number(index+1)}</span>
      <span className={s.watch}>{film.external?<Arrow angle={-45}/>:<Play/>}</span>
    </span>
    <span className={s.label}><span>{film.title}<small>{film.type}</small></span><span>{film.duration||'YouTube'}</span></span>
    </Element>
    {started&&<button className={s.pause} onClick={()=>setPaused(!paused)}>{paused?'Resume preview':'Pause preview'}</button>}
  </div>
}

function Index({open,active}){
  const [filter,choose]=useState('All')
  const selected=gallery.filter(({category})=>filter==='All'||category===filter)
  return <section id="films" className={s.index}>
    <div className={s.indexHead}>
      <h2>Film index<span aria-live="polite">{number(selected.length)}</span></h2>
      <label>Filter
        <select value={filter} onChange={e=>choose(e.target.value)} aria-label="Filter films">
          {categories.map(c=><option value={c} key={c}>{c==='All'?'All films':c}</option>)}
        </select><Arrow angle={90}/>
      </label>
    </div>
    <div className={s.gallery} key={filter} data-all={filter==='All'}>
      {selected.map(item=><Film key={item.film.id} film={item.film} index={gallery.indexOf(item)} open={open} active={active}/>)}
    </div>
    <a className={s.archive} href={archive} target="_blank" rel="noreferrer">Full archive on Drive <Arrow angle={-45}/></a>
  </section>
}

function Colors({open}){
  const [shot,choose]=useState('dance')
  const [split,setSplit]=useState(48)
  const [pass,setPass]=useState(14)
  const look=shot==='fashion'
  const closest=gradeSteps.reduce((a,b)=>Math.abs(pass-a[0])<=Math.abs(pass-b[0])?a:b)
  return <section className={s.color} id="color">
    <div className={s.tools}>
      <h2>Color<br/><i>studies</i></h2>
      <div className={s.shots}>
        {[...grades,['fashion','Fashion']].map(([key,name],i)=>
          <button key={key} onClick={()=>choose(key)} aria-pressed={key===shot}>
            <small>{number(i+1)}</small>{name}{key===shot&&<Arrow/>}
          </button>)}
      </div>
      <button className={s.breakdown} onClick={()=>open(look?fashion:marriott)}><Play/>Play breakdown <small>{look?fashion.duration:marriott.duration}</small></button>
    </div>
    <div className={s.proof} key={shot}>
      {look ? <>
        <div className={s.passes} role="img" aria-label={'Fashion portrait, '+closest[1]} style={{backgroundPosition:(pass%6)*20+'% '+Math.floor(pass/6)*100/3+'%'}}/>
        <input aria-label="Fashion grading sequence" aria-valuetext={closest[1]+' · frame '+(pass+1)} type="range" min="0" max="23" value={pass} onChange={e=>setPass(+e.target.value)}/>
        <div className={s.steps}>{gradeSteps.map(([idx,name])=><button key={idx} aria-pressed={closest[0]===idx} onClick={()=>setPass(idx)}>{name}</button>)}</div>
      </> : <>
        <div className={s.compare} style={{'--split':split+'%'}}>
          <img src={media(shot)} loading="lazy" alt={shot+' after grading'}/>
          <img src={media(shot+'-flat')} loading="lazy" alt={shot+' before grading'}/>
          <span><i><Arrow angle={180}/><Arrow/></i></span>
          <input aria-label="Original footage visible" aria-valuetext={split+'% original'} type="range" min="0" max="100" value={split} onChange={e=>setSplit(+e.target.value)}/>
        </div>
        <div className={s.notes}><span>Original</span><span>Graded</span></div>
      </>}
    </div>
  </section>
}

function About(){
  return <>
    <section className={s.about} id="about">
      <div className={s.photo}><img src={media('aldi')} loading="lazy" alt="Aldi Satria"/><Seal/></div>
      <div>
        <h2>The editor</h2>
        <p>I’m Aldi Satria, a video editor and videographer based in Bandar Lampung, Indonesia.</p>
        <p>I started out cutting news reports and interviews at Kompas TV Lampung. At Linea Pictures, I edited wedding films for screenings on the day of the ceremony. My work also includes campaigns, events and company profiles.</p>
        <h3>Practice</h3>
        <ul>{['Video editing','Videography','Color grading','Graphic design','Visual effects','Sound design'].map(name=><li key={name}>{name}</li>)}</ul>
        <h3>Experience</h3>
        {[['Linea Pictures','2023 – 2026'],['4 People Studio','2019 – 2022'],['Kompas TV Lampung · Intern','2017']].map(([name,years])=>
          <div className={s.job} key={name}>{name}<span>{years}</span></div>)}
      </div>
    </section>
    <footer className={s.contact} id="contact">
      <h2>Contact<Star className={s.asterisk}/></h2>
      <a href="mailto:m.a.satria.71@gmail.com">m.a.satria.71@gmail.com <Arrow angle={-45}/></a>
      <div><span>Aldi Satria</span><a target="_blank" rel="noreferrer" href="https://www.instagram.com/satriaaldii/">Instagram <Arrow angle={-45}/></a>
      <a href="#top">Back to top <Arrow angle={-90}/></a></div>
    </footer>
  </>
}

function Screening({film,open}){
  const modal=useRef(null)
  const [failed,fail]=useState(false)
  const [source,credit]=useState('ride')
  const isReel=film===reel
  const next=lineup[(lineup.indexOf(film)+1)%lineup.length]
  useEffect(()=>{
    const el=modal.current
    el.showModal()
    return ()=>el.close()
  },[])
  return <dialog ref={modal} className={s.cinema} aria-labelledby="screening" onCancel={()=>open(null)}
    onClick={e=>{if(e.target===modal.current)open(null)}}>
    <div>
      <div className={s.topline}>
        <div><h2 id="screening">{film.title}</h2><small>{film.type}</small></div>
        <button aria-label="Close film" onClick={()=>open(null)}>
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M4 4 20 20M4 20 20 4" stroke="currentColor" strokeWidth="2"/></svg>
        </button>
      </div>
      {film.drivePlayer||film.youtube ?
        <iframe src={embedLink(film)} title={film.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> :
        failed ? <p>Playback unavailable. {isReel?'Select a film from the index.':'Open the original below.'}</p> :
        <video src={media(film.id,'mp4')} poster={media(film.hero||film.id)} controls playsInline autoPlay onError={()=>fail(true)}
          onTimeUpdate={isReel ? e=>credit(chapters.findLast(([t])=>t<=e.currentTarget.currentTime)?.[1]||'ride') : undefined}/>}
      <div className={s.next}>
        {isReel?<button onClick={()=>open(films[source])}><Play/> {films[source].title}</button> :
          <a href={film.youtube?youtubeLink(film):driveLink(film)} target="_blank" rel="noreferrer">{film.youtube?'YouTube':'Open in Drive'} <Arrow angle={-45}/></a>}
        {isReel?<a onClick={()=>open(null)} href="#films">Film index <Arrow angle={90}/></a> :
          <button onClick={()=>open(next)}>Next film <Arrow/></button>}
      </div>
    </div>
  </dialog>
}
export default function Edition(){
  const [film,open]=useState(null)
  return <main className={s.print}>
    <a href="#films" className="skip">Skip to films</a>
    <Cover open={open}/>
    <Index open={open} active={!!film}/>
    <Colors open={open}/>
    <About/>
    {film&&<Screening key={film.id} film={film} open={open}/>}
  </main>
}
