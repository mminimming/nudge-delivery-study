/* A real same-origin browser popup. Native window controls belong to the OS. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const text={en:{title:'Delivery options',closed:'Return to the shopping window to continue.',unavailable:'This alternative is not available yet. You can keep express delivery.'},ja:{title:'配送方法',closed:'ショッピング画面に戻って続けてください。',unavailable:'この配送方法は現在選択できません。お急ぎ配送のまま進むことができます。'}};
  let controller;
  let current=null;
  function render(){
    try{controller=window.opener && !window.opener.closed?window.opener.DeliveryFollowup:null;current=controller?.getData();}catch{current=null;}
    const language=current?.language||document.documentElement.lang||'en';
    const local=text[language]||text.en;
    document.documentElement.lang=language;document.title=local.title;$('windowTitle').textContent=local.title;
    if(!current){$('status').hidden=false;$('status').textContent=local.closed;$('keep').disabled=true;$('accept').disabled=true;$('language').disabled=true;return;}
    const t=value=>language==='ja'?controller.translate(value):value;
    $('language').value=language;
    $('question').textContent=t(current.offer?'How about delivery within 2 days instead?':'Are you sure you don’t want to choose flexible delivery?');
    $('service').textContent=t('Flexible delivery');
    $('deliveryComparison').hidden=!current.offer;
    $('originalDays').textContent=t('Within 3 days');
    $('offeredDays').textContent=t('Within 2 days');
    $('description').textContent=t(current.offer?'The delivery date and time will be assigned.':'Within 3 days · Date and time assigned');
    $('fee').textContent=current.fee===null?'':`¥${current.fee.toLocaleString('en-US')}`;
    $('keep').textContent=t('Keep express delivery');$('accept').textContent=t(current.offer?'Accept this option':'Choose flexible delivery');
    $('accept').disabled=current.fee===null;
    $('status').hidden=current.fee!==null;if(current.fee===null)$('status').textContent=local.unavailable;
  }
  $('language').onchange=()=>{controller?.setLanguage($('language').value);render();};
  function respond(accept){
    if(!controller?.getData())return;
    $('keep').disabled=true;$('accept').disabled=true;
    controller.respond(accept);
    if(!window.closed)window.close();
  }
  $('keep').onclick=()=>respond(false);$('accept').onclick=()=>respond(true);
  render();$('keep').focus();setInterval(render,500);
})();
