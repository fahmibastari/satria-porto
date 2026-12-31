import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {films,featured,grades} from '../app/films.mjs'
import {timeline} from '../app/story.mjs'

test('each published film is a fast-start MP4 with a distinct archive link',()=>{
  assert.equal(new Set(films.map(f=>f.drive)).size,films.length)
  for(const film of films){
    const file=readFileSync('public/media/'+film.id+'.mp4')
    assert(file.length<30*1024*1024)
    assert(file.indexOf('moov')>0 && file.indexOf('moov')<file.indexOf('mdat'))
    assert(file.includes('avc1') && file.includes('mp4a'))
  }
})
test('grade pairs, posters and scroll sheets exist',()=>{
  const files=[...films.map(f=>f.hero||f.id),...grades.flatMap(([id])=>[id,id+'-flat']),...featured.map(f=>f.id==='ride'?'scrub':f.id+'-scrub')]
  for(const id of files) assert(statSync('public/media/'+id+'.webp').size>1000)
})
test('scroll is reversible, bounded and covers every frame',()=>{
  const samples=Array.from({length:101},(_,i)=>timeline(i/100))
  assert.equal(new Set(samples.map(s=>s.frame)).size,16)
  assert.deepEqual(samples[0],timeline(-1))
  assert.deepEqual(samples.at(-1),timeline(3))
  samples.toReversed().forEach((s,i)=>{
    assert.deepEqual(s,timeline((100-i)/100))
    assert(s.enter===0 || s.exit===1)
  })
})
