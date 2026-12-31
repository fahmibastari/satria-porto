import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile, mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'

// Serve the production build from local fixtures without a network dependency.
async function fixture(page,url='/') {
  const media=[]
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',async route=>{
    const {hostname,pathname:p}=new URL(route.request().url())
    if(hostname==='i.ytimg.com') return route.fulfill({path:'public/media/ride.webp'})
    if(hostname==='drive.google.com') return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Drive preview fixture</title>'})
    if(hostname==='www.youtube-nocookie.com') return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Documentary embed fixture</title>'})
    if(hostname!=='portfolio.test') return route.abort()
    const path=p==='/konsep'?'.next/server/app/konsep.html':p==='/'?'.next/server/app/index.html':p.startsWith('/_next/static/')?'.next/'+p.slice(7):p==='/icon.svg'?'app/icon.svg':'public'+p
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
  await page.goto('https://portfolio.test'+url)
  await page.evaluate(()=>document.fonts.ready)
  if(url==='/') {
    await page.waitForFunction(()=>document.querySelector('.frame').style.width)
    assert.equal(await page.locator('a[href*="/konsep"]').count(),0)
  }
  return {media,errors}
}

test('responsive layout, reversible scroll, film selection and grading',async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL,args:['--mute-audio']})
  t.after(()=>browser.close())
  await mkdir('test-results',{recursive:true})
  for (const [width,height] of [[1280,800],[390,844],[320,568],[844,390]]){
    const page=await browser.newPage({viewport:{width,height}})
    page.setDefaultTimeout(18000)
    const {media,errors}=await fixture(page)
    const icons=page.locator('.disc, .hoverPlay')
    assert(await icons.count()>0)
    assert(await icons.evaluateAll(nodes=>nodes.every(node=>
      node.textContent.trim()==='' && node.querySelector('svg[aria-hidden="true"] path')
    )), 'Play and external-link controls must use SVG rather than font glyphs')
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
      assert.equal(await page.locator('.close svg path').count(),1)
      await page.waitForFunction(()=>document.querySelector('dialog video')?.currentTime>0)
      assert(media.every(m=>m==='/media/ride.mp4'))
      await page.getByText('Next film',{exact:true}).click()
      await page.waitForFunction(()=>document.querySelector('dialog video')?.currentTime>0)
      assert(media.includes('/media/wedding.mp4'))
      for(const id of ['newyear','arrive','pink','remember','grade','fashion']){
        await page.getByText('Next film',{exact:true}).click()
        await page.waitForFunction(id=>document.querySelector('dialog video')?.src.endsWith('/'+id+'.mp4') && document.querySelector('dialog video').currentTime>0,id)
      }
      await page.getByText('Next film',{exact:true}).click()
      const embed=page.locator('iframe')
      await embed.waitFor()
      assert.equal(await embed.getAttribute('src'),'https://www.youtube-nocookie.com/embed/f6IwFiMtv1A?autoplay=1&playsinline=1&rel=0')
      assert.equal(await page.getByText('Watch on YouTube').getAttribute('href'),'https://www.youtube.com/watch?v=f6IwFiMtv1A')
      await page.keyboard.press('Escape')
      await page.locator('dialog').waitFor({state:'detached'})
      for(const id of ['work','color','profile','contact']){
        await page.locator('#'+id).evaluate(el=>el.scrollIntoView({behavior:'instant'}))
        await page.evaluate(()=>Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode())))
        await snap(id)
        if(id==='work'){
          const filter=name=>page.locator('.filters').getByRole('button',{name,exact:true}).click()
          const projects=page.locator('#work .project')
          for(const [name,count] of Object.entries({All:10,Commercial:3,'Company Profile':1,Fashion:1,'Music Video':1,Documentary:1,Wedding:1,Event:1,Travel:1})){
            await filter(name)
            assert.equal(await projects.count(),count)
            if(name==='Company Profile'){
              const clip=projects.locator('video')
              await projects.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}))
              await page.waitForFunction(()=>document.querySelector('.featureFilm video')?.currentTime>.1)
              assert(await clip.evaluate(v=>v.muted && v.loop && v.duration>8 && v.duration<12))
              assert.equal(await embed.count(),0)
              await page.getByLabel('Pause preview').click()
              assert(await clip.evaluate(v=>v.paused))
              assert.equal(await page.locator('.featureFilm .disc svg path').count(),1)
              assert.equal(await page.locator('.previewControl svg path').count(),1)
              await snap('djp')
              await page.getByLabel('Resume preview').click()
              await page.waitForFunction(()=>!document.querySelector('.featureFilm video').paused)
              await page.locator('#contact').evaluate(el=>el.scrollIntoView({behavior:'instant'}))
              await page.waitForFunction(()=>document.querySelector('.featureFilm video').paused)
              await projects.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}))
              await page.waitForFunction(()=>!document.querySelector('.featureFilm video').paused)
              await page.getByRole('button',{name:/Watch full film, DJP/}).click()
              await embed.waitFor()
              assert.equal(await embed.getAttribute('src'),'https://drive.google.com/file/d/15gMGRs6gGaa3T0aEnJOa3aWoQU00LCKG/preview')
              assert.equal(await page.getByText('Open in Drive').getAttribute('href'),'https://drive.google.com/file/d/15gMGRs6gGaa3T0aEnJOa3aWoQU00LCKG/view')
              assert(await clip.evaluate(v=>v.paused))
              await page.getByText('Next film',{exact:true}).click()
              assert.equal(await page.locator('dialog video').getAttribute('src'),'/media/ride.mp4')
              await page.getByLabel('Close film').click()
              await page.locator('#work').evaluate(el=>el.scrollIntoView({behavior:'instant'}))
            }
            if(name==='Music Video') assert.equal(await projects.getAttribute('href'),'https://www.youtube.com/watch?v=8b1qSCAqC3Q')
            if(name==='Documentary'){
              await projects.click()
              await embed.waitFor()
              await page.getByLabel('Close film').click()
            }
          }
          await filter('All')
          await page.getByLabel('Show index').click()
          await snap('index')
          assert.equal(await projects.count(),10)
          assert.equal(await page.locator('.filmIndex video').count(),0)
          await page.getByLabel('Show grid').click()
          await filter('Fashion')
          await page.getByText('Explore the fashion grade').click()
          await page.waitForFunction(()=>Math.abs(document.querySelector('#color').getBoundingClientRect().top)<2)
          const range=page.getByLabel('Fashion grading sequence')
          await range.press('Home')
          assert.equal(await range.inputValue(),'0')
          await page.getByRole('button',{name:'Final',exact:true}).click()
          assert.equal(await range.inputValue(),'23')
          await snap('fashion')
          await page.getByText('Play breakdown').click()
          await page.waitForFunction(()=>document.querySelector('dialog video')?.src.endsWith('fashion.mp4') && document.querySelector('dialog video').currentTime>0)
          await page.keyboard.press('Escape')
          await page.locator('dialog').waitFor({state:'detached'})
          await page.getByRole('button',{name:/Performance/}).click()
        }
        if(id==='color'){
          await page.getByRole('button',{name:/Kitchen/}).click()
          const input=page.getByRole('slider')
          await input.press('ArrowRight')
          assert.equal(await input.inputValue(),'46')
        }
      }
    }
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth))
    await page.emulateMedia({reducedMotion:'reduce'})
    assert(await page.locator('.track').evaluate(el=>el.offsetHeight===innerHeight))
    await page.locator('.filters').getByText('Company Profile',{exact:true}).click()
    await page.locator('.featureFilm').scrollIntoViewIfNeeded()
    assert.equal(await page.locator('.featureFilm video').getAttribute('src'),null)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    assert.deepEqual(errors,[])
    await page.close()
  }
  const saver=await browser.newPage({viewport:{width:390,height:844}})
  await saver.addInitScript(()=>Object.defineProperty(navigator.connection,'saveData',{value:true}))
  const {media,errors}=await fixture(saver)
  await saver.locator('.filters').getByText('Company Profile',{exact:true}).click()
  await saver.locator('.featureFilm').scrollIntoViewIfNeeded()
  await saver.locator('.featureFilm img').evaluate(img=>img.decode())
  assert.deepEqual(media,[])
  assert.deepEqual(errors,[])
  await saver.route('**/media/ride.mp4',route=>route.abort())
  await saver.locator('.filters').getByText('Travel',{exact:true}).click()
  await saver.locator('.project[data-id="ride"]').click()
  await saver.locator('.failed a svg').waitFor()
  assert.equal((await saver.locator('.failed a').innerText()).trim(),'Watch on Google Drive')
  await saver.close()
})

test('unlisted paper edition, reel credits, filters and color controls',async t=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL,args:['--mute-audio']})
  t.after(()=>browser.close())
  await mkdir('test-results',{recursive:true})
  for(const [width,height] of [[1280,800],[390,844],[320,568],[844,390],[1440,900],[768,1024]]){
    const page=await browser.newPage({viewport:{width,height}})
    page.setDefaultTimeout(8000)
    const {media,errors}=await fixture(page,'/konsep')
    const snap=async label=>page.screenshot({path:'test-results/paper-'+width+label+'.jpg',quality:90,animations:'disabled'})
    await page.waitForFunction(()=>document.querySelector('#top').style.getPropertyValue('--scroll'))
    await snap('cover')
    assert.match(await page.locator('meta[name="robots"]').getAttribute('content'),/noindex/)
    assert.deepEqual(media,[])
    assert.equal(await page.locator('#films [data-id]').count(),10)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(width===390||width===1280){
      await page.getByRole('button',{name:/Play showreel/}).click()
      await page.waitForFunction(()=>document.querySelector('dialog video')?.currentTime>0)
      assert(media.every(m=>m==='/media/paper-reel.mp4'))
      await page.locator('dialog video').evaluate(v=>{v.currentTime=5})
      await page.locator('dialog').getByRole('button',{name:/Fashion/}).click()
      assert.equal(await page.locator('dialog video').getAttribute('src'),'/media/fashion.mp4')
      await page.keyboard.press('Escape')
      for(const id of ['films','color','about','contact']){
        await page.locator('#'+id).evaluate(el=>el.scrollIntoView({behavior:'instant'}))
        await page.waitForFunction(()=>[...document.images].every(img=>{
          const rect=img.getBoundingClientRect()
          return rect.bottom<=0 || rect.top>=innerHeight || img.complete
        }))
        await snap(id)
        if(id==='films'){
          const filter=page.getByLabel('Filter films')
          await filter.selectOption('Company Profile')
          await page.getByRole('button',{name:'Pause preview'}).click()
          assert(await page.locator('[data-id=djp] video').evaluate(v=>v.paused))
          await page.getByRole('button',{name:'Resume preview'}).click()
          await page.getByRole('button',{name:/Watch DJP/}).click()
          assert.match(await page.locator('dialog iframe').getAttribute('src'),/drive\.google\.com.*preview/)
          await page.getByLabel('Close film').click()
          await filter.selectOption('All')
          assert.match(await page.locator('[data-id=seruit] a').getAttribute('href'),/8b1qSCAqC3Q/)
        }
        if(id==='color'){
          await page.getByRole('button',{name:/Kitchen/}).click()
          await page.getByLabel('Original footage visible').press('End')
          assert.equal(await page.getByRole('slider').inputValue(),'100')
          await page.locator('#color').getByRole('button',{name:/Fashion/}).click()
          await page.getByRole('button',{name:'Final'}).click()
          assert.equal(await page.getByRole('slider').inputValue(),'23')
          await page.getByText('Play breakdown').click()
          assert.equal(await page.locator('dialog video').getAttribute('src'),'/media/fashion.mp4')
          await page.keyboard.press('Escape')
        }
      }
    }
    assert.deepEqual(errors,[])
    await page.close()
  }
})
