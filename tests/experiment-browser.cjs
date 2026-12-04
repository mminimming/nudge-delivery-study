/* Run against an isolated local test server. Requires Playwright and Chrome. */
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const base = process.env.DELIVERY_TEST_URL || 'http://127.0.0.1:8127/';
const profile = fs.mkdtempSync(path.join(os.tmpdir(),'delivery-study-test-'));
const output = path.resolve(__dirname,'../tmp/experiment-check');fs.mkdirSync(output,{recursive:true});
let context;
let page;
const errors=[];
let pendingResumeTested=false;
async function launch(){
 context=await chromium.launchPersistentContext(profile,{headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',viewport:{width:1440,height:1050},acceptDownloads:true});
 page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.locator('#taskTitle').waitFor();await page.locator('#languageSelect').waitFor();await page.selectOption(await page.locator('#followupDialog[open]').count()?'#popupLanguageSelect':'#languageSelect','en');
}
async function saved(){return page.evaluate(()=>JSON.parse(localStorage.getItem('delivery-study:sequential12:v1')));}
(async()=>{
 try {
  await launch();
  const first=await saved();assert.equal(first.sequence.length,12);assert.equal(new Set(first.sequence.map(c=>c.id)).size,12);
  const participant=first.participant_id;const sequence=JSON.stringify(first.sequence);
  for(let task=1;task<=12;task++){
   assert.match(await page.locator('#taskTitle').innerText(),new RegExp(`Selection ${task} of 12`));
   await page.locator('[data-add="toothbrush"]').click();await page.locator('#cartContinue').click();
   if(task===1){
    await page.selectOption('[name="destination_id"]','simulated');
    await page.selectOption('[name="housing_type"]','apartment');
    await page.locator('[name="reception_method"][value="face_to_face"]').check({force:true});
    assert.equal(await page.locator('[name="receiving_difficulty"]').count(),0);
    for(const name of ['box_available','unattended_allowed','other_receiver','pickup_available'])assert.equal(await page.locator(`[name="${name}"]`).count(),0);
   }else assert.equal(await page.locator('[name="housing_type"]').inputValue(),'apartment');
   if(task===1){await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(output,'receiving-desktop.png'),fullPage:true,animations:'disabled'});await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(output,'receiving-mobile.png'),fullPage:true,animations:'disabled'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.setViewportSize({width:1440,height:1050});}
   await page.locator('#deliveryForm button[type="submit"]').click();
   const condition=(await saved()).active.condition;
   const displayed=await page.locator('#deliveryOptions').innerText();
   assert.match(displayed,/¥500/);assert.match(displayed,condition.initial==='monetary'?/¥300/:/¥400/);
   assert.equal(await page.locator('#initialMessage').isVisible(),['environmental','driver_workload'].includes(condition.initial));
   if(condition.initial==='default')assert.equal(await page.locator('[name="delivery_option"][value="flexible_3d"]').isChecked(),true);
   if(task===1){await page.screenshot({path:path.join(output,'choice-desktop.png'),fullPage:true});}
   const bypass=condition.initial==='default'&&condition.followup==='reconfirmation';
   if(!bypass){await page.locator('[name="delivery_option"][value="express"]').check();await page.selectOption('#expressWindow','slot_10');}
   // Configured 2-day offers must be usable without a test-only price override.
   const isOffer=!bypass&&condition.followup==='alternative_offer';
   const expectsFollowup=!bypass&&condition.followup!=='none';
   const popupPromise=expectsFollowup?page.waitForEvent('popup'):null;
   await page.locator('#optionContinue').click();
   if(expectsFollowup){
    let decision=await popupPromise;decision.on('pageerror',e=>errors.push(e.message));
    await decision.locator('#question').waitFor();
    assert.equal(await page.locator('#followupDialog').isVisible(),false,'Native and in-page questions must not be visible together');
    assert.equal(await page.locator('#nativePopupNotice').isVisible(),true);
    let acceptButton='#accept',keepButton='#keep',question='#question',language='#language';
    if(isOffer){assert.equal(await decision.locator(acceptButton).isEnabled(),true);assert.equal((await saved()).active.followup_exposure.fee,condition.initial==='monetary'?300:400);}
    if(!pendingResumeTested){
      // Native close does not create a choice; the in-page fallback returns.
      const beforeClose=await saved();await decision.close();await page.locator('#followupDialog[open]').waitFor();
      assert.equal((await saved()).active.followup_response,null);
      assert.equal((await saved()).active.initial_confirmed_at,beforeClose.active.initial_confirmed_at);
      pendingResumeTested=true;await context.close();await launch();
      const after=await saved();assert.equal(after.participant_id,participant);assert.equal(after.active.initial_confirmed_at,beforeClose.active.initial_confirmed_at);await page.locator('#followupDialog[open]').waitFor();
      decision=page;acceptButton='#acceptFollowup';keepButton='#keepExpress';question='#followupQuestion';language='#popupLanguageSelect';
    }
    if(isOffer){
      const beforeLanguageChange=await saved();await decision.selectOption(language,'ja');
      assert.match(await decision.locator(question).innerText(),/2日以内/);assert.match(await decision.locator(acceptButton).innerText(),/この配送方法/);
      assert.equal((await saved()).active.initial_choice,beforeLanguageChange.active.initial_choice);await decision.selectOption(language,'en');
      await decision.screenshot({path:path.join(output,'alternative-popup.png')});
      await decision.locator(acceptButton).click();
      assert.equal((await saved()).active.final_choice,'flexible_2d');
      assert.match(await page.locator('#optionSummary').innerText(),condition.initial==='monetary'?/¥300/:/¥400/);
    }else{
      await decision.screenshot({path:path.join(output,'reconfirmation-popup.png')});
      await decision.locator(task%2?acceptButton:keepButton).click();
    }
   }else assert.equal(await page.locator('#followupDialog').isVisible(),false);
   await page.locator('#step4.active').waitFor();
   await page.locator('#confirmOrder').click();await page.locator('#step6.active').waitFor();
   const complete=await saved();assert.equal(complete.tasks.length,task);assert.equal(complete.active,null);
   assert.equal(complete.participant_id,participant);assert.equal(JSON.stringify(complete.sequence),sequence);
   if(bypass)assert.equal(complete.tasks.at(-1).followup_shown,false);
   // Closing the browser must preserve both identity and the next task.
   await context.close();await launch();
  }
  assert.equal(pendingResumeTested,true);
  const offerRecord=await page.evaluate(()=>submissionForTask(study.tasks.find(t=>t.final_choice==='flexible_2d')));assert.ok([300,400].includes(offerRecord.selected_option.fee));
  await page.locator('#step5.active').waitFor();
  for(const name of [...['environmental_concern','driver_workload_concern','price_sensitivity','speed_importance','precision_importance','schedule_control'],'reuse_intention','choice_satisfaction'])await page.locator(`[name="${name}"][value="5"]`).check({force:true});
  for(const [name,value] of Object.entries({shopping_frequency:'2',age_group:'25_34',gender:'prefer_not',employment:'employee',work_arrangement:'hybrid',household_size:'2'}))await page.selectOption(`[name="${name}"]`,value);
  await page.locator('#submitSurvey').click();await page.locator('#step6.active').waitFor();assert.ok((await saved()).completed_at);
  const download=page.waitForEvent('download');await page.locator('#downloadCsv').click();const file=await download;const csvPath=path.join(output,'test-choice-data.csv');await file.saveAs(csvPath);
  const csv=fs.readFileSync(csvPath,'utf8');assert.match(csv,/followup_shown/);assert.match(csv,/post_reuse_intention/);assert.match(csv,/flexible_2d/);
  await context.close();await launch();assert.match(await page.locator('#completeTitle').innerText(),/Thank you/);assert.equal((await saved()).tasks.length,12);
  await page.screenshot({path:path.join(output,'completed.png'),fullPage:true});
  assert.deepEqual(errors,[]);
  console.log('PASS: all 12 unique conditions; real browser restarts; default and follow-up branches; receiving profile; questionnaire; CSV; no page errors.');
  console.log('Screenshots:',output);
 }finally{if(context)await context.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
