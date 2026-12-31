'use client'

import { useEffect, useRef, useState } from 'react'
import { archive, driveLink, featured, films, grades, media, number } from './films.mjs'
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
function Play({children, onClick, label}) {
  return <button className="play" onClick={onClick} aria-label={label}>
    <span className="disc"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M5 2.5 18 10 5 17.5Z"/></svg></span>{children}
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
function Work({watch}) {
  return <section id="work" className="section">
    <div className="sectionHead">
      <h2>Selected work<sup>06</sup></h2>
      <a className="lineLink" href={archive} target="_blank" rel="noreferrer">Full archive <Arrow angle={-45}/></a>
    </div>
    <div className="grid">
      {films.slice(0,6).map((film,i)=>
        <button key={film.id} className={'project p'+i} onClick={()=>watch(film)} aria-label={'Watch '+film.title+', '+film.duration}>
          <span className="poster">
            <img src={media(film.id)} loading="lazy" alt="" />
            <span className="runtime">{film.duration}</span>
            <span className="hoverPlay" aria-hidden="true">▶</span>
          </span>
          <span className="info"><span><b>{film.title}</b><small>{film.type}</small></span><Arrow angle={-45}/></span>
        </button>)}
    </div>
  </section>
}
function Grade({watch}) {
  const [choice,setChoice]=useState(0)
  const [value,setValue]=useState(45)
  const [id,,subject]=grades[choice]
  return <section className="grade section" id="color">
    <div className="notes">
      <p className="kicker"><i/>Marriott campaign &nbsp; / &nbsp; 2026</p>
      <h2>Color study</h2>
      <p>Drag the divider to compare the original footage with the final grade.</p>
      <div className="shots">
        {grades.map(([key,name],i)=><button key={key} aria-pressed={choice===i} onClick={()=>{setChoice(i);setValue(45)}}>
          <span>{number(i+1)}</span>{name}<Arrow/>
        </button>)}
      </div>
      <Play onClick={()=>watch(films[6])}>Play breakdown <small>01:01</small></Play>
    </div>
    <div className="comparison" style={{'--split':value+'%'}}>
      <img src={media(id)} alt={subject+' after color grading'} loading="lazy"/>
      <img src={media(id+'-flat')} alt={subject+' before color grading'} loading="lazy" />
      <div className="labels kicker"><span>Original</span><span>Graded</span></div>
      <div className="divider"><span><Arrow angle={180}/><Arrow/></span></div>
      <input type="range" min="0" max="100" value={value} aria-label="Original footage visible" aria-valuetext={value+'% original'} onChange={e=>setValue(Number(e.target.value))}/>
    </div>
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
  const next=films[(films.indexOf(film)+1)%films.length]
  return <dialog ref={ref} aria-labelledby="film-title" onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
    <div className="viewer">
      <div className="playerHead">
        <div><h2 id="film-title">{film.title}</h2><p>{film.type}</p></div>
        <button onClick={close} aria-label="Close film" className="close">×</button>
      </div>
      {failed ? <p className="failed">Playback unavailable. <a href={driveLink(film)} target="_blank" rel="noreferrer">Watch on Google Drive ↗</a></p> :
        <video src={media(film.id,'mp4')} poster={media(film.hero||film.id)} controls playsInline autoPlay onError={()=>setFailed(true)} />}
      <div className="playerFoot">
        <a href={driveLink(film)} target="_blank" className="lineLink" rel="noreferrer">Drive original <Arrow angle={-45}/></a>
        <button className="lineLink" onClick={()=>watch(next)}>Next film <Arrow/></button>
      </div>
    </div>
  </dialog>
}
export default function Home(){
  const [film,watch]=useState(null)
  return <>
    <a href="#work" className="skip">Skip to selected work</a>
    <main>
      <Story watch={watch}/>
      <Work watch={watch}/>
      <Grade watch={watch}/>
      <Profile/>
    </main>
    {film && <Player key={film.id} film={film} close={()=>watch(null)} watch={watch}/>}
  </>
}
