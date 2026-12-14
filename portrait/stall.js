(() => {
  const portal=document.createElement('div');
  portal.id='easyDialogs';
  document.querySelectorAll('#stage .overlay:not(#fadeOverlay)').forEach(el=>portal.append(el));
  document.body.append(portal);
  const rest=document.getElementById('restOverlay');
  const restCenter=document.createElement('div');
  restCenter.className='portrait-rest-center';
  restCenter.append(...Array.from(rest.children)); rest.append(restCenter);
  const home=document.getElementById('titleOverlay');
  const actions=home.querySelector('.title-side');
  const foot=document.createElement('div');
  foot.className='home-utility';
  foot.append(home.querySelector('#updateBtn'),home.querySelector('#feedbackBtn'));
  actions.append(foot);
  // Give the original draggable stations permanent readable labels, not replacement controls.
  const labels={rawBag:'生年糕',sauceBucket:'醬汁',pot:'年糕鍋',fryer:'炸鍋',basket:'生餃子',cupStack:'紙杯',lidStack:'杯蓋',eggPlate:'水煮蛋',noodlePot:'泡麵鍋',fridge:'飲料冰箱',oven:'起司烤箱'};
  for(const [id,name] of Object.entries(labels))document.getElementById(id).dataset.plabel=name;
  const hint=document.createElement('div');
  hint.id='zoneStatus';hint.setAttribute('aria-live','polite');
  document.querySelector('#content').append(hint);
  // A readable version of the original order: look without spending the customer's time.
  const dlg=document.createElement('div');
  dlg.id='porOrder';dlg.className='overlay';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');
  dlg.setAttribute('aria-labelledby','porOrderHeading');
  dlg.innerHTML='<div id="porOrderPanel"><h2 id="porOrderHeading">客人訂單</h2><div id="porOrderContent"></div><button class="big-btn" id="porOrderClose">回攤位</button></div>';
  portal.append(dlg);
  const close=dlg.querySelector('#porOrderClose');
  let oldFocus, oldDay;
  const dismiss=()=>{
    if(oldDay===G)G.paused=false;
    dlg.classList.remove('show');oldFocus?.focus({preventScroll:true});
  };
  close.addEventListener('click',dismiss);
  dlg.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dismiss();}});
  const list=document.getElementById('customers');
  const isPreview=(e)=>!e.target.closest('[data-order-cup]')&&e.target.closest('.bubble')&&G.phase==='playing'&&!G.paused&&!G.selectedDrink&&!G.selectedKimchi;
  list.addEventListener('pointerdown', e=>{if(isPreview(e))e.stopPropagation();});
  const open=(e)=>{
    if(!isPreview(e))return;
    const el=e.target.closest('.customer'), c=G.customers.find(a=>a.el===el&&a.arrived&&!a.leaving);
    if(!c)return;
    if(portraitSelectedBowl!==null){ e.preventDefault();servePortraitBowl(portraitSelectedBowl,c);return; }
    e.preventDefault();oldFocus=el.querySelector('.bubble');oldDay=G;G.paused=true;
    const w=dlg.querySelector('#porOrderContent');w.replaceChildren();
    const foodNames=['年糕','魚板','辣椒','餃子','起司','泡麵','水煮蛋'];
    c.order.cupsList.forEach((cup,i)=>{
      if(c.special==='judge'&&i!==c.served)return;
      const box=document.createElement('div');box.className='por-cup'+(c.doneCups?.[i]?' done':'');
      const head=document.createElement('b');head.textContent=(cup.label?cup.label+'・':'')+'第 '+(i+1)+' 杯'+(c.doneCups?.[i]?'（已送出）':'');
      const row=document.createElement('div');row.className='por-ingredients';
      foodNames.forEach((n,t)=>{
        if(!cup.target[t])return;
        const f=document.createElement('span');f.className='por-food';f.innerHTML=foodSVG(t);
        f.append(n+' × '+cup.target[t]);row.append(f);
      });
      box.append(head,row);w.append(box);
    });
    const extras=document.createElement('p');
    const kind=(c.special==='judge'?currentTarget(c)?.drink:c.order.drink);
    extras.textContent=[kind&&!c.drinkServed?DRINKS[kind].name:'',c.extraKimchi?'再一碟泡菜':c.order.kimchi&&!c.kimchiServed?'泡菜':''].filter(Boolean).join('、');
    if(extras.textContent)w.append(extras);
    dlg.classList.add('show');close.focus({preventScroll:true});
  };
  list.addEventListener('click',e=>{
    const tab=e.target.closest('[data-order-cup]');
    if(!tab){open(e);return;}
    if(tab.disabled||G.phase!=='playing'||G.paused)return;
    const c=G.customers.find(a=>a.el===tab.closest('.customer')&&a.arrived&&!a.leaving);
    const index=Number(tab.dataset.orderCup);
    if(!c||!c.order.cupsList[index]||c.doneCups?.[index])return;
    c.readCup=index;renderBubble(c);SFX.click();
    if(e.detail===0)c.el.querySelector('[data-order-cup="'+index+'"]')?.focus({preventScroll:true});
  });
  list.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')open(e);});
  // Standard audio resume through the initial play tap; keep the original music/sound controls.
  document.querySelector('#pauseFullscreen').hidden=true;
})();
