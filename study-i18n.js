/* Display-only localization. Stored option/answer codes never change language. */
(function () {
  'use strict';
  const LANGUAGE_KEY='delivery-study:language';
  let language='en';try{language=localStorage.getItem(LANGUAGE_KEY)||'en';}catch{}
  if(!['en','ja'].includes(language))language='en';
  const pairs=[
    ['Daily Essentials','Daily Essentials'],['CHECKOUT','チェックアウト'],
    ['Simulated shopping · No payment or actual delivery','模擬ショッピング・実際の決済や配送はありません'],
    ['DELIVERY CHOICE STUDY','配送選択に関する調査'],
    ['Products','商品選択'],['Receiving conditions','受取方法'],['Delivery options','配送方法'],['Review','注文確認'],['Complete','完了'],
    ['ONLINE STORE','オンラインストア'],['Choose your products','商品を選んでください'],
    ['Add household essentials to your cart, then continue to delivery details.','日用品をカートに入れてから、お届け先と受取方法の設定に進んでください。'],
    ['Your cart','ショッピングカート'],['Product subtotal','商品小計'],['Continue','次へ'],['In stock','在庫あり'],['Add to cart','カートに入れる'],['Your cart is empty.','カートは空です。'],
    ['Laundry detergent','洗濯洗剤'],['Everyday toothbrushes','歯ブラシ'],['USB-C charging cable','USB-C充電ケーブル'],['Toilet paper','トイレットペーパー'],
    ['Unscented liquid detergent','無香料の液体洗剤'],['Soft bristles','やわらかい毛先'],['Everyday charging cable','日常用の充電ケーブル'],['Unscented, 3-ply','無香料・3枚重ね'],
    ['1 litre','1リットル'],['Pack of 4','4本入り'],['1 metre','1メートル'],['12 rolls','12ロール'],
    ['DELIVERY DETAILS','お届け先・受取方法'],['Your receiving conditions','お届け先と受取方法'],
    ['Choose a hypothetical delivery location. For the questions below, answer about your actual receiving situation.','仮想のお届け先を選んでください。受取方法については、ご自身の実際の状況を踏まえてお答えください。'],
    ['A hypothetical location, your real receiving conditions','お届け先は仮想の地点、受取方法はご自身の状況に合わせて選択'],
    ['The map provides a simulated delivery destination. No home address, absence schedule, name, or access code is required.','地図上の地点を模擬の配送先として使用します。実際の住所、不在時間、氏名、暗証番号の入力は不要です。'],
    ['Hypothetical delivery location','仮想のお届け先'],['Please select','選択してください'],['Simulated location in Taito, Tokyo','東京都台東区の仮想配送先'],
    ['Select a point on the map or use the list. This is not a request for your home address.','地図上の地点、または一覧から選択してください。ご自宅の住所を尋ねるものではありません。'],
    ['Loading the location map…','地図を読み込み中…'],['Home and receiving access','住居と受取方法'],['Housing type','住居タイプ'],
    ['Detached house','戸建て'],['Apartment / condominium','マンション・アパート'],['Dormitory / other','寮・その他'],
    ['How would you like to receive this order?','この商品をどのように受け取りたいですか？'],
    ['Hand delivery','対面受取'],['Receive the parcel in person.','配送員から直接受け取ります。'],
    ['Delivery box','宅配ボックス'],['Have the parcel placed in a delivery box you can use.','利用できる宅配ボックスに届けてもらいます。'],
    ['Unattended doorstep delivery','置き配'],['Have the parcel left at your doorstep.','玄関前など、指定した場所に置いてもらいます。'],
    ['Convenience-store pickup','コンビニ受取'],['Collect the parcel from a convenience-store pickup point.','受取先のコンビニで商品を受け取ります。'],
    ['Back to products','商品選択に戻る'],['View delivery options','配送方法を選ぶ'],
    ['DELIVERY OPTIONS','配送方法'],['Choose your delivery option','配送方法を選んでください'],
    ['Compare the services below and select the option you prefer.','以下の配送サービスを比較し、ご希望の方法を選んでください。'],
    ['Express delivery','お急ぎ配送'],['Flexible delivery','おまかせ配送'],['Within 3 days','3日以内にお届け'],
    ['Choose a 2-hour delivery window.','ご希望の2時間の配送枠を選択してください。'],
    ['Delivery window','配送時間帯'],['Select a 2-hour window','2時間の配送枠を選択してください'],
    ['The delivery date and time will be assigned by the operator.','配送日時は配送事業者が指定します。'],
    ['Back to receiving conditions','受取方法の設定に戻る'],['Next','次へ'],
    ['Flexible delivery allows more efficient delivery planning and may reduce environmental impact.','おまかせ配送は効率的な配送計画を可能にし、環境負荷の軽減につながる可能性があります。'],
    ['Flexible delivery allows more flexible scheduling and may ease drivers’ workload.','おまかせ配送は配送計画の柔軟性を高め、配送員の作業負担の軽減につながる可能性があります。'],
    ['Save an extra ¥100 with flexible delivery.','おまかせ配送を選ぶと、さらに100円割引になります。'],
    ['Are you sure you don’t want to choose flexible delivery?','おまかせ配送を選ばずに、このまま進みますか？'],
    ['How about delivery within 2 days?','2日以内のお届けはいかがですか？'],
    ['Delivery within 2 days','2日以内にお届け'],['The delivery date and time will be assigned.','配送日時は配送事業者が指定します。'],
    ['Within 3 days · Date and time assigned','3日以内・配送日時は事業者が指定'],
    ['Keep express delivery','お急ぎ配送のまま進む'],['Choose flexible delivery','おまかせ配送に変更する'],['Accept this option','この配送方法に変更する'],
    ['ORDER REVIEW','注文確認'],['Review your choice','選択内容をご確認ください'],
    ['Confirming completes this task. No order will be placed and no payment will be taken.','確定すると、この課題が完了します。実際の注文や決済は行われません。'],
    ['Products and receiving conditions','商品と受取方法'],['Housing','住居'],['Receiving method','受取方法'],['Previously recorded receiving conditions','以前に回答した受取条件'],
    ['Selected delivery','選択した配送方法'],['Flexible delivery within 2 days','おまかせ配送（2日以内）'],['Flexible delivery within 3 days','おまかせ配送（3日以内）'],
    ['The operator assigns the delivery date and time.','配送日時は配送事業者が指定します。'],
    ['Delivery','配送料'],['Total','合計'],['Confirm and complete this task','確定してこの課題を完了する'],['Your choice will be saved for this study.','選択内容は研究用の回答として保存されます。'],
    ['FINAL QUESTIONNAIRE','最後のアンケート'],['A few final questions','最後のアンケートにお答えください'],
    ['All 12 choice tasks are complete. Please answer these questions once to finish the study.','12回の選択課題が完了しました。最後に、以下の質問にお答えください。'],
    ['Shopping preferences and experience','買い物に関する意識と経験'],['About you','回答者について'],['Your experience','今回の体験について'],
    ['I consider the environmental impact important when choosing a delivery service.','配送方法を選ぶ際、環境への影響を重視する。'],
    ['I consider drivers’ workload important when choosing a delivery service.','配送方法を選ぶ際、配送員の業務負担を重視する。'],
    ['Differences in delivery fees strongly influence my delivery choice.','配送料の違いは、配送方法の選択に大きく影響する。'],
    ['Receiving my order as quickly as possible is important to me.','注文した商品をできるだけ早く受け取ることを重視する。'],
    ['Knowing the delivery time window precisely is important to me.','商品が届く時間帯を正確に把握することを重視する。'],
    ['I prefer to choose the delivery schedule myself.','配送日時は自分で選びたい。'],
    ['Monthly online shopping frequency','オンラインでの月平均注文回数'],
    ['Average over the last 3 months. Include physical goods; exclude restaurant delivery and digital products.','直近3か月の平均でお答えください。実物の商品を対象とし、飲食店のデリバリーやデジタル商品は含めないでください。'],
    ['0 orders','0回'],['1–2 orders','1～2回'],['3–5 orders','3～5回'],['6–9 orders','6～9回'],['10 or more orders','10回以上'],
    ['Age group','年齢層'],['65 or above','65歳以上'],['Prefer not to say','回答しない'],['Gender','性別'],['Female','女性'],['Male','男性'],['Other','その他'],
    ['Employment / activity status','就業・活動状況'],['Employee','会社員・職員'],['Self-employed / freelance','自営業・フリーランス'],['Student','学生'],['Homemaking / caregiving','家事・育児・介護'],['Retired','退職'],
    ['Work / study arrangement','勤務・通学形態'],['Mostly on site','主に出勤・通学'],['Mostly from home','主に在宅'],['Hybrid','出勤・通学と在宅の併用'],['Not applicable','該当なし'],
    ['Household size','世帯人数'],['1 person','1人'],['2 people','2人'],['3 people','3人'],['4 or more people','4人以上'],
    ['Housing type was recorded with your receiving conditions.','住居タイプは受取方法の設定時に回答済みです。'],
    ['I would use this website again when purchasing similar products.','今後、同様の商品を購入する際にも、このウェブサイトを利用したい。'],
    ['Overall, I am satisfied with the delivery choices I made in this study.','今回の調査で自分が選んだ配送方法に、全体として満足している。'],
    ['Strongly disagree','まったくそう思わない'],['Strongly agree','非常にそう思う'],['Submit and finish','回答を送信して終了'],
    ['PROGRESS SAVED','進行状況を保存しました'],['Continue to the next task','次の課題に進む'],['Complete the final questionnaire','最後のアンケートに回答する'],
    ['Download JSON','JSONをダウンロード'],['Download choice data (CSV)','選択データ（CSV）をダウンロード'],['Retry saving online','オンライン保存を再試行'],
    ['Your choice is saved. You may close this window. Open the same website in the same browser to start the next task, or continue below.','選択内容を保存しました。この画面を閉じても、同じブラウザで同じサイトを開けば次の課題から再開できます。このまま次の課題に進むこともできます。'],
    ['All choices are saved. Complete the final questionnaire to finish the study.','すべての選択内容を保存しました。最後のアンケートに回答して調査を終了してください。'],
    ['Thank you for taking part','ご協力ありがとうございました'],['All 12 delivery choices and your final questionnaire have been saved.','12回の配送選択と最後のアンケートを保存しました。'],
    ['Choice tasks complete','選択課題完了'],['Study complete','調査完了'],
    ['Saved in this browser. You can download your study data below.','このブラウザに保存しました。以下から調査データをダウンロードできます。'],
    ['Saved in this browser and sent to the study database.','このブラウザに保存し、調査用データベースにも送信しました。'],
    ['Delivery choice research prototype','配送選択研究のプロトタイプ'],
    ['Add at least one product to continue.','商品を1点以上カートに入れてください。'],['Choose a delivery service.','配送方法を選んでください。'],['Choose a 2-hour delivery window.','2時間の配送枠を選択してください。'],
    ['The initial choice has already been confirmed.','最初の選択はすでに確定しています。'],['Finish the delivery choice first.','配送方法の選択を完了してください。'],
    ['Your progress cannot be saved in this browser. Please enable website storage before continuing.','このブラウザでは進行状況を保存できません。サイトのデータ保存を有効にしてから続けてください。'],
    ['Please enable website storage before continuing.','サイトのデータ保存を有効にしてから続けてください。'],
    ['This study was updated in another tab. Continue in one tab only.','別のタブで進行状況が更新されました。1つのタブで操作を続けてください。'],['Reload this tab','このタブを再読み込み'],
    ['The map could not be loaded. You can continue using the simulated location in the list.','地図を読み込めませんでした。一覧の仮想配送先を選んで続けることができます。'],
    ['■ Depot','■ 配送拠点'],['Hypothetical location','仮想配送先'],['Selected','選択中'],['Depot','配送拠点'],['hypothetical','仮想地点'],
    ['Loading your saved progress…','保存された進行状況を読み込み中…'],
    ['The delivery window refers to arrival at the pickup point, not your collection time.','配送時間帯はコンビニへの到着時間を示し、ご自身が受け取りに行く時間ではありません。']
  ];
  pairs.push(
    ['How about delivery within 2 days instead?','それなら、2日以内のお届けはいかがですか？'],
    ['Within 2 days','2日以内にお届け'],
    ['Continue in the delivery window.','配送方法のウィンドウで選択してください。'],
    ['Show delivery window','配送方法のウィンドウを表示'],
    ['Choose your delivery location and receiving method.','お届け先と受取方法を選択してください。'],
    ['Delivery location','お届け先'],['Taito, Tokyo','東京都台東区'],
    ['Select a point on the map or use the list.','地図上の地点、または一覧から選択してください。'],
    ['Confirm selection','選択を確定する'],['Selections complete','配送方法の選択完了'],
    ['Please answer a few questions about your shopping preferences and experience.','買い物に関する意識と今回の体験についてお答えください。'],
    ['Overall, I am satisfied with my delivery choices.','自分が選んだ配送方法に、全体として満足している。'],
    ['Continue shopping','買い物を続ける'],['Continue to the questionnaire','アンケートに進む'],
    ['Your selection is saved. Continue when you are ready.','選択内容を保存しました。準備ができたら次へお進みください。'],
    ['Your selections are saved. Please complete the final questionnaire.','選択内容を保存しました。最後にアンケートにお答えください。'],
    ['Thank you','ありがとうございました'],['Your selections and questionnaire have been saved.','選択内容とアンケートを保存しました。'],
    ['Your selections are saved. You can download a copy below.','選択内容を保存しました。以下からダウンロードできます。'],
    ['Your selections have been saved online.','選択内容をオンラインで保存しました。'],
    ['The map could not be loaded. Please choose a location from the list.','地図を読み込めませんでした。一覧からお届け先を選択してください。'],
    ['Open in a separate window','別ウィンドウで開く'],
    ['Allow pop-ups to open a separate window, or choose below.','ポップアップを許可して別ウィンドウを開くか、以下から選択してください。'],
    ['The delivery offer is open in a separate window.','別ウィンドウに配送方法を表示しています。'],
    ['Reopen the delivery offer or choose below.','別ウィンドウを再度開くか、以下から選択してください。'],
    ['The date has changed. Please review the delivery dates and select Next again.','日付が変わりました。お届け予定日を確認し、もう一度「次へ」を選択してください。']
  );
  const dictionary=new Map(pairs);
  const snippets=[...pairs].filter(([en])=>en.length>=9).sort((a,b)=>b[0].length-a[0].length);
  const textState=new WeakMap();
  const attrState=new WeakMap();
  function japaneseDate(text){
    const months={Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12};
    const days={Mon:'月',Tue:'火',Wed:'水',Thu:'木',Fri:'金',Sat:'土',Sun:'日'};
    return text.replace(/(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/g,(_,day,n,month)=>`${months[month]}月${n}日（${days[day]}）`);
  }
  function translate(text){
    const original=text.trim();let result=dictionary.get(original);
    if(result===undefined){
      let match;
      if((match=original.match(/^Selection (\d+) of 12 saved$/)))result=`選択 ${match[1]} / 12 を保存しました`;
      else if((match=original.match(/^Selection (\d+) of 12$/)))result=`配送選択 ${match[1]} / 12`;
      else if((match=original.match(/^(\d+) \/ 12 selections saved$/)))result=`${match[1]} / 12 選択済み`;
      else if(original.startsWith('Order date: '))result=original.replace('Order date: ','ご注文日：');
      else if((match=original.match(/^Task (\d+) of 12 completed$/)))result=`課題 ${match[1]} / 12 が完了しました`;
      else if((match=original.match(/^Task (\d+) of 12$/)))result=`課題 ${match[1]} / 12`;
      else if((match=original.match(/^(\d+) \/ 12 tasks completed$/)))result=`${match[1]} / 12 課題完了`;
      else if(original.startsWith('For this task, imagine placing your order today ('))result=original.replace('For this task, imagine placing your order today (','この課題では、本日（').replace(').','）に注文するものとします。');
      else if(original.startsWith('Tomorrow'))result=original.replace('Tomorrow','翌日');
      else if(original.startsWith('Saved in this browser. '))result=original.replace('Saved in this browser. ','このブラウザに保存しました。').replace(/(\d+) of (\d+) records sent online\. You can retry or download a backup\./,'$2件中$1件をオンライン送信しました。再試行またはバックアップのダウンロードができます。');
      else if(original.startsWith('Study version '))result=original.replace('Study version ','調査バージョン ');
      else if(original.startsWith('Remove one '))result=original.replace('Remove one ','1点減らす：');
      else if(original.startsWith('Add one '))result=original.replace('Add one ','1点追加する：');
      else result=original;
      for(const [en,ja] of snippets)result=result.split(en).join(ja);
      result=japaneseDate(result);
    }
    const start=text.match(/^\s*/)[0],end=text.match(/\s*$/)[0];
    return start+result+end;
  }
  function ignored(node){return node.parentElement?.closest('script,style,[data-no-translate],#researchPanel') || !node.nodeValue.trim();}
  function translateNode(node){
    if(ignored(node))return;
    const saved=textState.get(node);
    const canonical=saved && (node.nodeValue===saved.en || node.nodeValue===saved.ja)?saved.en:node.nodeValue;
    const ja=translate(canonical);textState.set(node,{en:canonical,ja});
    const next=language==='ja'?ja:canonical;
    if(node.nodeValue!==next)node.nodeValue=next;
  }
  function translateAttributes(el){
    if(el.closest('[data-no-translate],#researchPanel,script,style'))return;
    const saved=attrState.get(el)||{};
    for(const name of ['placeholder','aria-label','title']){
      if(!el.hasAttribute(name))continue;
      const current=el.getAttribute(name),previous=saved[name];
      const en=previous&&(current===previous.en||current===previous.ja)?previous.en:current;
      const ja=translate(en);saved[name]={en,ja};
      const next=language==='ja'?ja:en;if(current!==next)el.setAttribute(name,next);
    }
    attrState.set(el,saved);
  }
  function localize(root){
    if(root.nodeType===Node.TEXT_NODE){translateNode(root);return;}
    if(root.nodeType!==Node.ELEMENT_NODE)return;
    translateAttributes(root);
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(walker.nextNode())translateNode(walker.currentNode);
    root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(translateAttributes);
  }
  const widget=document.createElement('label');widget.className='language-switcher';widget.dataset.noTranslate='true';
  widget.innerHTML='<span>Language / 言語</span><select id="languageSelect" aria-label="Language / 言語"><option value="en">English</option><option value="ja">日本語</option></select>';
  document.querySelector('.site-header').append(widget);
  const selector=document.getElementById('languageSelect');selector.value=language;
  const modalWidget=widget.cloneNode(true);modalWidget.classList.add('modal-language');
  const modalSelector=modalWidget.querySelector('select');modalSelector.id='popupLanguageSelect';
  document.querySelector('#followupDialog .window-bar').append(modalWidget);
  function setLanguage(value,notify=true){
    language=value;try{localStorage.setItem(LANGUAGE_KEY,value);}catch{}
    document.documentElement.lang=value;document.title='Daily Essentials';
    localize(document.body);selector.value=value;modalSelector.value=value;
    if(notify)window.dispatchEvent(new CustomEvent('study-language-changed',{detail:{language:value}}));
  }
  const observer=new MutationObserver(mutations=>{
    for(const mutation of mutations){
      if(mutation.type==='characterData')translateNode(mutation.target);
      else if(mutation.type==='attributes')translateAttributes(mutation.target);
      else mutation.addedNodes.forEach(node=>localize(node));
    }
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title']});
  selector.onchange=()=>setLanguage(selector.value);
  modalSelector.onchange=()=>setLanguage(modalSelector.value);
  window.StudyI18n={setLanguage,translate,localize,get language(){return language;}};
  setLanguage(language);
})();
