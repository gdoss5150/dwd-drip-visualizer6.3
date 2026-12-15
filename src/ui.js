'use strict';
(() => {
  // Build downloads from the original shell, never from live personal inputs or extension markup.
  const shell=/*STATIC_SHELL*/'';
  const script=document.currentScript.textContent;
  function portable() {
    return shell.replace('/*BANK*/',()=>document.getElementById('bank').textContent)
      .replace('/*SCRIPT*/',()=>script);
  }
  const $=id=>document.getElementById(id);
  const all=q=>Array.from(document.querySelectorAll(q));
  const bank=JSON.parse($('bank').textContent);
  const E=createStudio(bank);
  const labels={candid:'Candid',cinematic:'Cinematic',vogue:'Vogue',abstract:'Abstract'};
  const symbols={
    sliders:'M3 7h3m4 0h11M3 17h11m4 0h3 M6 5h4v4H6z M14 15h4v4h-4z',
    bookmark:'M6 3h12v18l-6-4-6 4z',
    book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
    edit:'M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z M14 6l4 4',
    person:'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M4 21v-1a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v1',
    frame:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5m5-3a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    check:'M5 12l5 5 9-10', close:'M6 6l12 12M18 6 6 18',
    reset:'M3 4v6h6 M4 9a8.5 8.5 0 1 1 .5 7',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    help:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0 M9 9a3 3 0 1 1 5 2.2q-2 1.1-2 2.8m0 3v.1',
    lock:'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3',
    file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h5',
    copy:'M9 9h12v12H9z M5 15H3V3h12v2',
    shuffle:'M3 5h3c6 0 6 14 12 14h3m-3-3 3 3-3 3M3 19h3c2 0 3-2 4-4m4-6q2-4 4-4h3m-3-3 3 3-3 3',
    sparkles:'M10 4q1 9 8 9-7 1-8 9-1-8-8-9 7 0 8-9 M19 2v6m-3-3h6'
  };
  const node=(tag,cls='',text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el};
  function button(text,action,cls='link') {
    const el=node('button',cls,text);el.onclick=action;return el;
  }
  function icon(k){return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[k]}"/></svg>`}
  const pretty=s=>s.replaceAll('_',' ').replace(/^./,c=>c.toUpperCase());
  const fresh=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,11);
  const initial=(anchor=1)=>({s:{...E.defaults},locked:null,anchor,roll:fresh(),recent:[],edits:{}});
  const profilesAPI=characterProfiles(E.identities);
  let profiles=[];
  const storeKey='dwd-drip-24';
  let state=initial(), saved=[], serial=1, format='prompt', current, persistOK=true;
  let pool='active', visible=21, timer, lastError='';
  try {
    const prior=JSON.parse(localStorage.getItem(storeKey)||'null');
    if (prior) {
      profiles=profilesAPI.restore(prior.profiles);
      const valid=record=>{
        if (!record?.s || !Array.isArray(record.recent) || !record.edits ||
            typeof record.edits!=='object' || Array.isArray(record.edits) ||
            Object.values(record.edits).some(v=>typeof v!=='string')) return false;
        try { E.compile(record.s,record); return true; } catch { return false; }
      };
      if (valid(prior.state)) state=prior.state;
      saved=Array.isArray(prior.saved)?prior.saved.slice(0,60).filter(t=>
        typeof t?.text==='string' && ['prompt','clean','set'].includes(t.format) && valid(t.state)):[];
      serial=Number.isSafeInteger(prior.serial)?Math.max(1,prior.serial):1;
      format=['prompt','clean','set'].includes(prior.format)?prior.format:'prompt';
    } else {
      const old=JSON.parse(localStorage.getItem('dwd22')||'null');
      if(old?.locked) Object.assign(state.s,state.locked=E.resolveCharacter(old.locked));
      if(old?.anchor && Number.isSafeInteger(old.anchor)) state.anchor=serial=old.anchor+1;
      if(Array.isArray(old?.history)) state.recent=old.history.slice(0,3);
    }
  } catch { /* malformed or unavailable storage is non-fatal */ }
  function persist(){
    try {localStorage.setItem(storeKey,JSON.stringify({state,saved,serial,format,profiles}));persistOK=true}
    catch {persistOK=false}
    $('savedCount').textContent=saved.length;
    $('storageNote').textContent=persistOK?'Stored in this browser only. Export important takes before clearing browser data.':
      'Storage is unavailable. Download a copy before you close this tab.';
  }
  function toast(message) {
    clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=message;
    timer=setTimeout(()=>$('toast').hidden=true,3000);
  }
  function modal(title,...content){
    $('dialogTitle').textContent=title;$('dialogContent').replaceChildren(...content);
    $('dialog').setAttribute('aria-labelledby','dialogTitle');
    $('dialog').showModal();
  }
  $('close').onclick=()=>$('dialog').close();
  function confirmAction(title,detail,action,ok='Continue'){
    modal(title,node('p','',detail),button(ok,()=>{$('dialog').close();action()},'primary'));
  }
  function download(name,text,mime='text/plain'){
    const url=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  async function copy(text) {
    if (!text) return;
    try {await navigator.clipboard.writeText(text);toast('Copied to clipboard');return}catch{}
    const field=node('textarea');field.value=text;field.readOnly=true;
    field.style.position='fixed';field.style.left='-9999px';document.body.append(field);field.select();
    try {if(document.execCommand('copy')) {field.remove();toast('Copied to clipboard');return}}catch{}
    field.remove();field.removeAttribute('style');modal('Select and copy',field);field.focus();field.select();
  }
  function mark(attr,value) {
    all('[data-'+attr+']').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset[attr]===value)));
  }
  function tab(name) {
    for(const id of ['studio','codex','saved']) $(id).hidden=id!==name;
    mark('tab',name);
    if(name==='saved') renderSaved();
    if(name==='codex') drawCodex();
    window.scrollTo(0,0);
  }
  function panel(name) {
    for(const id of ['direction','character','scene']) $(id).hidden=id!==name;
    mark('panel',name);
  }
  function options(id,rows,auto=false){
    const el=$(id);el.replaceChildren();
    if(auto) el.add(new Option('Auto',''));
    for(const row of rows){
      const [value,label]=Array.isArray(row)?row:[row,row];
      el.add(new Option(label,value));
    }
  }
  function showControls() {
    const s=state.s, m=bank.MODES[s.mode];
    mark('mode',s.mode);
    options('substyle',m.styles,true);options('camera',m.cameras,true);
    options('pool',Object.entries(E.poolNames),true);
    options('model',(s.pool?bank.VEH[s.pool]:Object.values(bank.VEH).flat()).slice().sort(),true);
    options('location',bank.LOC.map(l=>[String(l.id),l.name]).sort((a,b)=>a[1].localeCompare(b[1])),true);
    for (const k of Object.keys(E.defaults)) {
      const el=$(k);if(el&&el.value!==String(s[k])) el.value=String(s[k]);
    }
    const locked=!!state.locked;
    for (const k of Object.keys(E.identities)) $(k).disabled=locked;
    $('lock').checked=locked;$('lockMark').hidden=!locked;
    $('lockNote').textContent=locked?'Identity stays fixed. Unlock to make changes.':'Hold these four traits across new scenes.';
    $('model').disabled=$('pool').disabled=!s.vehicle;
    $('level').textContent=`${s.intensity}/7 · ${E.levels[s.intensity]}`;
    $('intensity').style.setProperty('--pos',(s.intensity-1)/6*100+'%');
    $('pinText').textContent=s.effect?'Pinned · '+bank.CODEX.find(t=>t.id===s.effect)?.name:'Choose a technique';
    $('unpin').hidden=!s.effect;
  }
  const setText=take=>E.photoSet(take).map((shot,i)=>`${i+1}. ${shot.title}\n${shot.text}`).join('\n\n');
  const outputFor=(take,kind,edits)=>edits?.[kind]??(kind==='set'?setText(take):take[kind]);
  const textNow=()=>current?outputFor(current,format,state.edits):'';
  function output() {
    mark('format',format);
    const paper=$('output'), text=textNow(), edited=!!state.edits?.[format];
    paper.replaceChildren();
    if (!current) paper.textContent=lastError;
    else if (edited||format==='clean') paper.textContent=text;
    else if(format==='prompt'){
      current.items.forEach(([title,body],i)=>{
        const row=node('section'),head=node('b','',title);
        head.dataset.n=String(i+1).padStart(2,'0');
        row.append(head,node('p','',body));paper.append(row);
      });
    } else {
      E.photoSet(current).forEach((shot,i)=>{
        const row=node('section'),head=node('b','',shot.title.toUpperCase());
        head.dataset.n='0'+(i+1);
        row.append(head,node('p','',shot.text),button('Copy this shot',()=>copy(shot.text)));paper.append(row);
      });
    }
    paper.scrollTop=0;
    const marked=saved.some(t=>t.text===text);
    $('save').setAttribute('aria-pressed',String(marked));
    $('save').title=marked?'View saved prompt':'Save prompt';
    $('save').setAttribute('aria-label',$('save').title);
    for (const id of ['edit','save','copy','download','generate']) $(id).disabled=!current;
    $('copy').lastChild.textContent=format==='set'?'Copy set':'Copy';
    $('length').textContent=current?`${text.length.toLocaleString()} chars · ${edited?'Edited':format==='set'?'3 shots':current.selected.length+' effects'}`:'Check settings';
    $('target').textContent=state.s.engine+' · '+state.s.ratio;
    $('notice').hidden=!!current;
    $('notice').textContent=lastError;
  }
  function render() {
    showControls();
    try {current=E.compile(state.s,state);lastError='';persist()}
    catch(e){lastError=e.message;current=null}
    output();
  }
  function protect(action) {
    if (Object.entries(state.edits).some(([kind,text])=>!saved.some(t=>t.state.edits[kind]===text))) {
      showControls();
      confirmAction('Replace edited text?','Your edits are local to this take. Save it first to keep a copy.',action,'Replace');
    } else action();
  }
  function change(fn) {
    protect(()=>{fn(state.s);state.edits={};render()});
  }
  function setOption(id,value) {
    if(state.s[id]===value) return;
    change(s=>{
      s[id]=value;
      if (id==='mode') {
        s.substyle=s.camera='';
        if (s.effect&&!bank.CODEX.find(t=>t.id===s.effect).modes.includes(E.modes[value])) {
          s.effect='';toast('Previous effect cleared for this mode');
        }
      }
      if(id==='vehicle'&&!value){s.pool=s.model='';if(/Automotive/.test(s.substyle))s.substyle=''}
      if(id==='pool') s.model='';
      if(id==='model'&&value) s.pool=Object.keys(bank.VEH).find(p=>bank.VEH[p].includes(value));
      if(id==='substyle'&&value==='Smartphone Candid')s.camera='iPhone 17 Pro Max';
      if(id==='substyle'&&value==='Leica Street')s.camera='Leica M11 Summilux';
      if(id==='camera'&&!E.cameras(s).length) s.substyle='';
      if(id==='substyle'&&/Automotive/.test(value))s.vehicle=true;
    });
  }
  function generate(){
    if(!current) return;
    protect(()=>{
      state.recent=[current.l.id,...state.recent.filter(id=>id!==current.l.id)].slice(0,3);
      state.roll=fresh();state.anchor=++serial;state.edits={};render();
      toast(state.s.seed?'Same seed · new anchor '+serial:'Take '+serial+' · '+current.l.name);
      if (matchMedia('(max-width:820px)').matches) $('preview').scrollIntoView({block:'start'});
    });
  }
  function edit(){
    const editing=node('textarea');editing.value=textNow();editing.setAttribute('aria-label','Prompt text to edit');
    editing.maxLength=30000;
    const ok=button('Apply edits',()=>{
      if(!editing.value.trim()){editing.focus();return}
      state.edits[format]=editing.value.trim();$('dialog').close();persist();output();
    },'primary');
    modal('Edit prompt',node('p','note','Changes apply to this format. Other formats keep their generated text.'),editing,ok);
    editing.focus();
  }
  function listProfiles(selected=0) {
    const select=$('profiles');
    options('profiles',profiles.length?profiles.map((item,i)=>[String(i),item.name]):[['','None saved yet']]);
    select.selectedIndex=selected;
    select.disabled=$('useProfile').disabled=$('removeProfile').disabled=!profiles.length;
  }
  function saveProfile() {
    if (!current) {toast('Resolve scene settings first.');return}
    const field=node('input'), error=node('p','note');
    field.maxLength=40;field.placeholder='Character name';field.autocomplete='off';
    field.setAttribute('aria-label','Character name');error.setAttribute('role','alert');
    const save=button('Save character',()=>{
      try {profiles=profilesAPI.add(profiles,field.value,current.person)}
      catch(e){error.textContent=e.message;field.focus();return}
      listProfiles(profiles.length-1);persist();$('dialog').close();
      toast(persistOK?'Character saved':'Saved for this session only');
    },'primary');
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save.click()};
    modal('Save character',node('p','note','Save the current four traits. Reference text and the scene stay out of this profile.'),field,error,save);
    field.focus();
  }
  function useProfile() {
    const profile=profiles[$('profiles').selectedIndex];
    if(!profile)return;
    change(s=>{
      state.locked={...profile.traits};
      Object.assign(s,state.locked,{ref:''});
      toast('Character loaded and locked');
    });
  }
  function removeProfile() {
    const i=$('profiles').selectedIndex;
    if(!profiles[i])return;
    confirmAction('Remove character?',profiles[i].name+' will be removed. The current scene and bookmarks stay unchanged.',()=>{
      profiles.splice(i,1);listProfiles();persist();
      toast(persistOK?'Profile removed':'Storage unavailable. Removal applies to this session only.');
    },'Remove');
  }
  function saveTake(){
    if(saved.some(t=>t.text===textNow())) {tab('saved');return}
    if(saved.length>=60) {toast('60 takes saved. Remove one before saving another.');return}
    const entry={id:fresh(),state:JSON.parse(JSON.stringify(state)),format,text:textNow(),
      title:current.l.name,style:current.style,when:new Date().toLocaleDateString()};
    saved.unshift(entry);persist();output();toast(persistOK?'Saved to this browser':'Saved for this session only. Download to keep it.');
  }
  function renderSaved(){
    const shelf=$('shelf');shelf.replaceChildren();$('empty').hidden=saved.length>0;
    for(const entry of saved) {
      const tile=node('article','tile'), bar=node('div','line');
      tile.append(node('small','',entry.style+' · '+entry.when),node('h3','',entry.title),
        node('p','',entry.text.slice(0,150)+(entry.text.length>150?'…':'')));
      bar.append(button('Open',()=>protect(()=>{
        state=JSON.parse(JSON.stringify(entry.state));format=entry.format;
        render();tab('studio');panel('direction');
      })),button('Copy',()=>copy(entry.text)),
        button('Export',()=>download('drip-'+entry.id+'.txt',entry.text)),
        button('Remove',()=>confirmAction('Remove saved take?',entry.title,()=>{
          saved=saved.filter(e=>e.id!==entry.id);persist();renderSaved();output();
        },'Remove')));
      tile.append(bar);shelf.append(tile);
    }
  }
  function chooseBank(next){
    pool=next;mark('bank',pool);
    const data=pool==='active'?bank.CODEX:bank.companion;
    const families=[...new Set(data.map(t=>t.family))].sort().map(k=>[k,pretty(k)]);
    options('family',[['','All families'],...families]);
    $('filterLabel').hidden=pool!=='active';
    $('bankNote').textContent=pool==='active'?'Pin one technique to a take. The studio checks your scene, treatment, camera and intensity.':
      'Reference only. These curated ideas can overlap the active catalog. Copy a description to experiment manually.';
    drawCodex();
  }
  function reason(t) {
    const s=state.s;
    if(!t.modes.includes(E.modes[s.mode])) return Object.keys(E.modes).filter(k=>t.modes.includes(E.modes[k])).map(k=>labels[k]).join(' / ')+' only';
    if(s.intensity<t.min)return 'Needs intensity '+t.min+'+';
    if(!E.scenes(s).some(l=>E.cameras(s).some(c=>E.eligible(t,s,l,c))))return 'Incompatible settings';
    return '';
  }
  function drawCodex(keep=false) {
    if(!keep) visible=21;
    const data=pool==='active'?bank.CODEX:bank.companion;
    const q=$('query').value.toLowerCase().trim(), rows=$('techniques');
    const matches=data.filter(t=>(!$('family').value||t.family===$('family').value)
      && [t.name,t.family,t.visual,t.category||'',t.id].join(' ').toLowerCase().includes(q)
      && (pool!=='active'||!$('compatible').checked||!reason(t)));
    $('matches').textContent=matches.length+' of '+data.length+(pool==='active'?' techniques':' references');
    rows.replaceChildren();
    for(const t of matches.slice(0,visible)) {
      const tile=node('article','tile'),bar=node('div','line');
      tile.append(node('small','',pretty(t.family)+' · Level '+t.min+'+'),node('h3','',t.name),node('p','',t.visual));
      if(pool==='active') {
        const why=reason(t);
        if(!why) bar.append(button('Pin to prompt',()=>{tab('studio');setOption('effect',t.id);if(current?.selected.some(x=>x.id===t.id))toast('Pinned · '+t.name)}));
        else bar.append(node('small','',why));
      } else if (t.constraints.length) {
        tile.append(node('small','',t.constraints.map(pretty).join(' · ')));
      }
      bar.append(button('Copy',()=>copy(t.name+' — '+t.visual)));
      tile.append(bar);rows.append(tile);
    }
    if(!matches.length) rows.append(node('p','note','No matches. Try a broader search or clear your filters.'));
    $('more').hidden=visible>=matches.length;
  }
  function guide(){
    const paras=[
      ['Direct a shot.','Choose a mode, then adjust Direction, Character or Scene. Controls update the prompt live. Generate rolls a new take. Copy sends the selected format to your clipboard.'],
      ['Keep continuity.','Lock the character to fix sex, hair, build and skin tone. Pick a specific car under Scene. Enter a seed for repeatable choices with the same settings. Clear the seed for new variations.'],
      ['Build a set.','The 3-shot set keeps the subject, outfit, vehicle and scene. Copy each frame separately into your image tool. A shared prompt cannot guarantee identical faces.'],
      ['Use the codex.','Search the active techniques or browse the curated companion. Manual pins must fit your current settings. Effects are descriptions, not verified image results.'],
      ['Stay offline.','The app makes text. No rendering, API key or account is needed in the downloaded file. Settings and bookmarks stay in this browser when storage is available.'],
      ['DWD Drip Visualizer v24.1.0','Dough Pour Down Productions · MIT license. Original illustrations identify modes. They do not depict the generated prompt.']
    ];
    const content=paras.map(([label,info])=>{const p=node('p');p.append(node('b','',label+' '),info);return p});
    modal('Studio guide',...content);
  }
  function init(){
    for(const [id,label] of Object.entries(labels)) {
      const b=button('',()=>setOption('mode',id),'mode');b.dataset.mode=id;
      b.innerHTML=modeArt(id)+'<i data-icon="check"></i>';b.append(node('span','',label));$('modes').append(b);
    }
    all('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);el.setAttribute('aria-hidden','true')});
    all('[data-bank]').forEach(el=>el.onclick=()=>chooseBank(el.dataset.bank));
    all('[data-tab]').forEach(el=>el.onclick=()=>tab(el.dataset.tab));
    all('[data-panel]').forEach(el=>el.onclick=()=>panel(el.dataset.panel));
    all('[data-format]').forEach(el=>el.onclick=()=>{format=el.dataset.format;persist();output()});
    all('[data-back]').forEach(el=>el.onclick=()=>tab('studio'));
    for(const [k,v] of Object.entries(E.identities)) options(k,v);
    options('vehicle',[['true','With car'],['false','Without car']]);
    options('treatment',E.choices.treatment);options('engine',E.targets);options('ratio',E.ratios);
    options('time',bank.TIMES.map(x=>[x,pretty(x)]),true);
    options('height',E.heights.map(x=>[x,pretty(x)]),true);
    options('crop',E.crops.map(x=>[x,pretty(x)]),true);
    for(const key of Object.keys(E.defaults)) {
      const el=$(key);if(!el) continue;
      const update=()=>setOption(key,key==='vehicle'?el.value==='true':key==='intensity'?Number(el.value):el.value);
      if(['intensity','seed','ref'].includes(key))el.oninput=update;
      else el.onchange=update;
    }
    listProfiles();
    $('addProfile').onclick=saveProfile;
    $('useProfile').onclick=useProfile;
    $('removeProfile').onclick=removeProfile;
    $('lock').onchange=()=>{const lock=$('lock').checked;change(s=>{
      state.locked=lock?(current?.person||E.resolveCharacter(s)):null;
      if(state.locked) Object.assign(s,state.locked);
    })};
    $('query').oninput=$('family').onchange=$('compatible').onchange=()=>drawCodex();
    $('more').onclick=()=>{visible+=21;drawCodex(true)};
    $('pick').onclick=()=>{$('query').value='';$('compatible').checked=true;chooseBank('active');tab('codex')};
    $('unpin').onclick=()=>setOption('effect','');
    $('offline').onclick=()=>download('DWD-Drip-Visualizer-v24.html',portable(),'text/html');
    $('help').onclick=guide;
    $('reset').onclick=()=>confirmAction('Reset studio?','Restore defaults and release all locks. Saved prompts and profiles stay in this browser.',()=>{
      state=initial(++serial);format='prompt';panel('direction');render();toast('Studio reset');
    },'Reset');
    $('generate').onclick=generate;$('save').onclick=saveTake;$('edit').onclick=edit;
    $('copy').onclick=()=>copy(textNow());
    $('download').onclick=()=>download('DWD-'+state.s.mode+'-'+state.anchor+'-'+format+'.txt',textNow());
    chooseBank('active');render();persist();
    if(typeof ResizeObserver!=='undefined') new ResizeObserver(([x])=>{
      $('preview').style.setProperty('--previewH',Math.max(x.contentRect.height,625)+'px');
    }).observe(document.querySelector('.controls'));
  }
  init();
})();
