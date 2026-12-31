import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile, mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'

// Serve the production build from local fixtures without a network dependency.
async function fixture(page) {
  const media=[]
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',async route=>{
    const {hostname,pathname:p}=new URL(route.request().url())
    if(hostname!=='portfolio.test') return route.abort()
    const path=p==='/'?'.next/server/app/index.html':p.startsWith('/_next/static/')?'.next/'+p.slice(7):p==='/icon.svg'?'app/icon.svg':'public'+p
    if(p.endsWith('.mp4')){
      media.push(p)
      const body=await readFile(path)
      const range=route.request().headers().range
      if(range){
        const [,a,b]=range.match(/bytes=(\d+)-(\d*)/)
        const start=Number(a),end=b?Number(b):body.length-1
        return route.fulfill({status:206,body:body.subarray(start,end+1),contentType:'video/mp4',headers:{'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+body.length}})
      }
    }
    return route.fulfill({path})
  })
  await page.goto('https://portfolio.test/')
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForFunction(()=>document.querySelector('.frame').style.width)
  return {media,errors}
}

test('responsive layout, reversible scroll, film selection and grading',async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL,args:['--mute-audio']})
  t.after(()=>browser.close())
  await mkdir('test-results',{recursive:true})
  for (const [width,height] of [[1280,800],[390,844],[320,568],[844,390]]){
    const page=await browser.newPage({viewport:{width,height}})
    page.setDefaultTimeout(8000)
    const {media,errors}=await fixture(page)
    const snap=async(label)=>page.screenshot({path:'test-results/'+width+label+'.jpg',quality:85,animations:'disabled'})
    await snap('top')
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth))
    assert.equal(media.length,0)
    if(width===1280 || width===390){
      for(const [n,fraction] of [['mid',.5],['end',.99],['reverse',0]]){
        await page.evaluate(f=>window.scrollTo({top:(document.querySelector('.track').clientHeight-innerHeight)*f,behavior:'instant'}),fraction)
        await page.waitForFunction(f=>{
          const s=document.querySelector('.screen').style
          const pull=Number(s.getPropertyValue('--pull'))
          return f===0 ? pull===0 : f>.9 ? pull===1 : pull>.47 && pull<.55 && document.querySelector('canvas').style.opacity==='1'
        },fraction)
        await snap(n)
      }
      await page.waitForFunction(()=>!document.querySelector('.intro').inert)
      await page.getByLabel('Next featured film').click()
      assert.match(await page.locator('.filmTitle').innerText(),/Nabila/)
      await snap('second')
      await page.getByLabel('Feature Marriott — Arrive').click()
      await snap('arrive')
      await page.getByLabel('Feature Nabila & Agung').click()
      await page.getByLabel('Previous featured film').click()
      assert.equal(media.length,0)
      await page.locator('.intro .play').click()
      await page.waitForFunction(()=>document.querySelector('video')?.currentTime>0)
      assert(media.every(m=>m==='/media/ride.mp4'))
      await page.getByText('Next film',{exact:true}).click()
      await page.waitForFunction(()=>document.querySelector('video')?.currentTime>0)
      assert(media.includes('/media/wedding.mp4'))
      for(const id of ['newyear','arrive','pink','remember','grade']){
        await page.getByText('Next film',{exact:true}).click()
        await page.waitForFunction(id=>document.querySelector('video')?.src.endsWith('/'+id+'.mp4') && document.querySelector('video').currentTime>0,id)
      }
      await page.keyboard.press('Escape')
      await page.locator('dialog').waitFor({state:'detached'})
      for(const id of ['work','color','profile','contact']){
        await page.locator('#'+id).evaluate(el=>el.scrollIntoView({behavior:'instant'}))
        await page.evaluate(()=>Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode())))
        await snap(id)
        if(id==='color'){
          await page.getByRole('button',{name:/Kitchen/}).click()
          const input=page.getByRole('slider')
          await input.press('ArrowRight')
          assert.equal(await input.inputValue(),'46')
        }
      }
    }
    await page.emulateMedia({reducedMotion:'reduce'})
    assert(await page.locator('.track').evaluate(el=>el.offsetHeight===innerHeight))
    assert.deepEqual(errors,[])
    await page.close()
  }
})
