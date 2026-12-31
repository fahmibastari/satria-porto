import s from './edition.module.css'

export function Arrow({angle=0}){
  return <svg width="22" height="22" viewBox="0 0 24 24" style={{transform:'rotate('+angle+'deg)'}} aria-hidden="true">
    <path d="M2 12h19m-8-8 8 8-8 8" stroke="currentColor" fill="none" strokeWidth="2"/>
  </svg>
}
export function Play(){
  return <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 1 19 10 4 19Z" fill="currentColor"/></svg>
}
export function Seal(){
  return <svg viewBox="0 0 95 55" aria-hidden="true" width="87" height="52" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 44Q28 13 44 6L30 47M9 36 46 24M84 12Q96 0 64 10Q26 24 67 25Q99 25 64 39Q28 53 44 36M8 51Q29 42 89 38" strokeWidth="5.5"/>
  </svg>
}
export function Star({className}){
  return <svg viewBox="0 0 120 120" aria-hidden="true" className={className} fill="currentColor">
    {Array.from({length:12},(_,i)=><path key={i} d="M55 2 65 1 64 63H54Z" transform={'rotate('+30*i+' 60 60)'}/>)}
  </svg>
}
// A hand-set, two-line title with tight pairs and slightly uneven baselines.
export function Lettering(){
  return <svg className={s.lettering} viewBox="0 0 620 328" fill="currentColor" fillRule="evenodd" aria-hidden="true">
    <defs><path id="blockA" d="M0 156 28 1 92 0 118 156H73L70 132H46L43 156ZM50 100H66L59 39Z"/></defs>
    <g transform="translate(5 0) scale(1.04 1)">
      <use href="#blockA"/>
      <path d="M121 0H166V117H206V156H121Z"/>
      <path d="M210 1H266Q320 0 320 52V108Q320 156 272 156H210ZM255 34V122H262Q275 122 275 106V49Q275 34 263 34Z"/>
      <path d="M327 0H372V156H327Z"/>
    </g>
    <g transform="translate(0 165)">
      <path d="M108 50H65V40Q65 29 55 29Q46 29 46 39Q46 48 63 56L81 65Q111 80 111 114Q111 158 55 158Q0 158 0 113V103H44V117Q44 129 55 129Q66 129 66 117Q66 106 47 97L31 89Q2 74 2 44Q2 -2 56 -2Q108 -2 108 41Z"/>
      <use href="#blockA" x="110"/>
      <path d="M210 0H321V37H289V156H243V37H210Z"/>
      <path d="M325 0H384Q434 0 434 39V49Q434 72 409 78Q434 83 434 111V138L436 156H390Q388 149 388 138V108Q388 94 374 94H370V156H325ZM370 32V65H377Q390 65 390 52V45Q390 32 377 32Z"/>
      <path d="M442 0H487V156H442Z"/>
      <use href="#blockA" x="490"/>
    </g>
  </svg>
}
export function Portrait(){
  // Coordinates follow the supplied 450 x 800 portrait. The original stays intact.
  const outline='M107 670 103 604 118 596 116 563 102 529 104 486 119 435 135 395 149 379 173 368 197 338 196 324 181 307 180 289 168 277 165 265 171 252 168 239 175 224 183 210 199 202 215 195 231 189 249 195 260 196 275 207 278 215 289 225 295 240 291 250 297 260 286 273 289 285 279 299 263 306 258 321 278 338 323 355 339 373 363 410 379 463 398 524 400 550 384 585 366 660 380 726 94 732Z'
  return <svg className={s.portrait} viewBox="86 170 330 547" aria-hidden="true">
    <defs>
      <clipPath id="paperCut"><path d={outline}/></clipPath>
      <pattern id="screenDots" width="2.5" height="2.5" patternUnits="userSpaceOnUse" patternTransform="rotate(27)">
        <circle cx="1" cy="1" r=".66" fill="#131211"/>
      </pattern>
    </defs>
    <path d={outline} fill="#fff9e9" stroke="#fff9e9" strokeWidth="10" strokeLinejoin="bevel"/>
    <g clipPath="url(#paperCut)">
      <image href="/media/aldi.webp" width="450" height="800" preserveAspectRatio="none" style={{filter:'grayscale(1) brightness(1.35) contrast(1.19)'}}/>
      <path d={outline} fill="url(#screenDots)" opacity=".48"/>
    </g>
  </svg>
}
