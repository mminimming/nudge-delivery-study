const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const output=path.resolve(__dirname,'../tmp/bilingual-check');fs.mkdirSync(output,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
  const context=await browser.newContext({viewport:{width:1280,height:1000},reducedMotion:'reduce'});
  let page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8127/');await page.locator('#languageSelect').waitFor();
  const fixture=await page.evaluate(()=>{
   const old=Engine.createStudy('legacy-participant','4.1-EN-Sequential12',()=>.3,()=> 'legacy-session');
   const wanted=['default__none','environmental__alternative_offer'];old.sequence=[...wanted.map(id=>Engine.conditions.find(c=>c.id===id)),...old.sequence.filter(c=>!wanted.includes(c.id))];
   const legacy={housing_type:'apartment',destination_id:'simulated',box_available:'yes',unattended_allowed:'yes',other_receiver:'no',pickup_available:'yes',receiving_difficulty:'5'};
   old.active=Engine.newTask(old);old.active.delivery={...legacy};old.active.cart={toothbrush:1};
   old.active.exposures=[{id:'express',fee:500},{id:'flexible_3d',fee:400}];Engine.recordInitial(old.active,'flexible_3d',null);Engine.completeTask(old);
   old.active=Engine.newTask(old);Object.assign(old.active,{delivery:{...legacy},cart:{toothbrush:1},exposures:[{id:'express',fee:500},{id:'flexible_3d',fee:400}],selection:'express',express_window:'slot_14',current_step:3});
   Engine.recordInitial(old.active,'express','slot_14');old.active.followup_shown=true;
   old.active.followup_exposure={shown_at:new Date().toISOString(),policy:'alternative_offer',alternative:'flexible_2d',fee:null,available:false};
   study=old;localStorage.setItem('delivery-study:sequential12:v1',JSON.stringify(old));localStorage.setItem('delivery-study:language','ja');
   return {initial:old.active.initial_confirmed_at,sequence:JSON.stringify(old.sequence)};
  });
  await page.reload();await page.locator('#followupDialog[open]').waitFor();
  assert.equal(await page.locator('#languageSelect').inputValue(),'ja');
  assert.match(await page.locator('#followupQuestion').innerText(),/2日以内/);
  assert.equal(await page.locator('#acceptFollowup').isEnabled(),true);
  assert.match(await page.locator('#followupSummary').innerText(),/¥400/);
  let state=await page.evaluate(()=>JSON.parse(localStorage.getItem('delivery-study:sequential12:v1')));
  assert.equal(state.participant_id,'legacy-participant');assert.equal(state.tasks.length,1);assert.equal(JSON.stringify(state.sequence),fixture.sequence);
  assert.equal(state.active.initial_confirmed_at,fixture.initial);assert.equal(state.tasks[0].survey_version,'4.1-EN-Sequential12');
  assert.equal(state.active.followup_exposure_history[0].fee,null);assert.equal(state.active.followup_exposure.fee,400);
  assert.equal(state.survey_version,'4.2-Bilingual-Sequential12');
  await page.selectOption('#popupLanguageSelect','en');assert.match(await page.locator('#followupQuestion').innerText(),/How about delivery/);
  await page.selectOption('#popupLanguageSelect','ja');assert.match(await page.locator('#followupQuestion').innerText(),/2日以内/);
  await page.locator('#acceptFollowup').focus();await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'popupLanguageSelect');
  await page.screenshot({path:path.join(output,'japanese-alternative.png')});
  await page.locator('#acceptFollowup').click();await page.locator('#step4.active').waitFor();
  assert.match(await page.locator('#optionSummary').innerText(),/2日以内/);assert.match(await page.locator('#optionSummary').innerText(),/¥400/);
  await page.locator('#confirmOrder').click();await page.close();page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:8127/');await page.locator('#languageSelect').waitFor();
  assert.match(await page.locator('#taskTitle').innerText(),/課題 3 \/ 12/);
  await page.locator('[data-add="toothbrush"]').click();await page.locator('#cartContinue').click();
  assert.equal(await page.locator('[name="reception_method"]').count(),4);
  for(const name of ['receiving_difficulty','box_available','unattended_allowed','other_receiver','pickup_available'])assert.equal(await page.locator(`[name="${name}"]`).count(),0);
  assert.match(await page.locator('.reception-question legend').innerText(),/どのように受け取り/);
  for(const value of ['face_to_face','parcel_box','doorstep','convenience_pickup']){
   await page.locator(`[name="reception_method"][value="${value}"]`).check({force:true});
   assert.equal(await page.locator('[name="reception_method"]:checked').count(),1);
   assert.equal((await page.evaluate(()=>JSON.parse(localStorage.getItem('delivery-study:sequential12:v1')))).active.delivery.reception_method,value);
  }
  await page.locator('.reception-question').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(output,'japanese-receiving.png')});
  const beforeSwitch=await page.evaluate(()=>JSON.stringify(study.sequence));
  await page.selectOption('#languageSelect','en');assert.match(await page.locator('#step2 h1').innerText(),/Your receiving/);
  assert.equal(await page.locator('[name="reception_method"]:checked').inputValue(),'convenience_pickup');
  assert.equal(await page.evaluate(()=>JSON.stringify(study.sequence)),beforeSwitch);
  await page.locator('#deliveryForm button[type="submit"]').click();assert.match(await page.locator('#deliveryNotice').innerText(),/pickup point/);
  await page.selectOption('#languageSelect','ja');assert.match(await page.locator('#deliveryNotice').innerText(),/コンビニ/);
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));
  assert.equal(await page.locator('#languageSelect').isVisible(),true);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.screenshot({path:path.join(output,'japanese-mobile.png')});
  await page.evaluate(()=>showSurvey());assert.match(await page.locator('#step5 h1').innerText(),/最後のアンケート/);
  assert.match(await page.locator('[name="reuse_intention"]').first().locator('xpath=ancestor::fieldset').innerText(),/利用したい/);
  assert.deepEqual(errors,[]);
  console.log('PASS: legacy pending-offer upgrade without progress loss; actual acceptance; Japanese/English in place; four exclusive receiving methods; removed questions; pickup context; mobile; questionnaire.');
  console.log('Screenshots:',output);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
