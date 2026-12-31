'use client'

import { useEffect, useRef, useState } from 'react'
import { archive, driveLink, featured, grades, media, number, categories, gallery, playlist, fashion, marriott, gradeSteps, youtubeLink, embedLink } from './films.mjs'
import { mountStory } from './story.mjs'

function Arrow({angle=0}) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{transform:'rotate('+angle+'deg)'}}>
    <path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.6"/>
  </svg>
}
function Mark() {
  return <a className="mark" href="#top" aria-label="Aldi Satria, back to top">
    <svg viewBox="0 0 66 35" width="66" height="35" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M0 33 19 2h12l-2 31H19l.6-5h-7.4l-2.7 5zm15.8-12h4.5l1-10zM33 22h9c-1.2 3.7-.2 4.7 2.5 4.7 2.5 0 4-1.4 4-3 0-4.2-13.9-3.1-13.9-11.4C34.6 5 41 1 49.4 1c9 0 13.3 3.2 11.2 10.6h-9.1c.7-2.5-.2-3.7-2.9-3.7-2.3 0-3.8 1.1-3.8 2.8 0 4.5 14 2.2 14 11.8C58.8 30 52 34 43.1 34 34 34 30.6 30 33 22Z"/>
      <path fill="var(--orange)" d="M59 26h7l-1.5 7h-7z"/>
    </svg>
  </a>
}
function PlayIcon() {
  return <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M5 2.5 18 10 5 17.5Z"/>
  </svg>
}
function Play({children, onClick, label}) {
  return <button className="play" onClick={onClick} aria-label={label}>
    <span className="disc"><PlayIcon/></span>{children}
  </button>
}

const wall = ['surf','dance','embrace','chef',null,'play','discover','ride','remember']
function Story({watch}) {
  const [index, setIndex] = useState(0)
  const film = featured[index]
  const track = useRef(null)
  useEffect(()=>mountStory(track.current, film),[film])
  const step = amount => setIndex(i=>(i+amount+featured.length)%featured.length)
  return <section id="top" className="track" ref={track} aria-label="Featured films">
    <div className="screen" data-film={film.id}>
      <div className="frame" aria-hidden="true">
        {wall.map((src,i)=>src && <img key={src} className="neighbor" src={media(src)} alt="" loading="lazy"
          style={{'--x':i%3-1, '--y':Math.floor(i/3)-1}} />)}
        <div className="plate" style={{'--focus':film.focus*100+'%'}} key={film.id}>
          <img className="cover" src={media(film.hero||film.id)} alt="" fetchPriority="high" />
          <canvas className="cover"/>
        </div>
      </div>
      <div className="shade" />
      <header>
        <Mark/>
        <nav aria-label="Main"><a href="#work">Work</a><a href="#profile">Profile</a><a href="#contact">Contact <Arrow angle={-45}/></a></nav>
      </header>
      <div className="intro">
        <div className="identity">
          <p className="kicker"><i/> Video Editor &amp; Videographer</p>
          <h1><span><b>Aldi</b></span> <span><b>Satria</b></span></h1>
          <Play onClick={()=>watch(film)} label={'Play '+film.title}>Play film <small>{film.duration}</small></Play>
        </div>
        <div className="transport">
          <div className="selected" aria-live="polite">
            <div className="kicker"><strong>{number(index+1)}</strong><span>/ {number(featured.length)}</span><em/> Featured film</div>
            <div className="filmTitle">{film.title}</div>
          </div>
          <div className="selectors">
            <button className="prev" aria-label="Previous featured film" onClick={()=>step(-1)}><Arrow angle={180}/></button>
            {featured.map((f,i)=><button key={f.id} className="thumb" aria-pressed={index===i} aria-label={'Feature '+f.title} onClick={()=>setIndex(i)}>
              <img src={media(f.hero||f.id)} alt="" />
            </button>)}
            <button className="next" aria-label="Next featured film" onClick={()=>step(1)}><Arrow/></button>
          </div>
          <a className="cue kicker" href="#work">Scroll for work <Arrow angle={90}/></a>
        </div>
      </div>
      <div className="caption" inert>
        <div className="kicker"><i/> {film.type}</div>
        <h2>{film.title}</h2>
        <Play onClick={()=>watch(film)} label={'Watch '+film.title}>Watch film</Play>
      </div>
    </div>
  </section>
}
function Project({film,category,watch}) {
  const [missing,setMissing]=useState(false)
  const Element=film.external?'a':'button'
  const attrs=film.external
    ? {href:youtubeLink(film),target:'_blank',rel:'noreferrer'}
    : {onClick:()=>watch(film)}
  const poster=film.youtube ? 'https://i.ytimg.com/vi/'+film.youtube+'/hqdefault.jpg' : media(film.id)
  return <Element {...attrs} className={'project'+(film.portrait?' portrait':'')} data-id={film.id}
    aria-label={'Watch '+film.title+(film.external?' on YouTube in a new tab':'')+', '+category}>
    <span className="poster">
      {missing ? <span className="titleCard">{film.title}</span> :
        <img src={poster} loading="lazy" alt="" className={film.youtube?'ytPoster':''}
          onError={()=>setMissing(true)} onLoad={e=>{if(e.currentTarget.naturalWidth<180)setMissing(true)}} />}
      <span className="runtime">{film.duration || 'YouTube'}</span>
      <span className="hoverPlay" aria-hidden="true">{film.external?<Arrow angle={-45}/>:<PlayIcon/>}</span>
    </span>
    <span className="info">
      <span><b>{film.title}</b><small>{film.type}</small></span>
      <span className="indexType">{category}</span>
      <Arrow angle={film.external?-45:0}/>
    </span>
  </Element>
}

function PreviewProject({film,watch,playerOpen}) {
  const card=useRef(null)
  const clip=useRef(null)
  const [visible,setVisible]=useState(false)
  const [paused,setPaused]=useState(false)
  const [ready,setReady]=useState(false)
  const [blocked,setBlocked]=useState(false)
  useEffect(()=>{
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    const network=navigator.connection
    if(!window.IntersectionObserver) return
    let inView=false
    const update=()=>setVisible(inView && !document.hidden && !motion.matches && !network?.saveData)
    const observer=new IntersectionObserver(([entry])=>{
      inView=entry.intersectionRatio>=.3
      update()
    },{threshold:.3})
    observer.observe(card.current)
    motion.addEventListener('change',update)
    network?.addEventListener('change',update)
    document.addEventListener('visibilitychange',update)
    return ()=>{
      observer.disconnect()
      motion.removeEventListener('change',update)
      network?.removeEventListener('change',update)
      document.removeEventListener('visibilitychange',update)
    }
  },[])
  useEffect(()=>{
    const video=clip.current
    if(!visible || paused || playerOpen || blocked) return
    if(!video.hasAttribute('src')) video.src=media(film.preview,'mp4')
    video.play().catch(error=>{if(error.name!=='AbortError') setBlocked(true)})
    return ()=>video.pause()
  },[visible,paused,playerOpen,blocked,film])
  const showClip=ready && visible && !blocked
  return <div className="project featureFilm" ref={card} data-id={film.id}>
    <button className="featureFilmLink" onClick={()=>watch(film)} aria-label={'Watch full film, '+film.title}>
      <span className="poster">
        <img src={media(film.id)} alt="" loading="lazy"/>
        <video ref={clip} aria-hidden="true" muted loop playsInline preload="none" className={showClip?'playing':''}
          onPlaying={()=>setReady(true)} onError={()=>setBlocked(true)}/>
      </span>
      <span className="featureCaption">
        <span><span className="kicker"><i/>{film.type}</span><b>{film.title}</b></span>
        <span className="play"><span className="disc"><PlayIcon/></span>Watch full film <small>{film.duration}</small></span>
      </span>
    </button>
    {showClip && <button className="previewControl" onClick={()=>setPaused(!paused)}
      aria-label={paused?'Resume preview':'Pause preview'}>
      <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d={paused?'M3 1L15 8L3 15Z':'M3 2H6V14H3ZM10 2H13V14H10Z'}/>
      </svg>Preview
    </button>}
  </div>
}

function Work({watch,onFashion,playerOpen}) {
  const [filter,setFilter]=useState('All')
  const [indexView,setIndexView]=useState(false)
  const shown=gallery.filter(entry=>filter==='All' || entry.category===filter)
  return <section id="work" className="section">
    <div className="sectionHead">
      <h2>Selected work<sup>{number(shown.length)}</sup></h2>
      <a className="lineLink" href={archive} target="_blank" rel="noreferrer">Drive archive <Arrow angle={-45}/></a>
    </div>
    <div className="tools">
      <div className="filters" role="group" aria-label="Filter work">
        {categories.map(category=><button key={category} aria-pressed={filter===category}
          onClick={()=>setFilter(category)}>{category}</button>)}
      </div>
      <button className="viewToggle" onClick={()=>setIndexView(!indexView)} aria-label={indexView?'Show grid':'Show index'}>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="currentColor">
          <path d={indexView?'M1 1h7v7H1zM10 1h7v7h-7zM1 10h7v7H1zM10 10h7v7h-7z':'M0 2h18v2H0zM0 8h18v2H0zM0 14h18v2H0z'}/>
        </svg>{indexView?'Grid':'Index'}
      </button>
    </div>
    <p role="status" className="sr">{filter} · {shown.length} {shown.length===1?'film':'films'}</p>
    <div className={indexView?'filmIndex':'grid'} key={filter}>
      {shown.map(entry=>entry.film.preview && !indexView
        ? <PreviewProject key={entry.film.id} film={entry.film} watch={watch} playerOpen={playerOpen}/>
        : <Project key={entry.film.id} {...entry} watch={watch}/>)}
    </div>
    {filter==='Fashion' && <a className="lineLink gradeLink" href="#color" onClick={onFashion}>Explore the fashion grade <Arrow angle={90}/></a>}
  </section>
}

function FashionGrade(){
  const [frame,setFrame]=useState(14)
  const nearest=gradeSteps.reduce((a,b)=>Math.abs(frame-a[0])<=Math.abs(frame-b[0])?a:b)
  return <div className="passes">
    <div className="passFrame" role="img" aria-label={'Fashion portrait, '+nearest[1]}
      style={{backgroundPosition:(frame%6)*20+'% '+Math.floor(frame/6)*100/3+'%'}}>
      <span className="runtime">{number(frame+1)} / 24</span>
    </div>
    <input type="range" min="0" max="23" step="1" aria-label="Fashion grading sequence"
      aria-valuetext={'Frame '+(frame+1)+', '+nearest[1]} value={frame} onChange={e=>setFrame(Number(e.target.value))}/>
    <div className="passButtons">
      {gradeSteps.map(([i,name])=><button key={i} aria-pressed={nearest[0]===i} onClick={()=>setFrame(i)}>{name}</button>)}
    </div>
  </div>
}
function Grade({watch,choice,setChoice}) {
  const [value,setValue]=useState(45)
  const fashionMode=choice==='fashion'
  const selected=fashionMode?fashion:marriott
  const shots=[...grades,['fashion','Fashion','A fashion portrait']]
  const [id,,subject]=shots.find(([key])=>key===choice)
  return <section className="grade section" id="color">
    <div className="notes">
      <p className="kicker"><i/>{fashionMode?'Fashion film':'Marriott campaign / 2026'}</p>
      <h2>Color study</h2>
      <p>{fashionMode?'Scrub through the grading passes or select a stage to compare skin tones and fabric color.':'Drag the divider to compare the original footage with the final grade.'}</p>
      <div className="shots">
        {shots.map(([key,name],i)=><button key={key} aria-pressed={choice===key} onClick={()=>{setChoice(key);setValue(45)}}>
          <span>{number(i+1)}</span>{name}<Arrow/>
        </button>)}
      </div>
      <Play onClick={()=>watch(selected)}>Play breakdown <small>{selected.duration}</small></Play>
    </div>
    {fashionMode ? <FashionGrade/> :
      <div className="comparison" style={{'--split':value+'%'}}>
        <img src={media(id)} alt={subject+' after color grading'} loading="lazy"/>
        <img src={media(id+'-flat')} alt={subject+' before color grading'} loading="lazy" />
        <div className="labels kicker"><span>Original</span><span>Graded</span></div>
        <div className="divider"><span><Arrow angle={180}/><Arrow/></span></div>
        <input type="range" min="0" max="100" value={value} aria-label="Original footage visible" aria-valuetext={value+'% original'} onChange={e=>setValue(Number(e.target.value))}/>
      </div>}
  </section>
}
function Profile(){
  return <>
    <section className="profile section" id="profile">
      <img src={media('aldi')} loading="lazy" alt="Aldi Satria" />
      <div>
        <p className="kicker"><i/>Profile &nbsp; / &nbsp; Bandar Lampung, Indonesia</p>
        <h2>Aldi Satria</h2>
        <p className="bio">I shoot and edit brand campaigns, events and weddings. I edited news reports and interviews during my internship at Kompas TV Lampung. At Linea Pictures, I cut wedding films for screening on the day of the ceremony.</p>
        <div className="skills">{['Video editing','Videography','Color grading','Graphic design','Visual effects','Sound design'].map(s=><span key={s}>{s}</span>)}</div>
        <h3 className="kicker">Experience</h3>
        {[['Linea Pictures','2023 – 2026'],['4 People Studio','2019 – 2022'],['Kompas TV Lampung · Intern','2017']].map(([name,date])=><div key={name} className="job">{name}<span>{date}</span></div>)}
      </div>
    </section>
    <footer id="contact" className="section">
      <div className="kicker"><i/>Project inquiries</div>
      <a className="mail" href="mailto:m.a.satria.71@gmail.com">m.a.satria.71@gmail.com <Arrow angle={-45}/></a>
      <div className="bottom"><Mark/><a className="lineLink" href="https://www.instagram.com/satriaaldii/" target="_blank" rel="noreferrer">Instagram <Arrow angle={-45}/></a><a className="lineLink" href="#top">Back to top <Arrow angle={-90}/></a></div>
    </footer>
  </>
}

function Player({film,close,watch}) {
  const ref=useRef(null)
  const [failed,setFailed]=useState(false)
  useEffect(()=>{
    const modal=ref.current
    modal.showModal()
    return ()=>modal.close()
  },[])
  const next=playlist[(playlist.indexOf(film)+1)%playlist.length]
  return <dialog ref={ref} aria-labelledby="film-title" onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
    <div className="viewer">
      <div className="playerHead">
        <div><h2 id="film-title">{film.title}</h2><p>{film.type}</p></div>
        <button onClick={close} aria-label="Close film" className="close">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M5 5 19 19M5 19 19 5" fill="none" stroke="currentColor" strokeWidth="2"/>
          </svg>
        </button>
      </div>
      {film.youtube || film.drivePlayer ? <iframe title={film.title} src={embedLink(film)} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> :
        failed ? <p className="failed">Playback unavailable. <a href={driveLink(film)} target="_blank" rel="noreferrer">Watch on Google Drive <Arrow angle={-45}/></a></p> :
        <video src={media(film.id,'mp4')} poster={media(film.hero||film.id)} controls playsInline autoPlay onError={()=>setFailed(true)} />}
      <div className="playerFoot">
        <a href={film.youtube?youtubeLink(film):driveLink(film)} target="_blank" className="lineLink" rel="noreferrer">{film.youtube?'Watch on YouTube':film.drivePlayer?'Open in Drive':'Drive original'} <Arrow angle={-45}/></a>
        <button className="lineLink" onClick={()=>watch(next)}>Next film <Arrow/></button>
      </div>
    </div>
  </dialog>
}
export default function Home(){
  const [film,watch]=useState(null)
  const [choice,setChoice]=useState('dance')
  return <>
    <a href="#work" className="skip">Skip to selected work</a>
    <main>
      <Story watch={watch}/>
      <Work watch={watch} playerOpen={!!film} onFashion={()=>setChoice("fashion")}/>
      <Grade watch={watch} choice={choice} setChoice={setChoice}/>
      <Profile/>
    </main>
    {film && <Player key={film.id} film={film} close={()=>watch(null)} watch={watch}/>}
  </>
}
