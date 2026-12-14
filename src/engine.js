'use strict';

// No DOM, storage, network or implicit state. The caller owns history and lock.
function createStudio(bank) {
  const { MODES, HAIR, BODY, SKIN, TIMES, LOC, GAR, VEH, TIER, PAINT, WRAPS, WHEELS,
    SHOES, JEWEL, HATS, POSES, CODEX } = bank;
  const modes = {candid:'c', cinematic:'m', vogue:'v', abstract:'a'};
  const levels = ['', 'Pure reality', 'Enhanced reality', 'Editorial', 'Cinematic',
    'Experimental', 'Surreal', 'Visual candy overdrive'];
  const targets = ['Nano Banana', 'GPT Image', 'Generic', 'Midjourney'];
  const ratios = ['9:16', '1:1', '4:5', '3:2', '16:9', '2:3', '2.39:1'];
  const heights = ['eye-level', 'high-angle', 'low-angle'];
  const crops = ['full body', '3/4', 'waist-up'];
  const identities = {sex:['Male','Female'], hair:HAIR, body:BODY, skin:SKIN};
  const defaults = Object.freeze({
    mode:'cinematic', substyle:'', camera:'', treatment:'Color', vehicle:true,
    engine:'Nano Banana', intensity:4, location:'', time:'', height:'', crop:'',
    ratio:'9:16', pool:'', model:'', effect:'', seed:'', ref:'',
    sex:'Male', hair:'Completely shaved head', body:'Broad', skin:'Medium Beige'
  });
  const intent = {
    candid:'authentic, unstaged lifestyle photography',
    cinematic:'a motion-picture still with music-video art direction',
    vogue:'high-fashion editorial portrait with deliberate styling',
    abstract:'experimental photography around one recognizable subject'
  };
  const poolNames = {slab_candy:'Candy slabs', muscle_classic:'Classic muscle',
    luxury:'Luxury', everyday:'Everyday & trucks'};
  const heroes = new Set(['surreal','architecture','science','optical_fx','abstract_pattern','hybrid','signal']);
  const finishes = ['film', 'mono', 'analog'];
  const affinity = {
    Hyperglass:/glass|refract|crystal|caustic|prism/i,
    'Liquid Chrome':/liquid|mercury|chrome|ferrofluid|mirror/i,
    'Impossible Architecture':/stair|corridor|architecture|city|building|cathedral|hallway|monolith|cantilever/i,
    'Infinite Recursion':/droste|recurs|infinite|feedback|tessell/i,
    'Surreal Physics':/gravity|rain|time|shadow|float|wave|scale|entropy|buoyancy/i,
    'Optical Illusions':/diopter|ghost|ames|mirror|prism|anamorph|sch[üu]fftan|obscura|fata morgana/i,
    Psychedelic:/fractal|mandel|julia|cymatic|kaleido|voronoi|interference|reaction|op-art/i,
    'Glitch Art':/datamosh|pixel|scan|signal|crt|vhs|feedback|macroblock|glitch|chroma/i,
    'Experimental Photography':/slit.scan|camera obscura|schlieren|photogram|solariz|prism|birefring|projection/i,
    Cosmic:/einstein|gravit|moon|tesseract|dimension|cloud|orbital|fractal/i,
    Absurdism:/scale|giant|furniture|door|bedroom|balance|ames|diner|shadow/i,
    'Visual Candy':/light|liquid|mirror|prism|cymatic|spectral|ferrofluid|glass/i
  };
  const byID = new Map(CODEX.map(t=>[t.id,t]));
  const colorOnly = /rainbow|spectral|iridescen|magenta|cyan|purple|blue-green|red-cyan|colo[u]?r|phosphor green|prussian.blue|two.tone|gold leaf|pink|holograph|\bchromatic\b|dichroic|neon smoke|aurora|glowing pollen|cyanotype|sepia|warm red|rgb|lissajous oscilloscope|anaglyph|redscale|purplish|turquoise|green flash|prismatic dispersion|red branching/i;
  const forbidden = /anamorphic mumps|spaghettification|anamorphosis|wide.angle close.up|\b(faces?|facial)\b.*(melt|stretch|distort)|extra limbs|six fingers|day-night paradox/i;

  function random(seed) {
    if (!seed) return Math.random;
    let h=2166136261;
    for (let c of seed) h=Math.imul(h ^ c.charCodeAt(0),16777619);
    return () => {
      h=(h+0x6D2B79F5)|0;
      let x=Math.imul(h ^ h>>>15, h|1);
      x ^= x + Math.imul(x ^ x>>>7, x|61);
      return ((x ^ x>>>14)>>>0)/4294967296;
    };
  }
  function pick(rows, r) {
    if (!rows.length) throw Error('No compatible choice. Set the last changed option to Auto.');
    return rows[Math.floor(r()*rows.length)];
  }
  function check(ok, message) { if (!ok) throw Error(message); }
  const choices = {
    ...identities, mode:Object.keys(modes), treatment:['Color','Black & White'],
    ratio:ratios, height:['',...heights], crop:['',...crops], engine:targets,
    pool:['',...Object.keys(VEH)], time:['',...TIMES], vehicle:[true,false]
  };
  function normalize(input) {
    const s={...defaults};
    for (const key of Object.keys(s)) if (input[key] !== undefined) s[key]=input[key];
    for (const [k,list] of Object.entries(choices)) check(list.includes(s[k]),`Check the ${k} setting.`);
    s.intensity=Number(s.intensity);
    check(Number.isInteger(s.intensity) && s.intensity>=1 && s.intensity<=7,'Intensity must be 1–7.');
    check(!s.substyle || MODES[s.mode].styles.includes(s.substyle),'Choose a substyle for this mode.');
    check(!s.camera || MODES[s.mode].cameras.includes(s.camera),'Choose a camera for this mode.');
    check(!s.effect || byID.has(s.effect),'Choose an effect from the active catalog.');
    check(s.vehicle || (!s.pool && !s.model),'Enable a car or clear the car selection.');
    if (s.model) {
      const pool=Object.keys(VEH).find(p=>VEH[p].includes(s.model));
      check(pool && (!s.pool || pool===s.pool),'Choose a model from this vehicle pool.');
      s.pool=pool;
    }
    // Keep user text inside its own slot, even if pasted from another prompt.
    s.ref=String(s.ref).replace(/[|\r\n]+/g,' ').replace(/--(?:ar|aspect|style)\b\s*\S*/gi,'')
      .replace(/\s+/g,' ').trim().slice(0,600);
    s.seed=String(s.seed).trim().slice(0,96);
    s.location=String(s.location);
    return s;
  }
  function resolveCharacter(s, r=random(s.seed)) {
    const person={};
    for (const [key,values] of Object.entries(identities)) {
      const value=s[key] ?? defaults[key];
      check(values.includes(value),`Choose a valid ${key}.`);
      person[key]=value==='Random' ? pick(values.slice(0,-1),r) : value;
    }
    return person;
  }
  function cameras(s, style=s.substyle) {
    return MODES[s.mode].cameras.filter(c => (!s.camera || c===s.camera)
      && (style!=='Smartphone Candid' || /iPhone/.test(c))
      && (style!=='Leica Street' || /Leica/.test(c)));
  }
  function scenes(s) {
    return LOC.filter(l=>(!s.vehicle || (l.access && (!s.pool || TIER[l.tier].includes(s.pool))))
      && (s.location==='' || String(l.id)===s.location));
  }
  function eligible(t,s,scene,cam) {
    if (t.min>s.intensity || !t.modes.includes(modes[s.mode])) return false;
    const text=t.name+' '+t.visual, time=s.time||scene.time, dark=['night','blue hour','dusk','dawn'].includes(time);
    if (forbidden.test(text)) return false;
    if (/iPhone/.test(cam) && (finishes.includes(t.family)||t.family==='signal'||/grain/i.test(text))) return false;
    if (s.treatment==='Black & White') {
      if (['film','material','nature'].includes(t.family)||colorOnly.test(text)) return false;
    } else if (t.family==='mono') return false;
    if (!s.vehicle && /parked car|vehicle|headlight|car hood|car window/i.test(text)) return false;
    if (scene.env==='out' && /interior wall|indoor|furnished room|bedroom|ballroom|diner|poolrooms|cathedral|hallway|corridor|library|interior|studio floor|projected scenery|ceiling/i.test(text)) return false;
    if (scene.env==='in' && (t.family==='nature'||/skyline|desert|highway|horizon|forest|street level|cloud layer|sky curls|street curves|city hangs|sun dogs|moonbow/i.test(text))) return false;
    if (/moonbow|aurora|airglow|zodiacal|earthshine|noctilucent/i.test(text) && !dark) return false;
    if (/green flash/i.test(text) && time!=='sunset') return false;
    if (/sun dogs|belt of venus|sunstar|daylight/i.test(text)&&time==='night') return false;
    if (/breath vapor|ice.crystal|frost fractal/i.test(text) && !['cool','cold'].includes(scene.temp)) return false;
    if (/backlit rain|rain tower|rain curtain|rain on lens|suspended rain|inverted rainfall|rainfall|moonbow/i.test(text)
      && (scene.weather!=='rain'||scene.env==='in')) return false;
    if (/heat haze/i.test(text)&&!['warm','hot'].includes(scene.temp)) return false;
    if (/bioluminescent tide/i.test(text)&&!/beach|dock|yacht|lighthouse/i.test(scene.name)) return false;
    return true;
  }
  function budget(mode,i) {
    return mode==='abstract' ? (i<=2?2:i<=4?4:i<=6?5:6) : (i<=2?2:i<=4?3:i<=6?4:5);
  }
  function effects(s,scene,cam,style,r) {
    const valid=CODEX.filter(t=>eligible(t,s,scene,cam));
    const manual=byID.get(s.effect);
    const selected=[];
    const abstract=s.mode==='abstract';
    const compatible=(a,b)=>{
      if (a===b || (finishes.includes(a)&&finishes.includes(b))) return false;
      if (heroes.has(a)&&heroes.has(b)) return false;
      if (heroes.has(b)) [a,b]=[b,a];
      if (a==='optical_fx' && b==='optics') return false;
      if (a==='signal' && finishes.includes(b)) return false;
      return !(abstract && heroes.has(a) && ['motion','practical','analog'].includes(b));
    };
    const fits=t=>selected.every(other=>compatible(t.family,other.family));
    if (manual) {
      check(valid.includes(manual),'This technique conflicts with the scene, intensity, camera or treatment.');
      selected.push(manual);
    }
    if (abstract && s.intensity>=4 && !heroes.has(manual?.family)) {
      const pool=valid.filter(t=>heroes.has(t.family)&&fits(t));
      const exact=pool.filter(t=>t.name.toLowerCase()===style.toLowerCase());
      const related=pool.filter(t=>affinity[style]?.test(t.name));
      const matched=exact.length ? exact : related.length ? related : pool.filter(t=>affinity[style]?.test(t.visual));
      if (pool.length) selected.unshift(pick(matched.length?matched:pool,r));
    }
    const families=['composition','optics','light'];
    if (abstract) families.push('material','atmosphere','motion','film','mono','analog','practical','mood');
    else if (s.mode==='cinematic') families.push('film','mono','practical','motion');
    else if (s.mode==='vogue') families.push('material','optical_fx');
    while (families.length && selected.length<budget(s.mode,s.intensity)) {
      const [family]=families.splice(abstract?Math.floor(r()*families.length):0,1);
      const group=valid.filter(t=>t.family===family && fits(t));
      if (group.length) selected.push(pick(group,r));
    }
    return selected;
  }

  function wardrobeOK(g,l,sex) {
    const hot=['warm','hot'].includes(l.temp);
    if (g.sex!=='both'&&g.sex!==sex.toLowerCase()) return false;
    if (hot && (g.warmth==='warm'||/fleece|thermal|wool/i.test(g.name))) return false;
    if (l.temp==='cold' && /shorts|tank|miniskirt/.test(g.name)) return false;
    if (l.tier==='redcarpet') return g.family==='formal';
    if (l.tier==='nightclub' && (['camo','work','athletic','sport'].includes(g.family)||/workwear|leather shorts/i.test(g.name))) return false;
    if (l.tier==='studio' && /leather jacket/i.test(g.name)) return false;
    return g.family!=='formal';
  }
  function wardrobe(l, person, r) {
    const good=GAR.filter(g=>wardrobeOK(g,l,person.sex));
    const sets=good.filter(g=>g.type==='outfit');
    const tops=good.filter(g=>!['outfit','outer','bottom'].includes(g.type));
    const types=[...new Set(tops.map(g=>g.type))];
    const outfit=sets.length && r()<0.18 ? pick(sets,r) : null;
    const type=outfit?null:pick(types,r);
    const top=outfit?null:pick(tops.filter(g=>g.type===type),r);
    const bottom=outfit?null:pick(good.filter(g=>g.type==='bottom'),r);
    const coats=good.filter(g=>g.type==='outer' && !(type==='hoodie' && /hoodie|fleece/i.test(g.name)));
    const outer=coats.length && (['cold','cool'].includes(l.temp)||l.weather==='rain')?pick(coats,r):null;
    const undershirt=['jersey','button-up'].includes(type) && r()<0.3;
    const formal=l.tier==='redcarpet';
    const shoes=pick(SHOES.filter(x=>{
      if (person.sex==='Male' && /heels|pumps/i.test(x)) return false;
      if (['nightclub','studio'].includes(l.tier) && /RedWing|Ariat|Carhartt/.test(x)) return false;
      return /loafers|dress shoes|heels|pumps/i.test(x)===formal;
    }),r);
    const hat=pick(HATS.filter(x=>{
      if (formal) return x==='none';
      if (['warm','hot'].includes(l.temp) && /knit|beanie|watch hat/i.test(x)) return false;
      return l.tier!=='nightclub'||!/MossyOak|Realtree|Carhartt|Dickies|camo/i.test(x);
    }),r);
    return {outfit,top,bottom,outer,undershirt,shoes,hat,jewelry:pick(JEWEL,r)};
  }
  function vehicle(s,l,r) {
    if (!s.vehicle) return null;
    const pool=s.pool || pick(TIER[l.tier],r);
    const name=s.model || pick(VEH[pool],r);
    const truck=/Blazer|Jimmy|Bronco|pick.up|F-150|Silverado|Sierra|Ram 1500|C10|F-100|Yukon|RAV4|CR-V|Caballero|Syclone/i.test(name);
    const slab=pool==='slab_candy';
    const color=slab ? pick(['Candy Apple Red','Midnight Purple','Electric Blue','Kandy Solar Gold'],r) : pick(PAINT,r);
    let finish=slab?'gloss candy paint':pick(WRAPS.filter(w=>['matte','satin','gloss','metallic','pearlescent'].includes(w)),r);
    if (!slab && /matte|metallic|satin|flake|liquid metal|two-tone/i.test(color)) finish='paint';
    const wheel=slab?'chrome swangas':pick(WHEELS[truck?'truck':pool==='luxury'?'luxury':pool==='muscle_classic'?'classic':'street'],r);
    const paint=s.treatment==='Black & White' ? (slab?'reflective candy lacquer':'tonally separated body panels') : color+' '+finish;
    return {pool,name,wheel,paint,description:`${name}, ${paint}, ${wheel}, credible fitment and tire contact, parked`};
  }
  function poseFor(l,car,w,crop,r) {
    const poses=POSES.general.filter(x=>!(/collar/i.test(x) && w.top?.type!=='button-up')
      && !(/pocket/i.test(x)&&w.outfit) && !(/wall/i.test(x) && l.tier==='outdoor')
      && !(crop==='waist-up' && /foot|step|walking|leg/i.test(x)));
    if (car) poses.push(...POSES.car.filter(x=>!(crop==='waist-up'&&/wheel|foot|crouch/i.test(x))
      && !(/trunk/i.test(x)&&/pickup|truck|F-150|C10|Ram|Sierra|Silverado/i.test(car.name))));
    if (/necklace|chain|pendant/.test(w.jewelry)) poses.push(POSES.jewel[0]);
    if (/watch/.test(w.jewelry)) poses.push(POSES.jewel[1]);
    if (/\bring\b/.test(w.jewelry)) poses.push(POSES.jewel[2]);
    for (const [key,special] of Object.entries(POSES.special)) if (l.name.includes(key)) poses.push(...special);
    return pick(poses,r);
  }
  function lighting(l,time,style) {
    if (style==='Direct Flash') return 'direct camera flash with natural falloff';
    if (l.env==='in') {
      if (/gallery|airport|court|subway|laundromat|garage/i.test(l.name)) return 'overhead fixtures and coherent reflected light';
      return ['night','dusk','blue hour'].includes(time) ? 'practical lamps and naturally falling shadows' : 'diffuse light supported by practical fixtures';
    }
    if (time==='night') return 'location lights and believable night exposure';
    if (['dusk','blue hour'].includes(time)) return 'twilight ambience with practical highlights';
    if (l.weather==='rain') return 'diffuse light on wet surfaces';
    return ['golden hour','sunset','dawn'].includes(time)?'low natural light and long shadows':'directional daylight';
  }
  function render(x) {
    const {s, l, car, w, person:p, time, cam, style, height, crop, pose, selected, anchor}=x;
    const mode=MODES[s.mode], abstract=s.mode==='abstract', phone=/iPhone/.test(cam);
    const lens=phone?'native main lens':/Leica M11/.test(cam)?'35mm street lens':/Leica SL/.test(cam)?'50mm prime':
      /Hasselblad|Phase One/.test(cam)?'medium-format portrait lens':'cinema prime';
    const camera=[cam,lens,lighting(l,time,style),phone?'natural computational detail, no added film grain':'smooth highlight rolloff'].join(', ');
    const look=s.treatment==='Black & White'?'black and white, neutral grayscale with strong tonal separation':
      ({candid:'natural color, restrained processing',cinematic:'cinematic color separation and controlled contrast',
        vogue:'editorial color, true fabric detail',abstract:'a unified palette serving the central visual idea'})[s.mode];
    const subject=`Adult ${p.sex.toLowerCase()}, ${p.hair.toLowerCase()}, ${p.body.toLowerCase()} build, ${p.skin} skin tone, ${w.hat==='none'?'head uncovered':w.hat}, natural skin texture${s.ref?'. '+s.ref:''}`;
    const top=w.outfit?w.outfit.name+' (complete outfit)':w.top.name+(w.undershirt?', plain undershirt':'');
    const detail=car?l.detail:l.detail.replace(/vehicle-accessible /g,'').replace('designated vehicle staging area','open staging area');
    const photo=selected.map(t=>t.name+' — '+t.visual).join('; ');
    const framing=height+', '+crop;
    const coherent='Preserve facial identity, natural anatomy, contact shadows and consistent reflections'+
      (abstract && selected.some(t=>heroes.has(t.family))?'. Only the central effect may bend physical rules':'');
    const end='Believable fabric construction, natural posture, one full-bleed '+s.ratio+' image';
    const flags=s.engine==='Midjourney'?' --ar '+s.ratio+' --style raw':'';
    const items=[
      ['HEADER',`[${mode.prefix}${anchor}] ${mode.label}, ${style}, ${intent[s.mode]}`],
      ['ENVIRONMENT',`${l.name}, ${detail}. ${time}, ${l.season}, ${l.weather}, ${l.temp}, ${l.env==='in'?'indoor':'outdoor'}, tier ${l.tier}`],
      ['VEHICLE POOL: '+(car?.pool||'NONE'),car?.description||'Vehicle-free scene'],
      ['SUBJECT',subject],['TORSO',top],['BOTTOM',w.bottom?.name||'Integrated into complete outfit'],
      ['OUTER',w.outer?.name||'EMPTY'],['SHOES',w.shoes],['JEWELRY',w.jewelry],['POSE',pose],
      ['CAMERA',camera],['TREATMENT',look],['PHOTO META',[photo,framing,s.ratio].filter(Boolean).join('; ')],
      ['CONSISTENCY',coherent],['REALISM',end+flags]
    ];
    const slots=items.map(([label,body],i)=>`[${i+1} ${label}] ${body}`);
    const tight=crop==='head and shoulders';
    const clothes=(tight?[top,w.outer?.name]:[top,w.bottom?.name,w.outer?.name,w.shoes,w.jewelry==='none'?null:w.jewelry]).filter(Boolean).join(', ');
    const carLine=car&&tight?'The '+car.name+' with '+car.paint+' sits softly out of focus in the background':car?.description;
    const sentences=[`${style}, ${intent[s.mode]}`,subject,'Wearing '+clothes,
      `${pose} at ${l.name}, ${detail}, ${time} in ${l.season}, ${l.temp} and ${l.weather}`,
      carLine||'Keep the scene vehicle-free',camera,look,photo,framing,coherent,end];
    const clean=sentences.filter(Boolean).map(t=>(t.startsWith('iPhone')?'i':t[0].toUpperCase())+t.slice(1).replace(/[. ]+$/,'')).join('. ')+'.'+flags;
    return {items,slots,prompt:slots.join(' | '),clean};
  }

  function compile(input={}, state={}) {
    const s=normalize(input), r=random(s.seed||state.roll);
    const person=resolveCharacter(state.locked||s,r);
    const styleOptions=MODES[s.mode].styles.filter(v=>(!s.substyle||s.substyle===v)&&cameras(s,v).length
      && (s.vehicle || !/automotive/i.test(v)));
    check(styleOptions.length,'This substyle needs a different camera or a vehicle. Try Auto.');
    let options=scenes(s);
    check(options.length,'No compatible location for this vehicle. Change the location or the pool.');
    const manual=byID.get(s.effect);
    if (manual) {
      options=options.filter(l=>cameras(s).some(cam=>eligible(manual,s,l,cam)));
      check(options.length,`“${manual.name}” conflicts with this mode, intensity, camera, treatment or scene. Clear the effect or adjust the controls.`);
    }
    if (!s.seed && s.location==='' && state.recent?.length) {
      const fresh=options.filter(l=>!state.recent.includes(l.id));
      if (fresh.length) options=fresh;
    }
    const l=pick(options,r), time=s.time||l.time;
    const combos=styleOptions.filter(v=>cameras(s,v).some(c=>!manual||eligible(manual,s,l,c)));
    check(combos.length,'Choose another camera or clear the pinned effect.');
    const style=pick(combos,r), cam=pick(cameras(s,style).filter(c=>!manual||eligible(manual,s,l,c)),r);
    const height=s.height||pick(heights,r), crop=s.crop||pick(s.vehicle?crops.slice(0,2):crops,r);
    const w=wardrobe(l,person,r), car=vehicle(s,l,r), pose=poseFor(l,car,w,crop,r);
    const selected=effects(s,l,cam,style,r);
    const anchor=Number.isSafeInteger(state.anchor)&&state.anchor>0?state.anchor:1;
    const data={s,l,person,w,car,pose,selected,cam,time,style,crop,height,anchor};
    return {...data,...render(data)};
  }
  // Deliberately change only camera blocking and pose. Never re-roll styling.
  function photoSet(take) {
    const {car,anchor}=take;
    const shots=[
      ['Establishing shot','eye-level','full body',
        car?'standing beside the parked car, both fully in frame':'standing with relaxed shoulders, environment stretching behind'],
      ['Three-quarter shot','low-angle','3/4',
        car?'one hand resting on the driver door, eyes off camera':'turning three quarters toward the camera, eyes off lens'],
      ['Close portrait','eye-level','head and shoulders',
        'chin slightly lifted, eyes meeting the lens, relaxed jaw']
    ];
    return shots.map(([title,height,crop,pose],i)=>{
      const view={...take,anchor:String(anchor)+'-'+(i+1),height,crop,pose};
      // A tighter view changes what is visible, never what the subject wears.
      const base=render(view);
      const framing=i===0?'Show the whole figure and the setting.':i===1?
        'Frame from mid-thigh up. Keep the light direction unchanged.':
        'Only the face and shoulders are visible. Keep the setting soft in the background.';
      return {title,pose,crop,height,text:framing+' '+base.clean};
    });
  }
  return {photoSet, defaults, choices, levels, poolNames, targets, ratios, crops, heights, identities,
    compile, resolveCharacter, budget, heroes, eligible, scenes, cameras, wardrobeOK, modes};
}
if (typeof module!=='undefined' && module.exports) module.exports=createStudio;
