const { chromium } = require(process.env.HERMES_HOME+'/hermes-agent/apps/desktop/node_modules/@playwright/test')
const assert=require('node:assert/strict')
const source=require('node:fs').readFileSync(__dirname+'/plugin.js','utf8').replace('export default','window.plugin=')
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try {
 const p=await browser.newPage({viewport:{width:1000,height:900}})
 await p.setContent(`<style>[role=textbox]{font:16px/22px monospace}</style><form data-slot="composer-root"><section data-slot="composer-surface"><div class="portal-composer-body" data-expanded><div class="portal-composer-field"><div data-slot="composer-rich-input" contenteditable="true" role="textbox"></div></div></div></section><div class="portal-composer-placeholder">Ask Hermes anything</div><button>Send</button></form><textarea></textarea>`)
 await p.addStyleTag({content:`[role=textbox]{padding:4px}[data-slot=composer-surface]{padding:7px 7px 9px}.portal-composer-body{display:grid;grid-template-areas:'q' 'chips' 'field';row-gap:2px}.portal-composer-field{grid-area:field;padding:4px 6px 2px}`})
 await p.addScriptTag({content:source})
 await p.evaluate(()=>{
   const field=document.querySelector('[role=textbox]');window.count=0;window.ime=false
   document.querySelector('form').onsubmit=e=>{e.preventDefault();window.count++}
   field.onkeydown=e=>{if(e.isComposing){window.ime=true;return}if((e.key==='Enter'&&!e.shiftKey)||(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==='k')){e.preventDefault();window.count++}}
   field.oninput=()=>window.draft=field.innerText
   plugin.register({onDispose:f=>window.cleanup=f})
 })
 const box=p.getByRole('textbox').first(),key=k=>p.keyboard.press(k),type=t=>p.keyboard.insertText(t),count=()=>p.evaluate(()=>window.count)
 const inset=()=>box.evaluate(el=>el.getBoundingClientRect().top-el.closest('section').getBoundingClientRect().top+parseFloat(getComputedStyle(el).paddingTop))
 assert.equal(await inset(),6)
 await box.focus()
 assert.equal(await p.locator('.portal-composer-placeholder').isVisible(),false)
 const boxHeight=()=>box.evaluate(el=>el.clientHeight)
 assert.equal(await boxHeight(),30)
 await type('def greet():');assert.equal(await boxHeight(),30);await key('Enter');await type('    return 42');assert.equal(await boxHeight(),52);console.log('PASS: placeholder hidden, empty/single line 30px, two lines 52px');await key('Enter');await key('Enter');await type('end')
 assert.equal(await p.evaluate(()=>window.draft),'def greet():\n    return 42\n\nend')
 await key('Shift+Enter');await type('done');assert((await box.innerText()).endsWith('end\ndone'))
 for(const k of ['Control+Enter','Control+Shift+K','Alt+Enter','Meta+Enter'])await key(k)
 assert.equal(await count(),0)
 await box.evaluate(el=>el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true})));assert(await p.evaluate(()=>window.ime))
 await key('Control+End');for(let i=6;i<=11;i++){
   await key('Enter');await type('line '+i)
   const [height,scroll]=await box.evaluate(el=>[el.clientHeight,el.scrollHeight]);
   if(i>=10) console.log(i,height,scroll)
   assert.equal(height,Math.min(i,10)*22+8);assert.equal(scroll>height,i>10)
 }
 for(let i=0;i<30;i++){await key('Enter');await type('line '+i)}
 const [h,sh]=await box.evaluate(el=>[el.clientHeight,el.scrollHeight]);assert(h===10*22+8&&sh>h);assert.equal(await count(),0)
 await p.getByText('Send',{exact:true}).click();assert.equal(await count(),1)
 await p.evaluate(()=>{
   const row=document.createElement('div');row.dataset.slot='composer-trailing-actions'
   row.style='display:flex;justify-content:flex-end;gap:2px'
   row.innerHTML='<button type="button" class="portal-composer-queue" aria-label="Queue message"><svg width="16"></svg></button><button type="button" class="portal-composer-stop">Stop</button>'
   document.querySelector('form').append(row)
   window.actions=[]
   row.firstChild.onclick=e=>{actions.push('queue');e.currentTarget.remove()}
   row.lastChild.onclick=()=>actions.push('stop')
 })
 const q=p.getByRole('button',{name:'Queue message'}),stop=p.getByRole('button',{name:'Stop'})
 const a=await stop.boundingBox(),b=await q.boundingBox()
 assert(a.x+a.width<b.x,'Stop must sit left of Queue')
 assert.equal(await q.evaluate(el=>getComputedStyle(el,'::after').content),'"Queue"')
 await q.click();assert.deepEqual(await p.evaluate(()=>actions),['queue'])
 assert.equal((await stop.boundingBox()).x,a.x,'Stop must not jump under pointer')
 await p.mouse.click(b.x+b.width/2,b.y+b.height/2);await stop.click()
 assert.deepEqual(await p.evaluate(()=>actions),['queue','stop']);assert.equal(await count(),1)
 console.log('PASS: native Queue and Stop separate; repeat click safe')
 await p.locator('textarea').focus();await key('Enter');assert.equal(await p.locator('textarea').inputValue(),'\n')
 await p.evaluate(()=>window.cleanup());assert.equal(await inset(),19);console.log('Expanded top inset: 19px native vs 6px compact');await box.focus();await key('Enter');assert.equal(await count(),2)
 console.log('PASS: code indentation, blank lines, Shift+Enter, no keyboard send/queue, IME, 30 more lines, click submit, unrelated field, unload. Heights:',h,sh)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
