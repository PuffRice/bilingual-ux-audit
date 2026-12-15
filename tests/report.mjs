import {chromium} from '../uxui-audit/node_modules/playwright/index.mjs'
import {pathToFileURL} from 'node:url'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {read,auditCheck,hash,picture} from '../uxui-audit/scripts/core.mjs'
const require=createRequire(new URL('../uxui-audit/package.json',import.meta.url))
const [before,after]=process.argv.slice(2)
const {findings}=auditCheck(before)
const files=read(after+'/evidence-manifest.json').files
for(const [p,h] of Object.entries(files))assert.equal(hash(picture(after,p)),h)
for(const r of read(after+'/verification.json').results)for(const e of r.evidence)assert.ok(files[e.before]&&files[e.after])
const browser=await chromium.launch()
try{
 for(const width of [360,1280]){
  const page=await browser.newPage({viewport:{width,height:800}})
  await page.addInitScript({path:require.resolve("axe-core/axe.min.js")})
  await page.goto(pathToFileURL(before+'/USABILITY_REPORT.html').href)
  await page.evaluate(async()=>Promise.all(Array.from(document.images,i=>{i.loading='eager';return i.decode()})))
  assert.equal(await page.locator('img').count(),findings.flatMap(f=>f.instances).length)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const problems=await page.evaluate(async()=> (await window.axe.run()).violations.map(v=>v.id))
  console.log(width,'axe',problems)
  assert.deepEqual(problems,[])
 }
}finally{await browser.close()}
