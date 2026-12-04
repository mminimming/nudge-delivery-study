/* Bilingual delivery-choice study. One saved browser session, twelve unique tasks. */
'use strict';
const Engine = window.DeliveryExperiment;
const CONFIG = window.DELIVERY_EXPERIMENT_CONFIG;
const VERSION = CONFIG.version;
const UI_REVISION = '2026-12-04-single-popup-shorter-offer';
const STORAGE_KEY = 'delivery-study:sequential12:v1';
const SAFE = window.TaitoUI.escape;
const $ = id => document.getElementById(id);
const iso = () => new Date().toISOString();
const uuid = () => crypto.randomUUID();
const random = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
const yen = amount => `¥${amount.toLocaleString('en-US')}`;
let storageAvailable = true;
let staleTab = false;
let study;
try { study = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { storageAvailable = false; }
if (study && study.survey_version === '4.1-EN-Sequential12') {
  const previous=study.survey_version;
  // Preserve all existing progress, choices and the original protocol snapshot.
  try { localStorage.setItem(`${STORAGE_KEY}:backup:${previous}:${study.session_id}`,JSON.stringify(study)); } catch { storageAvailable=false; }
  study.tasks.forEach(t=>{t.survey_version ||= previous;});
  if(study.completed_at)study.final_survey_version ||= previous;
  if(study.active){study.active.resumed_from_version=previous;study.active.survey_version=VERSION;}
  study.version_history ||= [];study.version_history.push({from:previous,to:VERSION,at:iso()});
  study.survey_version=VERSION;
}
if (!study || study.survey_version !== VERSION) study = Engine.createStudy(uuid(), VERSION, random, uuid);
const save = () => {
  if(staleTab)return;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(study)); storageAvailable = true; }
  catch { storageAvailable = false; }
  if ($('storageWarning')) $('storageWarning').hidden = storageAvailable;
};
// On a NEW visit, advance only if the previous task was fully completed.
if (!study.active && study.tasks.length < 12) study.active = Engine.newTask(study);
study.ui_revision=UI_REVISION;
if(study.active)study.active.ui_revision=UI_REVISION;
save();
const active = () => study.active;
const event = (name, data = {}) => {
  if(staleTab)return;
  if (active()) active().events.push({event_name: name, timestamp: iso(), task_number: active().task_number, ...data});
  save();
};
const products = [
  {id:'detergent', name:'Laundry detergent', price:680, unit:'1 litre', image:'assets/laundry-detergent.png', description:'Unscented liquid detergent'},
  {id:'toothbrush', name:'Everyday toothbrushes', price:498, unit:'Pack of 4', image:'assets/toothbrush-4pack.png', description:'Soft bristles'},
  {id:'cable', name:'USB-C charging cable', price:899, unit:'1 metre', image:'assets/usb-c-cable.png', description:'Everyday charging cable'},
  {id:'tissue', name:'Toilet paper', price:798, unit:'12 rolls', image:'assets/toilet-paper-12roll.png', description:'Unscented, 3-ply'}
];
const selectedProducts = () => products.filter(p => active()?.cart[p.id]).map(p => ({...p, quantity: active().cart[p.id]}));
const subtotal = () => selectedProducts().reduce((sum,p) => sum + p.price * p.quantity, 0);
const selectField = (name, title, options, hint='') => `<label class="field-group"><span>${title} <em>*</em></span><select name="${name}" required><option value="">Please select</option>${options.map(([value,label]) => `<option value="${value}">${label}</option>`).join('')}</select>${hint?`<small>${hint}</small>`:''}</label>`;
const likert = (name,title) => `<fieldset class="likert-question"><legend>${title} <em>*</em></legend><div class="likert-scale">${[1,2,3,4,5,6,7].map(n=>`<label><input type="radio" name="${name}" value="${n}" required><span data-value="${n}">${n}</span></label>`).join('')}</div><div class="likert-labels"><span>Strongly disagree</span><span>Strongly agree</span></div></fieldset>`;
const traits = [
 ['environmental_concern','I consider the environmental impact important when choosing a delivery service.'],
 ['driver_workload_concern','I consider drivers’ workload important when choosing a delivery service.'],
 ['price_sensitivity','Differences in delivery fees strongly influence my delivery choice.'],
 ['speed_importance','Receiving my order as quickly as possible is important to me.'],
 ['precision_importance','Knowing the delivery time window precisely is important to me.'],
 ['schedule_control','I prefer to choose the delivery schedule myself.']
];
let network = null;
let surveyPage = false;
let lastFocus = null;
let sendInProgress = false;

document.body.innerHTML = `
<header class="site-header"><a class="brand" href="#" aria-label="Daily Essentials"><span class="brand-mark">D</span><span>Daily Essentials</span></a></header>
<main class="page-shell">
<div id="storageWarning" class="storage-warning" role="alert" hidden>Your progress cannot be saved in this browser. Please enable website storage before continuing.</div>
<section class="task-banner" aria-live="polite"><div><span class="eyebrow">CHECKOUT</span><strong id="taskTitle"></strong></div><span id="completedCount"></span></section>
<section class="progress-panel"><div class="progress-meta"><span id="progressLabel"></span><span id="progressCount"></span></div><div class="progress-track"><div id="progressBar" class="progress-bar"></div></div><ol class="progress-steps">${['Products','Receiving conditions','Delivery options','Review'].map((label,i)=>`<li data-progress-step="${i+1}">${label}</li>`).join('')}</ol></section>
<section id="step1" class="step"><div class="section-heading"><p class="eyebrow">ONLINE STORE</p><h1>Choose your products</h1><p>Add household essentials to your cart, then continue to delivery details.</p></div><div class="shop-layout"><div id="productGrid" class="product-grid"></div><aside class="cart-panel"><h2>Your cart <span id="cartCount">0</span></h2><div id="cartItems" class="cart-items"></div><div class="cart-total"><span>Product subtotal</span><strong id="cartTotal"></strong></div><p id="cartError" class="form-error" role="alert"></p><button id="cartContinue" class="button primary full-button">Continue</button></aside></div></section>
<section id="step2" class="step"><div class="section-heading"><p class="eyebrow">DELIVERY DETAILS</p><h1>Your receiving conditions</h1><p>Choose your delivery location and receiving method.</p></div>
<form id="deliveryForm" class="form-card" novalidate>

<div class="location-layout"><div class="location-fields"><label class="field-group"><span>Delivery location <em>*</em></span><select name="destination_id" id="destinationSelect" required><option value="">Please select</option><option value="simulated">Taito, Tokyo</option></select></label><p class="availability-hint">Select a point on the map or use the list.</p></div><div id="destinationMap"><p class="availability-hint">Loading the location map…</p></div></div>
<h2 class="form-subheading">Home and receiving access</h2><div class="form-grid">
${selectField('housing_type','Housing type',[['detached','Detached house'],['apartment','Apartment / condominium'],['dormitory_other','Dormitory / other']])}
</div>
<fieldset class="question reception-question"><legend>How would you like to receive this order? <em>*</em></legend><div class="reception-grid">${[
 ['face_to_face','Hand delivery','Receive the parcel in person.'],
 ['parcel_box','Delivery box','Have the parcel placed in a delivery box you can use.'],
 ['doorstep','Unattended doorstep delivery','Have the parcel left at your doorstep.'],
 ['convenience_pickup','Convenience-store pickup','Collect the parcel from a convenience-store pickup point.']
].map(([value,title,description])=>`<label><input type="radio" name="reception_method" value="${value}" required><span><b>${title}</b><small>${description}</small></span></label>`).join('')}</div></fieldset>
<p id="deliveryError" class="form-error" role="alert"></p><div class="action-row"><button class="button secondary" type="button" data-back="1">Back to products</button><button class="button primary" type="submit">View delivery options</button></div></form></section>
<section id="step3" class="step"><div class="section-heading"><p class="eyebrow">DELIVERY OPTIONS</p><h1>Choose your delivery option</h1><p>Compare the services below and select the option you prefer.</p></div><div id="deliveryNotice" class="model-note"></div><div id="initialMessage" hidden></div><div id="deliveryOptions" class="delivery-options taito-cards"></div><p id="optionError" class="form-error" role="alert"></p><div class="action-row"><button class="button secondary" type="button" data-back="2">Back to receiving conditions</button><button id="optionContinue" class="button primary">Next</button></div></section>
<section id="step4" class="step"><div class="section-heading"><p class="eyebrow">ORDER REVIEW</p><h1>Review your choice</h1></div><div class="checkout-layout"><div><article class="review-card"><h2>Products and receiving conditions</h2><div id="cartSummary" class="mini-cart"></div><dl id="deliverySummary"></dl></article><article class="review-card"><h2>Selected delivery</h2><div id="optionSummary"></div></article></div><aside class="order-total"><div id="reviewTotal"></div><button id="confirmOrder" class="button primary full-button">Confirm selection</button></aside></div></section>
<section id="step5" class="step"><div class="section-heading"><p class="eyebrow">FINAL QUESTIONNAIRE</p><h1>A few final questions</h1><p>Please answer a few questions about your shopping preferences and experience.</p></div><form id="surveyForm" novalidate><article class="survey-section"><span class="section-number">01</span><h2>Shopping preferences and experience</h2>${traits.map(([name,title])=>likert(name,title)).join('')}${selectField('shopping_frequency','Monthly online shopping frequency',[['0','0 orders'],['1','1–2 orders'],['2','3–5 orders'],['3','6–9 orders'],['4','10 or more orders']],'Average over the last 3 months. Include physical goods; exclude restaurant delivery and digital products.')}</article>
<article class="survey-section"><span class="section-number">02</span><h2>About you</h2><div class="form-grid">
${selectField('age_group','Age group',[['18_24','18–24'],['25_34','25–34'],['35_44','35–44'],['45_54','45–54'],['55_64','55–64'],['65_plus','65 or above'],['prefer_not','Prefer not to say']])}
${selectField('gender','Gender',[['female','Female'],['male','Male'],['other','Other'],['prefer_not','Prefer not to say']])}
${selectField('employment','Employment / activity status',[['employee','Employee'],['self_employed','Self-employed / freelance'],['student','Student'],['care','Homemaking / caregiving'],['retired','Retired'],['other','Other'],['prefer_not','Prefer not to say']])}
${selectField('work_arrangement','Work / study arrangement',[['onsite','Mostly on site'],['remote','Mostly from home'],['hybrid','Hybrid'],['na','Not applicable']])}
${selectField('household_size','Household size',[['1','1 person'],['2','2 people'],['3','3 people'],['4_plus','4 or more people']])}
</div><p class="availability-hint">Housing type was recorded with your receiving conditions.</p></article>
<article class="survey-section"><span class="section-number">03</span><h2>Your experience</h2>${likert('reuse_intention','I would use this website again when purchasing similar products.')}${likert('choice_satisfaction','Overall, I am satisfied with my delivery choices.')}</article>
<p id="surveyError" class="form-error" role="alert"></p><div class="action-row end"><button id="submitSurvey" class="button primary" type="submit">Submit and finish</button></div></form></section>
<section id="step6" class="step complete-panel"><div class="complete-icon">✓</div><p class="eyebrow">PROGRESS SAVED</p><h1 id="completeTitle"></h1><p id="completeMessage"></p><p id="submissionStatus" class="submission-status" aria-live="polite"></p><div class="complete-actions"><button id="nextTask" class="button primary">Continue shopping</button><button id="openSurvey" class="button primary" hidden>Continue to the questionnaire</button><button id="downloadJson" class="button secondary">Download JSON</button><button id="downloadCsv" class="button secondary">Download choice data (CSV)</button><button id="retryUpload" class="button secondary" hidden>Retry saving online</button></div></section>
<aside id="researchPanel" class="model-note" hidden></aside>
</main><footer><span>Daily Essentials</span></footer>
<dialog id="followupDialog" aria-labelledby="followupQuestion"><div class="window-bar"><button id="reopenFollowup" class="button secondary" type="button">Open in a separate window</button><span id="popupStatus" role="status"></span></div><div class="modal-content"><h2 id="followupQuestion"></h2><div id="followupSummary" class="offer-summary"></div><p id="offerNotice" class="availability-hint" hidden></p><div class="modal-actions"><button id="keepExpress" class="button secondary">Keep express delivery</button><button id="acceptFollowup" class="button primary"></button></div></div></dialog><aside id="nativePopupNotice" class="popup-window-notice" hidden role="status"><span>Continue in the delivery window.</span><button id="focusFollowup" class="button secondary" type="button">Show delivery window</button></aside>`;

function showStep(n) {
  if (active() && n <= 4) active().current_step = n;
  surveyPage = n === 5;
  document.querySelectorAll('.step').forEach((el,index) => el.classList.toggle('active', index + 1 === n));
  document.querySelector('.progress-panel').hidden = n > 4;
  const labels = ['Products','Receiving conditions','Delivery options','Review'];
  $('progressLabel').textContent = labels[n-1] || 'Complete';
  $('progressCount').textContent = `${Math.min(n,4)} / 4`;
  $('progressBar').style.width = `${Math.min(n,4)*25}%`;
  document.querySelectorAll('[data-progress-step]').forEach(el => el.classList.toggle('active', +el.dataset.progressStep <= n));
  $('taskTitle').textContent = active() ? `Selection ${active().task_number} of 12` : (study.completed_at ? 'Complete' : 'Selections complete');
  $('completedCount').textContent = `${study.tasks.length} / 12 selections saved`;
  save();
  window.scrollTo({top:0,behavior:'instant'});
  if (n <= 4) event('page_viewed',{page:n});
  renderResearchPanel();
}
function renderResearchPanel() {
  const research = new URLSearchParams(location.search).has('research');
  $('researchPanel').hidden = !research;
  if (!research) return;
  const condition = active()?.condition;
  $('researchPanel').textContent = condition ? `Research preview: ${condition.id}. Alternative-offer fee: ${yen(Engine.fees(condition,CONFIG).flexible_2d)} (provisionally follows Flexible). Browser-based assignment balances counts within a completed participant, not positions across all participants.` : 'Research preview: all choice tasks saved.';
}
function renderProducts() {
  $('productGrid').innerHTML = products.map(p=>`<article class="product-card"><div class="product-image"><img src="${p.image}" alt="${p.name}"></div><p class="stock">In stock</p><h3>${p.name}</h3><div class="product-meta">${p.description} · ${p.unit}</div><div class="product-bottom"><span class="product-price">${yen(p.price)}</span><button class="add-product" data-add="${p.id}" type="button">Add to cart</button></div></article>`).join('');
  document.querySelectorAll('[data-add]').forEach(button=>button.onclick=()=>changeCart(button.dataset.add,1));
  renderCart();
}
function resetUnconfirmedChoice() {
  const t = active();
  if (t?.initial_confirmed_at) return;
  t.selection = null; t.exposures = []; t.default_applied = false; t.express_window = null;
}
function changeCart(id,amount) {
  if (!active() || active().initial_confirmed_at) return;
  resetUnconfirmedChoice();
  active().cart[id] = Math.max(0,(active().cart[id]||0)+amount);
  if (!active().cart[id]) delete active().cart[id];
  event(amount>0?'product_added':'product_removed',{product_id:id});
  renderCart();
}
function renderCart() {
  const entries = selectedProducts();
  $('cartCount').textContent = entries.reduce((sum,p)=>sum+p.quantity,0);
  $('cartTotal').textContent = yen(subtotal());
  $('cartItems').innerHTML = entries.length ? entries.map(p=>`<div class="cart-item"><strong>${p.name}</strong><span>${yen(p.price*p.quantity)}</span><div class="quantity-control"><button data-minus="${p.id}" type="button" aria-label="Remove one ${p.name}">−</button><span>${p.quantity}</span><button data-plus="${p.id}" type="button" aria-label="Add one ${p.name}">+</button></div></div>`).join('') : '<p class="empty-cart">Your cart is empty.</p>';
  document.querySelectorAll('[data-minus]').forEach(button=>button.onclick=()=>changeCart(button.dataset.minus,-1));
  document.querySelectorAll('[data-plus]').forEach(button=>button.onclick=()=>changeCart(button.dataset.plus,1));
}
function restoreForm(form,values) {
  Object.entries(values||{}).forEach(([key,value])=>{
    form.querySelectorAll(`[name="${key}"]`).forEach(el=>{ if(el.type==='radio') el.checked=el.value===String(value); else el.value=value; });
  });
}
function refreshMap() {
  if (!network) return;
  TaitoUI.map($('destinationMap'),network,{destinationId:$('destinationSelect').value,onPick:id=>{
    $('destinationSelect').value=id;
    $('destinationSelect').dispatchEvent(new Event('change',{bubbles:true}));
  }});
  const caption=$('destinationMap').querySelector('.map-caption');
  if(caption) caption.innerHTML='<span>■ Depot　<span class="purple">●</span> Delivery location　<span class="orange">●</span> Selected</span><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>';
  const map=$('destinationMap').querySelector('svg'); if(map) map.setAttribute('aria-label','Delivery locations in Taito, Tokyo');
  const depot=$('destinationMap').querySelector('.map-label'); if(depot && depot.textContent.includes('拠点')) depot.textContent='Depot';
}
// Unconfirmed choices use today's Japan calendar date. Confirmed choices retain
// their displayed date, even if a participant resumes after midnight.
function refreshOrderDate(now = new Date()) {
  const t=active();if(!t || t.initial_confirmed_at)return false;
  const day=Engine.orderDay(now);
  if(t.order_calendar_date===day)return false;
  const previous=t.order_calendar_date || Engine.orderDay(t.order_date);
  t.order_calendar_date=day;t.order_date=now.toISOString();
  event('order_date_refreshed',{previous_date:previous,order_calendar_date:day,time_zone:'Asia/Tokyo'});
  return true;
}
function dateLabel(addDays) {
  return Engine.deliveryDateLabel(active().order_calendar_date || Engine.orderDay(active().order_date),addDays);
}
function refreshLiveDates() {
  if(active()?.current_step!==3 || active().initial_confirmed_at)return false;
  if(!refreshOrderDate())return false;
  renderOptions();return true;
}
function exposureOptions() {
  const price=Engine.fees(active().condition,CONFIG);
  return [
    {id:'express',label:'Express delivery',fee:price.express,lead_days:1,window_hours:2,available:true},
    {id:'flexible_3d',label:'Flexible delivery',fee:price.flexible,lead_days_max:3,window_hours:null,available:true}
  ];
}
function renderOptions() {
  const t=active(); if(!t) return;
  refreshOrderDate();
  if(!t.exposures.length) {
    t.exposures=exposureOptions();
    event('initial_options_shown',{options:t.exposures,initial_intervention:t.condition.initial,order_calendar_date:t.order_calendar_date,time_zone:'Asia/Tokyo'});
  }
  if(t.condition.initial==='default' && !t.default_applied && !t.initial_confirmed_at) {
    t.selection='flexible_3d'; t.default_applied=true;
    event('default_applied',{alternative:'flexible_3d'});
  }
  const price=Engine.fees(t.condition,CONFIG);
  $('deliveryNotice').textContent=`Order date: ${dateLabel(0)}.`;
  if(t.delivery.reception_method==='convenience_pickup')$('deliveryNotice').textContent+=' The delivery window refers to arrival at the pickup point, not your collection time.';
  const type=t.condition.initial;
  $('initialMessage').hidden=!['environmental','driver_workload'].includes(type);
  $('initialMessage').className='intervention-message';
  $('initialMessage').textContent=CONFIG.messages[type]?.en || '';
  $('deliveryOptions').innerHTML=`
  <article class="delivery-card ${t.selection==='express'?'selected':''}"><label class="service-selector"><input type="radio" name="delivery_option" value="express" ${t.selection==='express'?'checked':''}><span class="option-tag">Express delivery</span><h3>Tomorrow · ${dateLabel(1)}</h3><h4>${yen(price.express)}</h4><p>Choose a 2-hour delivery window.</p></label><label class="field-group slot-field"><span>Delivery window</span><select id="expressWindow"><option value="">Select a 2-hour window</option>${CONFIG.expressWindows.map(w=>`<option value="${w.id}" ${t.express_window===w.id?'selected':''}>${w.label}</option>`).join('')}</select></label></article>
  <article class="delivery-card ${t.selection==='flexible_3d'?'selected':''}"><label class="service-selector"><input type="radio" name="delivery_option" value="flexible_3d" ${t.selection==='flexible_3d'?'checked':''}><span class="option-tag">Flexible delivery</span><h3>Within 3 days</h3><h4>${type==='monetary'?`<del>${yen(CONFIG.baseFees.flexible)}</del> `:''}${yen(price.flexible)}</h4><p>The delivery date and time will be assigned by the operator.</p>${type==='monetary'?`<div class="discount-message">Save an extra ${yen(CONFIG.monetaryDiscount)} with flexible delivery.</div>`:''}</label></article>`;
  document.querySelectorAll('[name="delivery_option"]').forEach(input=>input.onchange=()=>{
    t.selection=input.value; event('delivery_option_selected',{alternative:input.value});
    document.querySelectorAll('.delivery-card').forEach(card=>card.classList.toggle('selected',card.querySelector('input').value===input.value));
  });
  $('expressWindow').onchange=e=>{t.express_window=e.target.value;event('express_window_selected',{window_id:e.target.value});};
  save();
}
function showFollowup(openWindow = false) {
  const t=active(); if(!t?.pending_followup) return;
  const offer=t.condition.followup==='alternative_offer';
  const fee=offer?Engine.fees(t.condition,CONFIG).flexible_2d:Engine.fees(t.condition,CONFIG).flexible;
  $('followupQuestion').textContent=offer?'How about delivery within 2 days instead?':'Are you sure you don’t want to choose flexible delivery?';
  $('followupSummary').innerHTML=`<div>${offer?'<span class="offer-reference">Flexible delivery</span><div class="offer-days"><del>Within 3 days</del><span aria-hidden="true">→</span><strong>Within 2 days</strong></div>':'<strong>Flexible delivery</strong>'}<p>${offer?'The delivery date and time will be assigned.':'Within 3 days · Date and time assigned'}</p></div>${fee!==null?`<strong class="offer-price">${yen(fee)}</strong>`:''}`;
  $('acceptFollowup').textContent=offer?'Accept this option':'Choose flexible delivery';
  $('acceptFollowup').disabled=offer && fee===null;
  $('offerNotice').hidden=!(offer && fee===null);
  $('offerNotice').textContent='This alternative is not available yet. You can keep express delivery.';
  const updatedOffer=t.followup_shown && (t.followup_exposure?.fee!==fee || (offer && !t.followup_exposure?.comparison));
  if(!t.followup_shown || updatedOffer) {
    if(updatedOffer){t.followup_exposure_history ||= [];t.followup_exposure_history.push({...t.followup_exposure});}
    t.followup_shown=true;
    t.followup_exposure={shown_at:iso(),policy:t.condition.followup,initial_choice:t.initial_choice,alternative:offer?'flexible_2d':'flexible_3d',fee,available:fee!==null,comparison:offer?{reference_service:'flexible_3d',original_lead_days_max:3,offered_lead_days_max:2,presentation:'strikethrough'}:null};
    event(updatedOffer?'followup_offer_updated':'followup_shown',t.followup_exposure);
  }
  lastFocus=document.activeElement;
  if(!$('followupDialog').open) $('followupDialog').showModal();
  $('keepExpress').focus(); save();
  if(openWindow)openFollowupWindow();
}
let followupWindow=null;
let popupWatcher=null;
function setNativeWindowOpen(open){
  // Only one decision surface is visible: native window OR fallback dialog.
  document.querySelectorAll('header.site-header,main.page-shell,footer').forEach(el=>el.inert=open);
  $('nativePopupNotice').hidden=!open;
  if(open && $('followupDialog').open)$('followupDialog').close();
}
function closeFollowupWindow(){
  if(popupWatcher){clearInterval(popupWatcher);popupWatcher=null;}
  if(followupWindow && !followupWindow.closed)followupWindow.close();
  followupWindow=null;
  setNativeWindowOpen(false);
}
function openFollowupWindow(){
  if(!active()?.pending_followup)return;
  if(followupWindow && !followupWindow.closed){followupWindow.focus();return;}
  const width=720,height=460;
  const left=Math.round(window.screenX+(window.outerWidth-width)/2);
  const top=Math.round(window.screenY+(window.outerHeight-height)/2);
  followupWindow=window.open('followup.html','deliveryFollowup',`popup=yes,width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`);
  if(!followupWindow){
    $('popupStatus').textContent='Allow pop-ups to open a separate window, or choose below.';
    event('followup_window_blocked');return;
  }
  setNativeWindowOpen(true);
  followupWindow.focus();
  $('popupStatus').textContent='The delivery offer is open in a separate window.';
  event('followup_window_opened');
  popupWatcher=setInterval(()=>{
    if(followupWindow?.closed){
      clearInterval(popupWatcher);popupWatcher=null;followupWindow=null;
      setNativeWindowOpen(false);
      if(active()?.pending_followup){
        if(!$('followupDialog').open)$('followupDialog').showModal();
        $('popupStatus').textContent='Reopen the delivery offer or choose below.';
        event('followup_window_closed_without_response');
        $('reopenFollowup').focus();
      }
    }
  },400);
}
window.DeliveryFollowup={
  getData(){
    const t=active();if(!t?.pending_followup)return null;
    const offer=t.condition.followup==='alternative_offer';
    return {language:window.StudyI18n?.language||'en',offer,fee:offer?Engine.fees(t.condition,CONFIG).flexible_2d:Engine.fees(t.condition,CONFIG).flexible};
  },
  translate(text){return window.StudyI18n?.translate(text)||text;},
  setLanguage(value){window.StudyI18n?.setLanguage(value);},
  respond(accept){if(staleTab || !active()?.pending_followup)return;handleFollowup(Boolean(accept));},
};
$('reopenFollowup').onclick=openFollowupWindow;
$('focusFollowup').onclick=openFollowupWindow;
window.addEventListener('pagehide',closeFollowupWindow);
function handleFollowup(accept) {
  try {
    Engine.respond(active(),accept,Engine.fees(active().condition,CONFIG).flexible_2d);
    event('followup_responded',{response:active().followup_response,final_choice:active().final_choice});
    $('followupDialog').close();
    closeFollowupWindow();
    if(lastFocus?.isConnected) lastFocus.focus();
    renderReview(); showStep(4);
  } catch(error) { $('offerNotice').hidden=false; $('offerNotice').textContent=error.message; }
}
function renderReview() {
  const t=active(), d=t.delivery, fee=recordedFee(t);
  const selected=t.final_choice==='express'?'Express delivery':t.final_choice==='flexible_2d'?'Flexible delivery within 2 days':'Flexible delivery within 3 days';
  const window=CONFIG.expressWindows.find(w=>w.id===t.initial_express_window);
  const details=t.final_choice==='express'?`Tomorrow (${dateLabel(1)}) · ${window.label}`:'The operator assigns the delivery date and time.';
  $('cartSummary').innerHTML=selectedProducts().map(p=>`<div>${p.name} × ${p.quantity} · ${yen(p.price*p.quantity)}</div>`).join('');
  const methodLabels={face_to_face:'Hand delivery',parcel_box:'Delivery box',doorstep:'Unattended doorstep delivery',convenience_pickup:'Convenience-store pickup'};
  const housingLabels={detached:'Detached house',apartment:'Apartment / condominium',dormitory_other:'Dormitory / other'};
  const pairs=[['Housing',housingLabels[d.housing_type]||d.housing_type],['Receiving method',methodLabels[d.reception_method]||'Previously recorded receiving conditions']];
  $('deliverySummary').innerHTML=pairs.map(([label,value])=>`<dt>${label}</dt><dd>${SAFE(value)}</dd>`).join('');
  $('optionSummary').innerHTML=`<div class="summary-option"><h3>${selected}</h3><p>${details}</p><strong>${yen(fee)}</strong></div>`;
  $('reviewTotal').innerHTML=`<span>Product subtotal</span><b>${yen(subtotal())}</b><span>Delivery</span><b>${yen(fee)}</b><strong>Total</strong><strong>${yen(subtotal()+fee)}</strong>`;
}
function recordedFee(t) {
  return t.final_choice==='flexible_2d' ? t.followup_exposure.fee : t.exposures.find(o=>o.id===t.final_choice).fee;
}
function showCheckpoint() {
  $('completeTitle').textContent=`Selection ${study.tasks.length} of 12 saved`;
  $('completeMessage').textContent=study.tasks.length<12?'Your selection is saved. Continue when you are ready.':'Your selections are saved. Please complete the final questionnaire.';
  $('nextTask').hidden=study.tasks.length>=12;
  $('openSurvey').hidden=study.tasks.length<12;
  showStep(6); updateTransmissionStatus();
}
function startNextTask() {
  if(active()) return;
  if(study.tasks.length>=12) {showSurvey();return;}
  study.active=Engine.newTask(study); study.active.ui_revision=UI_REVISION;save();
  study.active.language=study.language||'en';save();
  renderProducts(); restoreForm($('deliveryForm'),study.profile); refreshMap(); showStep(1);
}
function showSurvey() {restoreForm($('surveyForm'),study.survey); showStep(5);}
function showFinished() {
  $('completeTitle').textContent='Thank you';
  $('completeMessage').textContent='Your selections and questionnaire have been saved.';
  $('nextTask').hidden=true; $('openSurvey').hidden=true;
  showStep(6);updateTransmissionStatus();
}
function remoteConfig() {
  const c=window.NUDGE_STUDY_CONFIG||{};
  const url=c.supabaseUrl||(c.supabaseProjectRef?`https://${c.supabaseProjectRef}.supabase.co`:'');
  return {url,key:c.supabasePublishableKey};
}
function submissionForTask(t) {
  const finalPrice=recordedFee(t);
  return {participant_id:study.participant_id,session_id:`${study.session_id}:task:${t.task_number}`,survey_version:t.survey_version||VERSION,
    assigned_condition:t.condition.id,selected_option_id:t.final_choice,cart_items:t.cart,
    delivery_information:{...t.delivery,task_number:t.task_number,order_date:t.order_date,order_calendar_date:t.order_calendar_date,ui_revision:t.ui_revision,language:t.language||'en',language_history:t.language_history||[]},
    option_exposures:[...t.exposures,...(t.followup_exposure?[{...t.followup_exposure,stage:'followup'}]:[])],
    selected_option:{id:t.final_choice,fee:finalPrice,initial_choice:t.initial_choice,initial_express_window:t.initial_express_window,initial_confirmed_at:t.initial_confirmed_at,followup_policy:t.condition.followup,followup_shown:t.followup_shown,followup_response:t.followup_response,final_confirmed_at:t.final_confirmed_at},
    survey_responses:{record_type:'choice_task',task_number:t.task_number},event_log:t.events,
    client_started_at:t.started_at,client_submitted_at:t.final_confirmed_at};
}
function submissionForSurvey() {
  return {participant_id:study.participant_id,session_id:`${study.session_id}:survey`,survey_version:study.final_survey_version||VERSION,assigned_condition:'within_participant_12',
    delivery_information:study.profile,option_exposures:[],selected_option:{},survey_responses:{...study.survey,record_type:'final_survey',traits_measured_at:'post_tasks',completed_tasks:study.tasks.length,condition_sequence:study.sequence},event_log:[],client_started_at:study.started_at,client_submitted_at:study.completed_at};
}
function updateTransmissionStatus() {
  const local=['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname);
  const c=remoteConfig();
  if(local || !c.url || !c.key) { $('submissionStatus').textContent='Your selections are saved. You can download a copy below.'; $('retryUpload').hidden=true; return; }
  const records=study.tasks.length+(study.completed_at?1:0);
  const sent=Object.values(study.transmission).filter(x=>x.status==='sent').length;
  $('submissionStatus').textContent=sent===records?'Your selections have been saved online.':`Saved in this browser. ${sent} of ${records} records sent online. You can retry or download a backup.`;
  $('retryUpload').hidden=sent===records;
}
async function flushSubmissions() {
  if(sendInProgress) return;
  const c=remoteConfig();
  if(['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname)||!c.url||!c.key) {updateTransmissionStatus();return;}
  sendInProgress=true;
  const records=study.tasks.map(submissionForTask); if(study.completed_at)records.push(submissionForSurvey());
  try {for(const record of records) {
    if(study.transmission[record.session_id]?.status==='sent') continue;
    try {
      const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),12000);
      let response;
      try {response=await fetch(`${c.url.replace(/\/$/,'')}/rest/v1/study_submissions`,{method:'POST',signal:controller.signal,headers:{apikey:c.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(record)});} finally {clearTimeout(timeout);}
      // Immutable per-task IDs make duplicate retries idempotent.
      if(!response.ok) {
        const detail=await response.json().catch(()=>({}));
        if(response.status!==409 || detail.code!=='23505')throw Error(`HTTP ${response.status}`);
      }
      study.transmission[record.session_id]={status:'sent',at:iso()};
    } catch(error) {study.transmission[record.session_id]={status:'pending',at:iso(),error:error.message};}
    save();updateTransmissionStatus();
  }} finally {sendInProgress=false;updateTransmissionStatus();}
}
function choiceRows() {
  return study.tasks.flatMap(t=>{
    const options=[...t.exposures];
    if(t.followup_exposure?.alternative==='flexible_2d') options.push({id:'flexible_2d',fee:t.followup_exposure.fee});
    return options.map(o=>({participant_id:study.participant_id,task:t.task_number,alternative:o.id,fee:o.fee,
      initial_available:o.id==='flexible_2d'?0:1,followup_available:o.id==='flexible_2d'?(t.followup_exposure.available?1:0):null,
      initial_choice:o.id===t.initial_choice?1:0,final_choice:o.id===t.final_choice?1:0,
      initial_intervention:t.condition.initial,followup_policy:t.condition.followup,followup_shown:t.followup_shown?1:0,
      followup_response:t.followup_response,selected_window:t.initial_express_window,initial_confirmed_at:t.initial_confirmed_at,final_confirmed_at:t.final_confirmed_at,
      ...t.delivery,...Object.fromEntries(Object.entries(study.survey||{}).map(([key,value])=>[`post_${key}`,value])),language:t.language||'en',ui_revision:t.ui_revision,order_calendar_date:t.order_calendar_date,survey_version:t.survey_version||VERSION}));
  });
}
function download(filename,content,type) {
  const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('cartContinue').onclick=()=>{if(!selectedProducts().length){$('cartError').textContent='Add at least one product to continue.';return;}restoreForm($('deliveryForm'),active().delivery||study.profile);refreshMap();showStep(2);};
$('deliveryForm').addEventListener('change',e=>{
  if(!active()||active().initial_confirmed_at)return;
  active().delivery=Object.fromEntries(new FormData($('deliveryForm')));resetUnconfirmedChoice();
  event('receiving_condition_changed',{field:e.target.name,value:e.target.value});if(e.target.name==='destination_id')refreshMap();
});
$('deliveryForm').onsubmit=e=>{
  e.preventDefault();if(!e.currentTarget.reportValidity())return;
  active().delivery=Object.fromEntries(new FormData(e.currentTarget));
  active().delivery.destination_label=$('destinationSelect').selectedOptions[0].textContent;
  event('receiving_conditions_confirmed',{conditions:active().delivery});renderOptions();showStep(3);
};
$('optionContinue').onclick=()=>{
  try {
    if(refreshLiveDates()){$('optionError').textContent='The date has changed. Please review the delivery dates and select Next again.';return;}
    Engine.recordInitial(active(),active().selection,active().express_window);
    event('initial_choice_confirmed',{choice:active().initial_choice,window_id:active().initial_express_window});
    // Prevent edits behind the modal after the first committed decision.
    if(active().pending_followup)showFollowup(true);else {renderReview();showStep(4);}
  } catch(error) {$('optionError').textContent=error.message;}
};
$('keepExpress').onclick=()=>handleFollowup(false);
$('acceptFollowup').onclick=()=>handleFollowup(true);
$('followupDialog').addEventListener('cancel',e=>e.preventDefault());
$('followupDialog').addEventListener('keydown',e=>{
  if(e.key!=='Tab')return;
  const buttons=[...$('followupDialog').querySelectorAll('button:not(:disabled),select:not(:disabled)')];
  if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus();}
  else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus();}
});
$('confirmOrder').onclick=()=>{
  if(!storageAvailable){$('optionError').textContent='Please enable website storage before continuing.';return;}
  event('final_choice_confirmed',{choice:active()?.final_choice});
  try {if(Engine.completeTask(study)){save();showCheckpoint();void flushSubmissions();}}catch(error){$('optionError').textContent=error.message;}
};
document.querySelectorAll('[data-back]').forEach(button=>button.onclick=()=>{
  if(active()?.initial_confirmed_at)return;showStep(+button.dataset.back);
});
$('nextTask').onclick=startNextTask;
$('openSurvey').onclick=showSurvey;
$('surveyForm').addEventListener('change',()=>{study.survey=Object.fromEntries(new FormData($('surveyForm')));save();});
$('surveyForm').onsubmit=e=>{
  e.preventDefault();if(study.tasks.length!==12||!e.currentTarget.reportValidity())return;
  study.survey=Object.fromEntries(new FormData(e.currentTarget));study.completed_at=iso();save();showFinished();void flushSubmissions();
};
$('downloadJson').onclick=()=>download(`delivery-study-${study.participant_id}.json`,JSON.stringify(study,null,2),'application/json');
$('downloadCsv').onclick=()=>{
  const rows=choiceRows();if(!rows.length)return;
  const columns=[...new Set(rows.flatMap(Object.keys))];
  const cell=value=>`"${String(value??'').replaceAll('"','""')}"`;
  download(`delivery-choices-${study.participant_id}.csv`,'\uFEFF'+[columns.map(cell).join(','),...rows.map(row=>columns.map(key=>cell(row[key])).join(','))].join('\r\n'),'text/csv;charset=utf-8');
};
$('retryUpload').onclick=()=>void flushSubmissions();
window.addEventListener('online',()=>void flushSubmissions());
window.addEventListener('study-language-changed',e=>{
  study.language=e.detail.language;
  if(active()){
    active().language=study.language;
    active().language_history ||= [];
    active().language_history.push({language:study.language,at:iso(),step:active().current_step});
    event('language_selected',{language:study.language});
  }else save();
});
window.addEventListener('storage',e=>{
  if(e.key!==STORAGE_KEY || e.newValue===JSON.stringify(study))return;
  // A queued event from a document being reloaded may already be obsolete.
  // Only lock this tab when the event still represents the current stored record.
  if(e.newValue!==localStorage.getItem(STORAGE_KEY))return;
  staleTab=true;
  // Avoid concurrent tabs overwriting a newer task or creating reload loops.
  $('storageWarning').hidden=false;
  $('storageWarning').innerHTML='Your progress was updated in another tab. Continue in one tab only. <button id="reloadStudy" class="button secondary">Reload this tab</button>';
  document.querySelectorAll('form input,form select,form button,.step button').forEach(el=>el.disabled=true);
  $('reloadStudy').onclick=()=>location.reload();
});
document.addEventListener('visibilitychange',()=>{event(document.hidden?'tab_hidden':'tab_visible');if(!document.hidden)refreshLiveDates();});
window.addEventListener('focus',refreshLiveDates);
setInterval(refreshLiveDates,15000);

renderProducts();
restoreForm($('deliveryForm'),active()?.delivery||study.profile);
if(study.completed_at)showFinished();
else if(!active())showSurvey();
else {
  const page=active().current_step>=3 && !active().initial_confirmed_at && !active().delivery?.reception_method ? 2 : active().current_step;
  if(page>=3&&active().delivery)renderOptions();
  if(page===4&&active().final_choice)renderReview();
  showStep(page);
  if(active().pending_followup)showFollowup();
}
void flushSubmissions();
fetch('data/taito-network.json').then(r=>{if(!r.ok)throw Error('Map unavailable');return r.json();}).then(data=>{
  network=data;
  const current=$('destinationSelect').value;
  $('destinationSelect').insertAdjacentHTML('beforeend',data.points.filter(p=>p.id!=='depot'&&p.kind!=='background').map(p=>`<option value="${SAFE(p.id)}">${SAFE(p.name)}</option>`).join(''));
  const selected=active()?.delivery?.destination_id||study.profile.destination_id||current;
  $('destinationSelect').value=selected;refreshMap();
}).catch(()=>{$('destinationMap').innerHTML='<p class="availability-hint">The map could not be loaded. Please choose a location from the list.</p>';});
