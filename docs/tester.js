'use strict';
/* The tester has its own text, type settings and clock. Nothing here writes to the page dial. */
function PromilleTester({faces,alphabet,make,load,checkMarks,family,watch,format}) {
  const $=id=>document.getElementById(id);
  const tester=$('tester');
  const specimens = {
    executive: ['Hold my calls until January.', 'Fountain pen, printed capitals and quick joins.', 1.5],
    'bold-commercial': ['Yours, until midnight.', 'A pointed pen, with hairlines and swelling downstrokes.', 1.97],
    italic: ['A new year, a clean page.', 'A formal Italian hand, written with a broad edge.', 1.4],
    corsiva: ['Just one more dance.', 'An italic with a faster rhythm and a steeper lean.', 1.55],
    'textura-book': ['The bells begin to ring.', 'A gothic book hand with closely spaced strokes.', 1.46],
    'textura-colophon': ['Thus ends the year.', 'A heavier hand for the last line of the book.', 1.45],
    arris: ['See you in the morning.', 'Angular strokes from Arris Italic Thin, written separately.', 1.42],
    court: ['A deed in folio', 'An English court hand with narrow counters and long returning strokes.', 1.8]
  };
  const notes={
    executive:'The printed capitals and quick, joined lowercase were drawn from notes written between 1961 and 1965. Compare the two p’s in “Happy”.',
    'bold-commercial':'In the engraved copybook of 1866, pressure survives as line width. Turn the tilt down and follow the hairline into a downstroke.',
    italic:'Arrighi’s sixteenth-century writing manual informed the capitals. In “minimum”, watch the thin line rise from the foot of each m.',
    corsiva:'A quicker hand, informed by Cresci’s writing manuals. A turn of the wrist carries the w straight into the r in “writing”.',
    'textura-book':'A lectionary copied in Mons in 1269 supplied the model. In “book”, the two o’s can share a stroke, saving a little parchment.',
    'textura-colophon':'The larger inscription in the same 1269 manuscript supplied this heavier hand. The word “Finis” on the last card is set in Colophon.',
    arris:'The strokes of Arris Italic Thin were separated and given a writing order. Change the pen angle to see a new edge appear on each stroke.',
    court:'Drawn from English records of 1429 and 1502. Court includes 28 ligatures, 70 character variants and five stylistic sets, with a flourish for every lowercase ending.'
  };
  function describeHand(key) {
    const head=$('record-title');
    if(!head)return;
    const count=Array.from(PROMILLE.alphabets?.[key]||alphabet).length;
    const n=Object.keys(faces[key].axes).length;
    head.textContent=family(key);
    $('record-facts').textContent=count+' characters · '+n+' desktop '+(n===1?'axis':'axes');
    $('record-text').textContent=notes[key];
    head.closest('aside').hidden=false;
  }
  const samples = {
    party: ['Table for two, please.', 'The pleasure of your company', 'Supper at eight.', 'Wear your dancing shoes!', 'On the last night of December', 'At the stroke of midnight', 'ADMIT TWO · Grand Ballroom', 'By order of the Queen.'],
    table: ['Put it on my tab.', 'Two glasses, if you please.', 'Olives, bread & salted butter', 'Oysters on ice', 'Good bread and a little wine', 'The house special', 'CHEESE & PEARS', 'A feast for the realm.'],
    morning: ['I resign, effective yesterday.', 'With my sincerest apologies,', 'Where are my spectacles?', 'I seem to have your hat.', 'And so the sun rose', 'The end of all my vows', 'Coffee. Black. Two sugars.', 'The court stands adjourned.'],
    newyear: 'Happy New Year!',
    court: 'Regis · deed · folio',
    toasts: 'Santé! Prost! ¡Salud! Na zdraví!',
    verse: 'The clock struck twelve.\nThe band played on.',
    accents: 'Šťastný nový rok! Santé, Łódź!',
    punctuation: '“Bread & wine?” — “Just water, thanks!”\nSalt ⁊ pepper · half⸗past eleven… 0.8‰',
    numbers: '31.12.2026  ·  23:59  ·  0.8‰',
    pangram: 'Sphinx of black quartz, judge my vow.',
    alphabet: 'Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz'
  };

  samples.letter='Dear friend,\nThe last train has gone. Leave the lamp burning and put my name beside yours.\nEver yours, until midnight.';
  samples.joins=['TOAST · office · address','A Fine Toast','The last act — a quill?','The last act — a quill?','hood · book · deed','Bread & wine-red','TALL · minimum','The office · Regis · deed · folio'];
  const features={
    "executive": {
      "calt": {
        "label": "Contextual alternates",
        "on": true,
        "example": "office"
      },
      "kern": {
        "label": "Kerning",
        "on": true,
        "example": "TOAST"
      }
    },
    "bold-commercial": {
      "calt": {
        "label": "Contextual alternates",
        "on": true,
        "example": "minimum"
      },
      "kern": {
        "label": "Kerning",
        "on": true,
        "example": "TOAST"
      },
      "ss01": {
        "label": "Flourishes",
        "on": false,
        "example": "A Fine Toast"
      }
    },
    "italic": {
      "calt": {
        "label": "Contextual alternates",
        "on": true,
        "example": "the winter"
      },
      "kern": {
        "label": "Kerning",
        "on": true,
        "example": "A Fine Toast"
      },
      "liga": {
        "label": "Standard ligatures",
        "on": true,
        "example": "last act",
        "needs": "calt"
      },
      "ss01": {
        "label": "Looped qu",
        "on": false,
        "example": "quill",
        "needs": "calt"
      },
      "ss02": {
        "label": "Modern question mark",
        "on": false,
        "example": "Why?"
      },
      "ss03": {
        "label": "Single hyphen",
        "on": false,
        "example": "half-past"
      }
    },
    "corsiva": {
      "calt": {
        "label": "Contextual alternates",
        "on": true,
        "example": "the winter"
      },
      "kern": {
        "label": "Kerning",
        "on": true,
        "example": "Letter"
      },
      "liga": {
        "label": "Standard ligatures",
        "on": true,
        "example": "last act",
        "needs": "calt"
      },
      "ss01": {
        "label": "Looped qu",
        "on": false,
        "example": "quill",
        "needs": "calt"
      },
      "ss02": {
        "label": "Modern question mark",
        "on": false,
        "example": "Why?"
      },
      "ss03": {
        "label": "Single hyphen",
        "on": false,
        "example": "half-past"
      }
    },
    "textura-book": {
      "calt": {
        "label": "Contextual alternates",
        "on": true,
        "example": "seals"
      },
      "kern": {
        "label": "Kerning",
        "on": true,
        "example": "deed"
      },
      "liga": {
        "label": "Fused letters",
        "on": true,
        "example": "hood · book · deed",
        "spacing": "kern"
      },
      "ss03": {
        "label": "Ampersand and single hyphen",
        "on": false,
        "example": "Bread & wine-red"
      }
    },
    "textura-colophon": {
      "calt": {
        "label": "Contextual alternates",
        "on": true,
        "example": "seals"
      },
      "kern": {
        "label": "Kerning",
        "on": true,
        "example": "snow."
      },
      "ss03": {
        "label": "Ampersand and single hyphen",
        "on": false,
        "example": "Bread & wine-red"
      }
    },
    "arris": {
      "calt": {
        "label": "Contextual alternates",
        "on": true,
        "example": "minimum"
      },
      "kern": {
        "label": "Kerning",
        "on": true,
        "example": "TALL"
      }
    },
    "court": {
      "calt": {
        "label": "Contextual alternates",
        "on": true,
        "example": "gggg"
      },
      "kern": {
        "label": "Kerning",
        "on": true,
        "example": "minimum"
      },
      "liga": {
        "label": "Standard ligatures",
        "on": true,
        "example": "The office left"
      },
      "dlig": {
        "label": "Discretionary joins",
        "on": false,
        "example": "Regis · Queen · Promille"
      },
      "hist": {
        "label": "Historical forms",
        "on": false,
        "example": "sessions, order"
      },
      "ss01": {
        "label": "Clerk forms",
        "on": false,
        "example": "deed"
      },
      "ss02": {
        "label": "Register capitals",
        "on": false,
        "example": "Middlesex"
      },
      "ss03": {
        "label": "Word endings",
        "on": false,
        "example": "deed · folio · seals"
      },
      "ss04": {
        "label": "Book forms",
        "on": false,
        "example": "glass"
      },
      "ss05": {
        "label": "Scribal punctuation",
        "on": false,
        "example": "¶ Writ, seal & roll;"
      }
    }
  };
  const sequences={
    "italic": {
      "liga": [
        "ct",
        "st",
        "ſt",
        "ſſ"
      ],
      "calt": [
        "an",
        "en",
        "er",
        "he",
        "in",
        "it",
        "nd",
        "or",
        "re",
        "te",
        "th",
        "ti"
      ],
      "ss01": [
        "qu"
      ]
    },
    "corsiva": {
      "liga": [
        "ct",
        "st",
        "ſt",
        "ſſ"
      ],
      "calt": [
        "an",
        "en",
        "er",
        "he",
        "in",
        "it",
        "nd",
        "or",
        "re",
        "te",
        "th",
        "ti"
      ],
      "ss01": [
        "qu"
      ]
    },
    "textura-book": {
      "liga": [
        "ba",
        "bc",
        "bd",
        "be",
        "bg",
        "bo",
        "bq",
        "da",
        "dc",
        "dd",
        "de",
        "dg",
        "do",
        "dq",
        "hc",
        "hd",
        "he",
        "hg",
        "ho",
        "hq",
        "oa",
        "oc",
        "od",
        "oe",
        "og",
        "oo",
        "oq",
        "pa",
        "pc",
        "pd",
        "pe",
        "pg",
        "po",
        "pq",
        "vc",
        "vd",
        "ve",
        "vg",
        "vo",
        "vq",
        "yc",
        "yd",
        "ye",
        "yg",
        "yo",
        "yq"
      ]
    },
    "court": {
      "liga": [
        "Th",
        "Fl",
        "ff",
        "fi",
        "fl",
        "ffi",
        "ffl",
        "ft"
      ],
      "dlig": [
        "Reg",
        "Re",
        "Aeg",
        "Ae",
        "Pr",
        "Qu",
        "Et",
        "&c",
        "ſt",
        "st",
        "ct",
        "ch",
        "th",
        "ll",
        "tt",
        "oo",
        "ee",
        "eg",
        "er",
        "et"
      ]
    }
  };
  const axisInfo={
    TILT:['Tilt',1,'°'], SPLY:['Splay',1,''], NIBW:['Nib width',.01,''],
    PANG:['Pen angle',1,'°'], FLOR:['Flourish',.01,''], CURS:['Charter hand',.01,'']
  };
  const handKeys=Object.keys(specimens);
  const linked=()=>handKeys.indexOf(location.hash.slice(1));
  const limit=(x,min,max)=>Math.max(min,Math.min(x,max));
  const initialSize=()=>Math.round(limit(tester.clientWidth/8.5,28,document.documentElement.clientWidth<680?44:84));
  const ordinary=()=>({size:initialSize(),level:PromilleScale.peak,leading:null,tracking:0,word:0,width:100,align:'center',case:'none'});
  const state=ordinary();
  let active=Math.max(0,linked()),customText='',sized=false,playing=false,raf,last,sign=1;
  const rows=[];
  const current=()=>rows[active];
  const status=make('span',undefined,'sr');
  status.setAttribute('role','status');
  $('hands').before(status);
  const testFont=key=>'Promille Tester '+faces[key].label;
  const axesOf=key=>Object.entries(faces[key].axes).filter(([t])=>t!=='BLAC');
  const getAxes=key=>Object.fromEntries(axesOf(key).map(([t,v])=>[t,v[1]]));
  const hasPenEdits=row=>axesOf(row.key).some(([t,a])=>row.axes[t]!==a[1]);
  const faceOf=row=>row.full&&hasPenEdits(row)?testFont(row.key):family(row.key);
  const cap=c=>c==='\u0305'?'q'+c:c;
  const num=n=>String(Number(n.toFixed(5)));
  const leading=()=>state.leading??+(specimens[handKeys[active]][2]+state.level*.14).toFixed(2);
  const valueList=values=>Object.entries(values).map(([tag,v])=>'"'+tag+'" '+Number(v)).join(', ');
  const variations=row=>valueList({BLAC:PromilleScale.axis(state.level),...row.axes});
  function settings(row,web=true) {
    const values={};
    for(const [tag,c] of row.checks)values[tag]=c.checked;
    for(const tag of row.alternates.values())values[tag]=1;
    if(web&&document.documentElement.classList.contains('composite-marks'))values.ccmp=0;
    return valueList(values);
  }
  function noteFont(row) {
    if(row!==current())return;
    const msg=$('test-loading');
    msg.hidden=!hasPenEdits(row)||row.full;
    if(msg.hidden)return;
    msg.replaceChildren();
    if(row.failed){
      msg.append('Unable to load. ');
      const retry=make('button','Try again','under');
      retry.type='button';
      retry.onclick=()=>{row.failed=false;getPen(row)};
      msg.append(retry);
    }else msg.textContent='Loading pen settings…';
  }
  // The lighter BLAC edition works until a second axis is requested.
  let useWoff=false;
  function getPen(row) {
    if(!hasPenEdits(row)||row.full||row.failed||row.fetching){noteFont(row);return}
    row.fetching=true;
    const path='assets/tester/'+faces[row.key].stem;
    // Remember which decoder worked for large pens on this page.
    // Some browsers limit the expanded size of WOFF2.
    const request=ext=>new FontFace(testFont(row.key),
      'url("'+path+'.'+ext+'?v=1002") format("'+ext+'")').load();
    const large=['court','italic','corsiva'].includes(row.key);
    const preferWoff=large&&useWoff;
    let loading=request(preferWoff?'woff':'woff2');
    if(large)loading=loading.catch(async()=>{
      const alternate=await request(preferWoff?'woff2':'woff');
      useWoff=!preferWoff;
      return alternate;
    });
    loading.then(ready=>{
      document.fonts.add(ready);
      row.full=true;
      row.fetching=false;
      if(row===current())paint();
    }).catch(()=>{
      row.fetching=false;row.failed=true;noteFont(row);
    });
    noteFont(row);
  }
  function edges(row) {
    const {sheet,field}=row;
    const top=sheet.scrollTop, end=sheet.scrollHeight-sheet.clientHeight;
    field.classList.toggle('more-up',top>2);
    field.classList.toggle('more-down',end-top>2);
    if(end>1){
      const height=Math.max(22,sheet.clientHeight**2/sheet.scrollHeight);
      field.style.setProperty('--pos',limit(top/end,0,1)*(sheet.clientHeight-height)+'px');
      field.style.setProperty('--thumb',height+'px');
    }
  }
  function paint() {
    const row=current();
    const f=row.proof.style;
    if(row.proof.classList.contains('loaded'))f.fontFamily='"'+faceOf(row)+'"';
    f.fontSize=state.size+'px';
    f.fontVariationSettings=variations(row);
    f.fontFeatureSettings=settings(row);
    f.fontKerning=row.checks.get('kern').checked?'normal':'none';
    f.lineHeight=String(leading());
    f.letterSpacing=state.tracking/1000+'em';
    f.wordSpacing=state.word/1000+'em';
    f.textAlign=state.align;
    f.textTransform=state.case;
    f.width=state.width+'%';
    // Keep space for downstrokes when leading is tight. Only this surface scrolls.
    const slack=leading()-row.baseLead;
    const top=Math.max(.06,.12+state.level*.112-slack*.5);
    const bottom=Math.max(.09,.19+state.level*.078-slack*.5);
    f.paddingBlock=top+'em '+bottom+'em';
    const inset=(row.key==='bold-commercial'?.22:.05)+state.level*(row.key==='bold-commercial'?.135:.05);
    f.paddingInline='min('+(inset+Math.max(0,-state.tracking/1000))+'em, 11%)';
    if(row.pair) {
      row.pair.style.fontFamily=f.fontFamily;
      row.pair.style.fontVariationSettings=f.fontVariationSettings;
    }
    if(!row.frame)row.frame=requestAnimationFrame(()=>{row.frame=null;if(row===current())edges(row)});
    noteFont(row);
  }
  function support() {
    const row=current();
    const sample=row.proof.innerText||row.proof.textContent;
    const text=(state.case==='uppercase'?sample.toUpperCase():state.case==='lowercase'?sample.toLowerCase():sample).normalize('NFC').replace(/[\n\r\t]/g,'');
    const missed=[...new Set([...text].filter(c=>!row.supported.has(c)))];
    const warn=$('fallback');
    warn.hidden=!(missed.length||/\p{Mark}/u.test(text));
    warn.textContent=missed.length?'Missing in '+faces[row.key].label+' · '+missed.slice(0,6).join(' ')+(missed.length>6?'…':''):
      'Check the placement of accents.';
  }
  function setText(preserve=false) {
    const choice=$('samples').value;
    $('samples').querySelector('[value="custom"]').disabled=!customText;
    if(choice!=='pair')$('test-pair').value='';
    const chosen=$('samples').querySelector('[value="pair"]');
    chosen.hidden=choice!=='pair';
    if(!chosen.hidden)chosen.textContent='Sample · '+samples.pair;
    const selection=choice==='custom'?customText:samples[choice];
    for(const [i,row] of rows.entries()){
      if(preserve&&i===active)continue;
      const words=(Array.isArray(selection)?selection[i]:selection)??row.sample;
      if(row.proof.textContent!==words||row.proof.childElementCount)row.proof.textContent=words;
    }
    if(!preserve)current().sheet.scrollTop=0;
    support();
    edges(current());
  }
  function marks(row) {
    const {key,checks}=row;
    if(key==='italic'||key==='corsiva'){
      const on=checks.get('calt').checked;
      for(const t of ['liga','ss01']){
        checks.get(t).disabled=!on;
        checks.get(t).closest('label').classList.toggle('inactive',!on);
      }
      row.note.hidden=on;
      row.note.textContent='Enable contextual alternates to use standard ligatures and the looped qu.';
    }else if(key==='textura-book'){
      row.note.hidden=checks.get('kern').checked||!checks.get('liga').checked;
      row.note.textContent='Turn kerning on to keep the shared edges of the fused letters together.';
    }
  }
  function defaultForms(row,demo=false) {
    for(const [tag,c] of row.checks)c.checked=features[row.key][tag].on||(demo&&row.key==='court'&&(tag==='ss03'||tag==='dlig'));
    row.alternates.clear();
    if(row.variant) {row.variant.value='';row.variant.onchange()}
    marks(row);
  }
  function courtAlternates(row) {
    const more=make('details',undefined,'court-more');
    const group=make('div',undefined,'court-variant');
    const chooser=make('select');
    chooser.id='court-variant';
    row.variant=chooser;
    const label=make('label','Character variant');
    label.htmlFor=chooser.id;
    const variants=faces.court.variants;
    chooser.add(new Option('Choose a letter',''));
    for(const [tag,c,name] of variants)chooser.add(new Option(cap(c)+' · '+name+' ('+tag+')',tag));
    const wrap=make('div',undefined,'select-wrap');wrap.append(chooser);
    const pair=make('div',undefined,'court-pair');
    const first=make('span'),second=make('span');pair.append(first,second);
    row.pair=pair;pair.hidden=true;
    const buttons=make('div',undefined,'chosen-forms');
    const help=make('p','Choose a form for each letter. Select it again below to remove it. A character choice takes precedence over its set.','test-caption');
    const draw=()=>{
      buttons.replaceChildren();
      for(const [c,tag] of row.alternates){
        const item=variants.find(v=>v[0]===tag);
        const remove=make('button',cap(c)+' · '+tag+' ×');
        remove.type='button';remove.setAttribute('aria-label','Remove '+item[2]+' for '+cap(c));
        remove.onclick=()=>{
          row.alternates.delete(c);
          if(chooser.value===tag){chooser.value='';pair.hidden=true}
          draw();chooser.focus({preventScroll:true});paint();
        };
        buttons.append(remove);
      }
    };
    chooser.onchange=()=>{
      const v=variants.find(item=>item[0]===chooser.value);
      pair.hidden=!v;
      if(v){
        const [tag,c,name]=v;
        row.alternates.set(c,tag);
        first.textContent=second.textContent=cap(c);
        pair.setAttribute('aria-label',cap(c)+' compared with '+name);
        second.style.fontFeatureSettings='"calt" 0, "'+tag+'" 1';
      }
      draw();if(current()===row)paint();
    };
    group.append(label,wrap,pair);
    more.append(make('summary','More Court forms'),group,buttons,help);
    row.forms.append(more);
  }
  function addForms(row) {
    const {key,forms,checks}=row;
    const toggles=make('div',undefined,'test-toggles');
    toggles.setAttribute('role','group');toggles.setAttribute('aria-label',faces[key].label+' features');
    for(const tag of ['liga','dlig','ss03','calt','kern','ss01','ss02','ss04','ss05','hist']){
      const meta=features[key][tag];if(!meta)continue;
      const c=make('input');c.type='checkbox';c.id=key+'-'+tag;
      c.checked=meta.on||(key==='court'&&(tag==='ss03'||tag==='dlig'));
      const label=make('label');
      const name=tag==='dlig'?'Discretionary ligatures':key==='textura-book'&&tag==='liga'?'Fused letters':meta.label;
      label.append(c,make('span',name),make('small',tag));
      label.title='Try “'+meta.example+'”';
      c.setAttribute('aria-label',name);
      c.onchange=()=>{marks(row);paint()};
      checks.set(tag,c);toggles.append(label);
    }
    row.note=make('p',undefined,'test-caption');row.note.hidden=true;
    forms.append(toggles,row.note);
    if(key==='court')courtAlternates(row);
    else if(!checks.has('liga'))forms.append(make('p','This hand uses contextual alternates for its changing letterforms.','test-caption'));
    marks(row);
  }

  function rail(parent,id,label,min,max,step,unit,read,write) {
    const div=make('div',undefined,'test-rail');
    const caption=make('label',label);caption.htmlFor=id;
    const track=make('input');track.type='range';track.id=id;
    const number=make('input');number.type='number';number.id=id+'-number';
    number.inputMode=step<1?'decimal':'numeric';
    const title=id==='test-level'?'per mille':unit==='‰'?'thousandths of an em':unit==='%'?'percent':unit==='°'?'degrees':unit;
    number.setAttribute('aria-label',label+(title?' in '+title:'')+', exact value');
    for(const el of [track,number]){el.min=min;el.max=max;el.step=step}
    const meter=make('div',undefined,'test-meter');
    const suffix=make('span',unit);suffix.setAttribute('aria-hidden','true');
    meter.append(number,suffix);
    function display() {
      const v=read();
      track.value=v;
      track.style.setProperty('--fill',100*(v-min)/(max-min)+'%');
      track.setAttribute('aria-valuetext',num(v)+(title?' '+title:''));
      if(document.activeElement!==number){
        number.value=id==='test-level'?format(v):step===.01?v.toFixed(2):num(v);
      }
    }
    track.oninput=()=>{write(Number(track.value));display()};
    number.oninput=()=>{
      if(!number.value||!number.validity.valid)return;
      write(number.valueAsNumber);display();
    };
    number.onblur=()=>{
      if(number.value!==''&&Number.isFinite(number.valueAsNumber)){
        const v=limit(number.valueAsNumber,min,max);
        const next=+(min+step*Math.round((v-min)/step)).toFixed(5);
        if(next!==read())write(next);
      }
      number.value=id==='test-level'?format(read()):step===.01?read().toFixed(2):num(read());
      display();
    };
    number.onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();number.blur()}
      if(e.key==='Escape'){e.preventDefault();number.value=read();number.blur()}
    };
    div.append(caption,track,meter);
    parent.append(div);display();
    return {track,display,div};
  }
  const primary=$('test-primary');
  const sizeRail=rail(primary,'size','Size',12,220,1,'px',()=>state.size,v=>{sized=true;state.size=v;paint()});
  const alcohol=rail(primary,'test-level','Test BAC',0,5,.005,'‰',()=>state.level,v=>{pause();setTestLevel(v)});
  const play=$('test-play');
  alcohol.div.append(play.parentElement);
  alcohol.track.addEventListener('keydown',e=>{
    const keys={ArrowUp:.05,ArrowDown:-.05,ArrowRight:.05,ArrowLeft:-.05,PageUp:.5,PageDown:-.5,Home:-5,End:5};
    if(!Object.hasOwn(keys,e.key)||e.shiftKey)return;
    e.preventDefault();pause();setTestLevel(state.level+keys[e.key]);
  });
  const measure=(id,name,min,max,step,unit,read)=>rail($('test-measures'),id,name,min,max,step,unit,read||(()=>state[id]),v=>{state[id]=v;paint()});
  const measures=[
    measure('leading','Leading',.8,3,.01,'em',leading),
    measure('tracking','Tracking',-50,250,1,'‰'),
    measure('word','Word space',-100,500,1,'‰'),
    measure('width','Line width',30,100,1,'%')
  ];
  const preset=$('test-preset');
  function showPreset() {
    const match=Array.from(preset.options).some(o=>o.value===String(state.level));
    preset.value=match?String(state.level):'';
    preset.options[0].text=match?'Custom':'Custom · '+format(state.level)+'‰';
  }
  preset.onchange=()=>{pause();setTestLevel(+preset.value)};
  function setTestLevel(value) {
    state.level=limit(Math.round(200*value)/200,0,5);
    alcohol.display();measures[0].display();showPreset();paint();
  }
  function playLabel() {
    play.setAttribute('aria-pressed',String(playing));
    const label=(playing?'Pause':'Play')+' the tester only';
    play.setAttribute('aria-label',label);play.title=label;
  }
  function pause(){
    playing=false;cancelAnimationFrame(raf);playLabel();
  }
  function tick(time){
    if(!playing)return;
    if(time-last>=48){
      const frame=Math.max(0,Math.min(150,time-last));
      last=time;setTestLevel(state.level+sign*frame/1800);
      if(state.level===0)sign=1;
      if(state.level===5)sign=-1;
    }
    raf=requestAnimationFrame(tick);
  }
  play.onclick=()=>{
    if(playing)return pause();
    if(state.level===5)sign=-1;
    if(state.level===0)sign=1;
    playing=true;playLabel();last=performance.now();raf=requestAnimationFrame(tick);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
    if(!entries[entries.length-1].isIntersecting&&playing)pause();
  }).observe(tester);
  const pairs=$('test-pair');
  function offerPairs(row) {
    const groups=sequences[row.key];
    $('pair-wrap').hidden=!groups;
    pairs.replaceChildren(new Option('Try a ligature…',''));
    if(!groups)return;
    for(const [tag,values] of Object.entries(groups)){
      const group=make('optgroup');group.label=features[row.key][tag].label+' · '+tag;
      for(const text of values){
        const option=new Option(text,text);
        option.dataset.tag=tag;
        group.append(option);
      }
      pairs.append(group);
    }
    if($('samples').value==='pair'&&Object.values(groups).flat().includes(samples.pair))pairs.value=samples.pair;
  }
  pairs.onchange=()=>{
    if(!pairs.value)return;
    const {checks}=current(),tag=pairs.selectedOptions[0].dataset.tag;
    checks.get(tag).checked=true;
    if(['italic','corsiva'].includes(current().key))checks.get('calt').checked=true;
    if(current().key==='textura-book')checks.get('kern').checked=true;
    samples.pair=pairs.value;
    $('samples').value='pair';
    marks(current());setText();paint();
  };
  function showPen(row){
    offerPairs(row);
    preset.replaceChildren(new Option('Custom',''));
    preset.options[0].disabled=true;
    const {points,axes}=faces[row.key];
    const presets=points.map(([v,label])=>[+(v*5/axes.BLAC[2]).toFixed(3),label]);
    if(!presets.some(([v])=>v===PromilleScale.peak))presets.push([PromilleScale.peak,'The Peak']);
    for(const [v,label] of presets.sort(([a],[b])=>a-b))
      preset.add(new Option(label+' · '+format(v)+'‰',String(v)));
    showPreset();
    const rails=$('test-axes');
    for(const el of rails.querySelectorAll('.test-rail'))el.remove();
    for(const [tag,[min,,max]] of axesOf(row.key)){
      const [name,step,unit]=axisInfo[tag];
      const slider=rail(rails,'axis-'+tag,name,min,max,step,unit,()=>row.axes[tag],v=>{
        row.axes[tag]=v;getPen(row);paint();
      });
      slider.div.dataset.axis=tag;
      slider.div.title=name+' ('+tag+')';
    }
    noteFont(row);
  }
  const alignment=$('test-align');
  const compact=matchMedia('(max-width:575px)');
  function placeAlignment(){
    if(compact.matches)tester.querySelector('.test-choices').prepend(alignment);
    else $('reset').before(alignment);
    alignment.classList.toggle('in-spacing',compact.matches);
  }
  placeAlignment();compact.addEventListener('change',placeAlignment);
  const caseButtons=$('test-case');
  function choose(group,field,items){
    const display=()=>{for(const b of group.children)b.setAttribute('aria-pressed',String(state[field]===b.dataset.value))};
    for(const [value,label] of items){
      const b=make('button');b.type='button';b.title=label;b.dataset.value=value;b.setAttribute('aria-label',label);
      if(field==='align'){
        const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
        svg.setAttribute('viewBox','0 0 20 20');svg.setAttribute('aria-hidden','true');
        for(let i=0;i<4;i++){
          const w=i%2===0||value==='justify'?16:10;
          const x=value==='right'?18-w:value==='center'?10-w/2:2;
          const line=document.createElementNS(ns,'path');
          line.setAttribute('d','M'+x+' '+(4+4*i)+'h'+w);svg.append(line);
        }
        b.append(svg);
      }else b.textContent=label;
      b.onclick=()=>{state[field]=value;display();paint();support()};
      group.append(b);
    }
    display();return display;
  }
  const showAlign=choose(alignment,'align',[['left','Align left'],['center','Centre'],['right','Align right'],['justify','Justify']]);
  const showCase=choose(caseButtons,'case',[['none','As typed'],['uppercase','UPPERCASE'],['lowercase','lowercase']]);
  const modes=Array.from($('test-modes').children);
  function mode(index,focus=false){
    modes.forEach((button,i)=>{
      const on=index===i;
      button.tabIndex=on?0:-1;button.setAttribute('aria-selected',String(on));
      $(button.getAttribute('aria-controls')).hidden=!on;
    });
    if(focus)modes[index].focus({preventScroll:true});
  }
  modes.forEach((button,i)=>{button.onclick=()=>mode(i)});
  $('test-modes').onkeydown=e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const n=PromillePages.keyIndex(e.key,modes.indexOf(e.target),modes.length);
    if(n>=0){e.preventDefault();mode(n,true)}
  };
  const handSwitch=$('hand-switch');
  function configureRow(key,i){
    const [sample,desc,baseLead]=specimens[key];
    const name=faces[key].label;
    const tab=make('button',name);tab.type='button';tab.id='tab-'+key;tab.dataset.hand=key;
    tab.setAttribute('role','tab');tab.setAttribute('aria-controls',key);
    tab.onclick=()=>chooseHand(i);
    handSwitch.append(tab);
    const panel=make('div',undefined,'hand');
    panel.id=key;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id);
    panel.hidden=i!==active;
    const field=make('div',undefined,'hand-field');
    const sheet=make('div',undefined,'test-sheet');
    const proof=make('div',sample,'writing proof');
    proof.setAttribute('contenteditable','plaintext-only');
    proof.setAttribute('role','textbox');
    proof.setAttribute('aria-multiline','true');
    proof.setAttribute('aria-label','Edit the '+name+' sample');
    proof.setAttribute('aria-describedby','fallback');
    proof.setAttribute('aria-placeholder','Type here');
    proof.setAttribute('dir','auto');
    proof.spellcheck=false;
    proof.setAttribute('autocapitalize','off');
    proof.setAttribute('autocorrect','off');
    const loading=make('span','Loading '+name+'…','loading small');
    loading.hidden=true;
    const bar=make('i',undefined,'test-thumb');bar.setAttribute('aria-hidden','true');
    sheet.append(proof);field.append(sheet,bar,loading);
    const header=make('div',undefined,'hand-top');
    const title=make('h3');
    const link=make('a',name);
    link.href='#characters';link.dataset.letterFace=key;
    link.title='Explore the letters of '+name;link.setAttribute('aria-label',link.title);
    title.append(link);
    header.append(title,make('p',desc));
    panel.append(field,header);$('hands').append(panel);
    const forms=make('div',undefined,'test-forms');forms.hidden=i!==active;
    $('test-feats').append(forms);
    const row={key,tab,panel,sheet,proof,field,baseLead,sample,forms,axes:getAxes(key),checks:new Map(),alternates:new Map(),
      supported:new Set([...(PROMILLE.alphabets?.[key]||alphabet),' ','\u00a0'])};
    rows.push(row);addForms(row);
    // A focused text box owns its caret, drag selection and horizontal gestures.
    field.addEventListener('pointerdown',()=>{row.skipMouse=false},true);
    proof.addEventListener('pointerdown',e=>{
      if(proof===document.activeElement&&(e.pointerType!=='touch'||!getSelection().isCollapsed))e.stopPropagation();
    });
    // A short touch drag may be followed by a synthetic mouse press before click.
    field.addEventListener('mousedown',e=>{if(row.skipMouse)e.preventDefault()},true);
    field.addEventListener('touchend',e=>{if(row.skipMouse&&e.cancelable)e.preventDefault()},{passive:false});
    proof.addEventListener('input',()=>{
      if(i!==active)return;
      customText=proof.innerText.replace(/\r\n?/g,'\n');
      if(proof.innerHTML==='<br>')customText='';
      $('samples').value='custom';setText(true);
    });
    proof.addEventListener('keydown',e=>{if(e.key==='Escape')proof.blur()});
    proof.addEventListener('focus',()=>{if(playing)pause()});
    sheet.addEventListener('scroll',()=>edges(row),{passive:true});
    PromillePages.swipe(field,{
      move:(x,w)=>{proof.style.transform='translateX('+12*Math.tanh(2.8*x/w)+'%)'},
      reset:()=>{row.skipMouse=true;proof.blur();const t=proof.style.transform;proof.style.transform='';PromillePages.animate(proof,[{transform:t||'none'},{transform:'none'}],180)},
      turn:step=>{proof.style.transform='';proof.blur();stepHand(step)}
    });
    $('glyph-face').add(new Option(name,key));
    row.ensure=()=>{
      if(row.requested)return;
      row.requested=true;
      const delayed=setTimeout(()=>{loading.hidden=false},180);
      load(family(key)).then(font=>{
        checkMarks(font);proof.style.fontFamily='"'+faceOf(row)+'"';proof.classList.add('loaded');
        clearTimeout(delayed);loading.hidden=true;
        if(row===current())paint();
      }).catch(()=>{
        clearTimeout(delayed);loading.textContent='The preview could not load. Check your connection and reload.';
        loading.hidden=false;
        row.requested=false;
      });
    };
    watch(panel,row.ensure);
  }
  handKeys.forEach(configureRow);

  function chooseHand(index,step=0,opening=false) {
    if(index<0||index>=rows.length)return;
    const previous=active;
    active=index;
    for(const [i,row] of rows.entries()){
      const on=i===index;
      row.panel.hidden=row.forms.hidden=!on;
      row.tab.tabIndex=on?0:-1;
      row.tab.setAttribute('aria-selected',String(on));
      if(!on)row.proof.removeAttribute('id');
    }
    const row=current();
    row.proof.id='custom';
    describeHand(row.key);
    if(!opening||linked()>=0||location.hash==='#tester'){
      PromilleSign.select(row.key);
      row.ensure();
    }
    row.panel.querySelector('.hand-top').append($('fallback'),$('test-loading'));
    $('hand-position').textContent=String(index+1).padStart(2,'0')+' / '+String(rows.length).padStart(2,'0');
    status.textContent=faces[row.key].label+', '+(index+1)+' of '+rows.length;
    if(linked()>=0&&linked()!==index)history.replaceState(history.state,'',location.pathname+location.search+'#'+row.key);
    showPen(row);measures[0].display();
    setText();paint();
    if(index!==previous){
      const dir=step||Math.sign(index-previous);
      PromillePages.animate(row.proof,[{opacity:.5,transform:'translateX('+(dir*5)+'%)'},{opacity:1,transform:'none'}],220);
    }
  }
  function stepHand(step){chooseHand(PromillePages.wrap(active+step,rows.length),step)}
  $('hand-back').onclick=()=>stepHand(-1);
  $('hand-next').onclick=()=>stepHand(1);
  handSwitch.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const next=PromillePages.keyIndex(e.key,active,rows.length);
    if(next<0)return;
    e.preventDefault();
    chooseHand(next,e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0);
    current().tab.focus({preventScroll:true});
  });
  // A sticky proof has different coordinates when approached from below.
  // Anchor to the hand selector so both the sample and its tools are visible.
  function revealHand() {
    handSwitch.scrollIntoView({block:'start'});
  }
  chooseHand(active,0,true);
  // Give native fragment navigation the same target as the hand picker.
  const measureTabs=()=>tester.style.setProperty('--selector-height',handSwitch.offsetHeight+'px');
  measureTabs();
  new ResizeObserver(measureTabs).observe(handSwitch);
  // WebKit can finish its native fragment scroll after the first frame.
  if(linked()>=0)window.addEventListener('load',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(linked()===active)revealHand();
  })),{once:true});
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const a=e.target.closest('a[href^="#"]');
    if(!a||!handKeys.includes(a.hash.slice(1)))return;
    if(a.closest('#recipe'))mode(2);
    if(a.hash===location.hash){
      e.preventDefault();
      current().ensure();
      PromilleSign.select(current().key);
      revealHand();
      current().tab.focus({preventScroll:true});
    }
  });
  window.addEventListener('hashchange',()=>{
    const i=linked();
    if(i<0){if(location.hash==='#tester')current().ensure();return}
    chooseHand(i);
    revealHand();
  });
  $('test-edit').onclick=()=>{
    const e=current().proof;
    e.focus({preventScroll:true});
    const range=document.createRange();range.selectNodeContents(e);
    const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
  };
  $('samples').onchange=()=>{
    const name=$('samples').value;
    if(name==='court'){
      chooseHand(handKeys.indexOf('court'));
      defaultForms(current(),true);mode(2);
    }else if(name==='joins')mode(2);
    setText();paint();
  };
  $('test-examples').onclick=()=>{
    $('samples').value='joins';setText();
    const field=current().field.getBoundingClientRect();
    if(field.bottom<=$('instrument').getBoundingClientRect().bottom+42)
      revealHand();
  };
  $('test-defaults').onclick=()=>{
    const row=current();
    defaultForms(row);row.axes=getAxes(row.key);
    pause();setTestLevel(0);showPen(row);
  };
  $('reset').onclick=()=>{
    pause();sized=false;sign=1;
    Object.assign(state,ordinary());
    customText='';$('samples').value='distinct';
    for(const row of rows){
      row.axes=getAxes(row.key);defaultForms(row,true);
      const more=row.forms.querySelector('details');if(more)more.open=false;
    }
    for(const c of [sizeRail,alcohol,...measures])c.display();
    showAlign();showCase();showPen(current());setText();paint();
    $('test-copy-result').replaceChildren();
  };
  let copied;
  $('test-copy').onclick=async()=>{
    const row=current(),text=$('test-copy-result');
    const css=[
      '.promille {',
      '  font-family: "'+family(row.key)+'", cursive;',
      '  font-size: '+state.size+'px;',
      '  line-height: '+leading()+';',
      '  text-align: '+state.align+';',
      '  text-transform: '+state.case+';',
      '  letter-spacing: '+state.tracking/1000+'em;',
      '  word-spacing: '+state.word/1000+'em;',
      '  width: '+state.width+'%;',
      '  font-variation-settings: '+variations(row)+';',
      '  font-feature-settings: '+settings(row,false)+';',
      '}'
    ].join('\n');
    clearTimeout(copied);text.replaceChildren();
    try{
      await navigator.clipboard.writeText(css);
      text.textContent=hasPenEdits(row)?'CSS copied. Use the desktop font for the extra pen settings.':'CSS copied.';
      copied=setTimeout(()=>text.replaceChildren(),4400);
    }catch{
      const area=make('textarea');area.readOnly=true;area.value=css;
      area.setAttribute('aria-label','Copy the tester CSS');
      text.append(area);area.focus({preventScroll:true});area.select();
      area.onblur=()=>text.replaceChildren();
    }
  };
  const instrument=$('instrument');
  // Keep keyboard focus below the sticky preview without scrolling during edits.
  tester.addEventListener('keydown',event=>{
    if(event.key!=='Tab'||event.altKey||event.ctrlKey||event.metaKey)return;
    requestAnimationFrame(()=>{
      const target=document.activeElement;
      if(!target?.closest('#tester .tester-controls'))return;
      const r=target.getBoundingClientRect(),hands=$('hands');
      const top=Math.max(instrument.getBoundingClientRect().bottom,
        getComputedStyle(hands).position==='sticky'?hands.getBoundingClientRect().bottom:0)+6;
      const bottom=innerHeight-6;
      const delta=r.top<top?r.top-top:r.bottom>bottom?r.bottom-bottom:0;
      if(delta)window.scrollBy({top:delta,behavior:'instant'});
    });
  });
  new ResizeObserver(()=>{
    tester.style.setProperty('--tester-top',instrument.offsetHeight+'px');
  }).observe(instrument);
  new ResizeObserver(()=>{
    if(!sized){state.size=initialSize();sizeRail.display()}
    paint();
  }).observe($('hands'));
}
