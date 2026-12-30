/* Each word keeps its own BLAC setting when the lines reflow. The colored
   initials are shaped separately at the same setting as the rest of the word. */
(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const desk=$('pages'), leaf=$('leaf'), art=$('leaf-art'), words=$('leaf-words');
  const caption=$('word-label'), buttons=[...$('page-picker').children];
  const ids=buttons.map(b=>b.dataset.page), turn=PromillePages;
  const store=new Map();
  const quote=buttons.map(b=>b.querySelector('span').firstChild.textContent.trim());
  const hands=buttons.map(b=>b.querySelector('small').textContent.trim());
  const sheets=PromilleSheets;
  const papers={letter:'#fffae9',writ:'#f8efda',reply:'#e3ebde',parable:'#f2e7ce'};
  const colors={letter:'#19375d',writ:'#2b211d',reply:'#17483e',parable:'#2a1e16'};
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const star=(x,y,r,c)=>`<path fill="${c}" transform="translate(${x} ${y}) scale(${r/12})" d="M0-12Q1.3-1.6 9 0Q1.3 1.6 0 12Q-1.3 1.6-9 0Q-1.3-1.6 0-12"/>`;
  const type=(s,x,y,size,tracking,fill,italic=false)=>`<text font-family="Evenlode Reading" font-size="${size}" letter-spacing="${tracking}" font-style="${italic?'italic':'normal'}" text-anchor="middle" fill="${fill}" x="${x}" y="${y}" style="font-variation-settings:'opsz' 22">${s}</text>`;

  // Letterhead engraved in two inks. Windows, string courses and cast shadows.
  function hotel() {
    const brass='#93642e', ink='#25456a';
    function bay(x,y,w,columns,stories,roof) {
      const top=y-(roof?10:3);
      const steps=repeat(stories,i=>`<g transform="translate(${x} ${y+4+i*9})">${repeat(columns,j=>{
        const dx=3+(w-6)/columns*(j+.5);
        return `<path d="M${dx-2.5} 5V0h5v5M${dx-.8} 5V.8h2v4M${dx-3} 5.5h6" stroke-width=".9"/>`;
      })}</g>`);
      const dormers=roof?repeat(columns,i=>`<path d="M${x+3+(w-6)/columns*(i+.5)-2.4} ${y-2}v-5l2.4-2 2.4 2v5Z" fill="#fff8e1"/>`):'';
      return `<g><path d="M${x} 87V${y}l5 ${top-y}h${w-10}l5 ${y-top}V87" fill="#fdf2d7"/>
        <path d="M${x-1} ${y-1}h${w+2}m-1 2h-${w}m0 ${9*stories+1}h${w}M${x+2} ${y}V87M${x+w-2} ${y}V87" stroke-width="1.6"/>
        ${steps}${dormers}</g>`;
    }
    const half=`<path d="M34 76l-14 4-28 3H-106M40 31H89m-35 3h25m9-7h10M-115 88h112M-110 91h85M-83 94h34" stroke-width=".85"/>
      ${bay(-99,48,83,9,4,true)}${bay(-101,40,28,3,5,true)}
      ${bay(-47,41,33,3,5,true)}
      <path d="M-88 30V16l11 2-11 4M-32 31V20M-33 21l9 1-8 3" stroke-width=".85"/>
      <path d="M-104 83l-6-6-4 1-3-4 2-1-5-5 5-1-2-5 6-1 1-3 7 5 4-1 2 6-2 5 2 2-5 4Z" fill="#f9efd4"/>
      <path d="M-105 87l-1-18m0 10-6-7m6 3 5-4m-8-3-5-3m10 3 3-3"/>
      <path d="M-142 86h25m-11 3h20M-120 80h-9m-4-13h-8M-78 23h14m3 0h7" stroke-width=".8"/>`;
    return `<g transform="translate(0 29)"><g transform="translate(500 4)" stroke="${ink}" stroke-width="1.05" fill="none">
      ${half}<g transform="scale(-1 1)">${half}</g>
      ${bay(-19,35,38,4,5,true)}
      <path d="M-16 34L0 24l16 10ZM-7 88V77a7 7 0 1 1 14 0v11M0 24V6l13 2-13 5" fill="#fff2da"/>
      <path d="M-22 35H22M-18 68H18M-10 87V74M10 87V74M-24 90H24" stroke-width="1.65"/>
      <path d="M-12 68l12-5 12 5Z" fill="#fff2da"/></g>
      ${type('HOTEL ASTOR',502,143,36,5,ink)}
      ${type('NEW YORK',502,173,18,5,ink)}
      ${type('Room 712',202,132,22,.5,brass,true)}
      ${type('31 December',798,132,22,.5,brass,true)}
      <path d="M86 147h222M692 147h222M86 151h185M729 151h185" stroke="${brass}"/>
      ${star(318,147,9,brass)+star(682,147,9,brass)}</g>`;
  }

  // A silk topper, sketched by the recipient of the letter.
  function hat() {
    const pen='#144138', red='#9c2928', gilt='#956126';
    const side=`<path d="M83 140h176c92 0 64-42 35-30-15 6-8 26 11 17 10-5 14-18 30-15 21 3 23 39 55 20M236 146c101 14 76-66 125-33m-36 15c15 12 31 16 48 11" stroke="${pen}" fill="none" stroke-width="1.45"/>
      <path d="M331 111q4-19 27-19-6 17-27 19m-18 27q18 18 42 12-19-12-42-12" fill="${pen}"/>${star(383,112,10,gilt)}`;
    return `${side}<g transform="translate(1000 0) scale(-1 1)">${side}</g>
      ${type('1 January',182,123,24,.4,pen,true)}${type('12.15 a.m.',815,123,24,.4,pen,true)}
      <g transform="translate(499 100) rotate(-9)" stroke-linejoin="round" stroke-linecap="round" stroke="${pen}" stroke-width="2.4" fill="none">
        <path d="M-94 28Q-66 15-39 22C21 26 64 17 92 8 109 3 115 16 99 28Q75 45 10 57C-30 63-83 58-98 46Q-110 34-94 28Z" fill="#ebe6c8"/>
        <path d="M-99 35Q-87 47-24 50Q28 52 78 30Q98 21 105 12M-90 30Q-71 25-56 25M-86 33Q-72 30-66 31M-63 53L-21 55" stroke-width="1.35"/>
        <path d="M-61-51C-57-68 50-67 62-52Q55-14 59 28Q9 56-57 32Q-53-15-61-51" fill="#225247"/>
        <path d="M-50-48Q-8-36 55-48L52-39Q10-27-51-40Z" fill="#2e5c4f"/>
        ${repeat(39,i=>`<path d="M${-57+i*3} ${-45+9*Math.sin(i/38*3.14)}q${4-i*.21} 24 ${3-i*.15} 53" opacity="${.14+.38*Math.pow(Math.sin(.16*i),4)}" stroke="#f4dca6" stroke-width=".9"/>`)}
        <path d="M-57 12Q5 33 58 7L59 28Q5 54-57 32Z" fill="${red}"/>
        <path d="M-56 17Q1 38 57 12M-56 28Q5 48 57 24" stroke="#f2cda5" stroke-width="1"/>
        <path d="M-60-51C-52-34 45-35 62-52C50-67-53-69-60-51Z" fill="#3f7769"/>
        <path d="M-55-52Q-38-61 20-60M-46-52Q-30-57-12-56" stroke="#f7e2ac" stroke-width="1.15"/>
        <path d="M-52 11l18 10 13-4-3 17-12-8-15 1Z" fill="${red}"/>
      </g>${star(590,48,11,gilt)}${star(405,84,6,gilt)}${star(613,69,5,gilt)}`;
  }

  const rubrics=['#b83c27','#2b5f97'];
  function illumination(box,special,list) {
    const {h,marks,sz,rules:[left,right,lines],fillers}=box;
    const ruling=`M${left} 0V${h}M${right} 0V${h}`+lines.map(y=>`M${left} ${y}H${right}`).join('');
    const glyph=(tag,x,y,s,blue)=>special[tag].layers.map(([palette,d])=>
      `<path transform="translate(${x} ${y}) scale(${s} ${-s})" fill="${rubrics[palette^blue]}" d="${d}"/>`
    ).join('');
    // The initials have separate letter, counter, penwork and ink layers.
    const initials=marks.map(([tag,x,y,s,blue,index])=>{
      const data=index===null?'':` data-word-index="${index}" data-blac="${PromilleScale.dial(list[index].level)}"`;
      return `<g data-glyph="${tag}"${data}>${glyph(tag,x,y,s,blue)}</g>`;
    }).join('');
    // Set an em dash and a tilde in alternating strokes from Textura Book.
    // Their outlines use the exact BLAC of the word finishing this verse.
    function line(tag,row,x,y,colour) {
      const {after,level,ink,sets}=special[tag][row];
      const [scale,strokes]=sets[box.w];
      const paths=strokes.map(([i,dx,dy])=>
        `<path transform="translate(${dx} ${dy}) scale(${scale})" fill="${rubrics[colour]}" d="${ink[i]}"/>`
      ).join('');
      return `<g data-glyph="${tag}" data-after="${after}" data-blac="${PromilleScale.dial(level)}" transform="translate(${x} ${y}) scale(${sz/1000} ${-sz/1000})">${paths}</g>`;
    }
    return `<path d="${ruling}" stroke="#9c592d" stroke-width=".94" opacity=".24"/>`+
      initials+fillers.map(([x,y],i)=>line('dash',i,x,y,1)+line('wave',i,x,y,0)).join('');
  }
  // A mock chancery writ. Two pans hold a hat and a glass, and a folded
  // foot of parchment carries a pendant seal. All contours are original.
  function writ(box,crease) {
    const {w,h}=box, k=w/1000, H=h/k;
    const ink='#593425', gold='#a66d29', red='#942d2d', pale='#fff2cf';
    const mirror=s=>s+'<g transform="translate(1000) scale(-1 1)">'+s+'</g>';
    const petals=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/12})" fill="${gold}">
      ${repeat(6,i=>`<path transform="rotate(${60*i})" d="M0-1.8C-10-9 3-18 4-9Q5-5 0-1.8Z"/>`)}
      <circle r="4.2" fill="${pale}"/><circle r="2.6" fill="${red}"/></g>`;
    // A swelling quill line with a fine crossing stroke.
    const swash=`<path d="M0 0C65 4 119-11 151-24S204-27 199-16C193 1 151 11 140 0C126-12 148-29 170-26C219-20 219 19 246 11C261 7 258-11 246-10Q239-10 235-5" fill="none" stroke="${red}" stroke-width="1.6"/>
      <path d="M0 0C65 3 112-8 151-24Q89 7 0 0M170-26C217-23 221 20 246 11C220 25 209-17 170-26" fill="${red}"/>
      <path d="M-7 5Q74 11 126-6C168-19 196-28 220-21C250-13 247 20 271 15C291 10 291-17 278-18Q269-19 268-10M22-4Q78-3 113-14M104 6Q155-5 175 7C197 21 176 38 160 26Q151 20 157 13" stroke="${gold}" fill="none" stroke-width="1.25"/>
      <path d="M220-21Q236-25 244-38Q240-20 220-21M181 8Q196 6 207 15Q195 18 181 8M137 0Q123-2 116-17Q130-15 137 0" fill="${gold}"/>
      <circle cx="278" cy="-18" r="3.8" fill="${gold}"/>`;
    const side=`<g transform="translate(83 107)">${swash}</g>
      <path d="M88 117Q164 126 201 110M66 107h8M342 129q17 5 28-6" fill="none" stroke="${gold}" stroke-width="1.3"/>
      ${star(84,107,7,red)}${petals(359,117,7)}`;
    const pan=(x,y,object)=>`<g transform="translate(${x} ${y})">
      <g fill="none" stroke="${ink}" stroke-width="1.55">
        <circle r="4" fill="${pale}"/><path d="M0 4L-39 69M0 4L39 69M0 4L-3 61" />
      </g>${object}
      <path d="M-41 68Q1 73 41 68Q0 99-41 68Z" fill="${gold}" stroke="${ink}" stroke-width="1.75"/>
      <path d="M-32 72Q0 79 32 72M-27 75Q0 84 22 76" fill="none" stroke="${pale}" stroke-width="1.55"/>
      ${repeat(7,i=>`<path d="M${-18+i*6} 73l-5 ${~~(7-1.35*Math.abs(i-3))}" stroke="${ink}" stroke-width=".9"/>`)}
    </g>`;
    const crown=`<g transform="translate(0 62) rotate(-9)">
      <path fill="${ink}" d="M-16-23Q-1-28 17-23L15-1Q30-6 28-1C27 7-28 8-29 0Q-29-5-15-3Z"/>
      <path fill="${red}" d="M-15-9Q0-5 15-9V-3Q0 2-15-3Z"/>
      <path d="M-14-22Q-1-18 15-22M-11-18L-10-10M-26 0Q0 6 24-1M-15-4Q-2 2 14-4" stroke="${pale}" fill="none" stroke-width="1.1"/>
    </g>`;
    const cup=`<path d="M-14 32Q-14 48 0 49Q14 48 14 32ZM0 49V62L-11 66H11L0 62" fill="${pale}" stroke="${ink}" stroke-width="1.8"/>
      <path d="M-12 36H12Q1 60-12 36" fill="${red}"/><path d="M-14 32Q1 26 14 32M-8 34l5 11" fill="none" stroke="${gold}" stroke-width="1.45"/>`;
    const scales=`<g transform="translate(0 7)">
      <g fill="none" stroke="${ink}" stroke-width="1.9" stroke-linejoin="round">
        <path d="M493 127L497 56H503L507 127L522 138H478Z" fill="${gold}"/>
        <path d="M499 61L497 126M499 129L489 135" stroke="${pale}" stroke-width="2.6"/>
        <path d="M482 135H518M476 139H524M469 143H531M489 127H511M492 123H508"/>
        <path d="M500 17Q493 31 500 36Q507 31 500 17ZM500 34V47" fill="${gold}"/>
        <path d="M412 49Q431 39 461 48Q488 55 500 39Q512 57 544 55Q574 51 588 63L588 67Q573 58 546 61Q516 66 500 54Q486 63 458 54Q432 44 412 53Z" fill="${gold}"/>
        <circle cx="500" cy="50" r="7" fill="${pale}"/><circle cx="500" cy="50" r="2.8" fill="${red}"/>
      </g>
      ${pan(412,52,crown)}${pan(588,66,cup)}
      ${star(455,79,6,gold)}${star(545,90,6,gold)}
    </g>`;
    const edges=`<g stroke="${gold}" fill="none">
      <path d="M84 34H43V${H-200}M43 74Q82 62 73 33M53 85V${H-220}" stroke-width="1.15" opacity=".68"/>
      <path d="M43 79V110M43 44Q57 50 54 64M44 48Q62 46 73 33" stroke-width="2"/>
      <path d="M41 ${H-213}l-5-8 7-14 7 14-6 8Z" fill="${gold}"/></g>
      ${petals(43,34,9)}${star(54,66,6,red)}`;
    const heading=`<g stroke-linecap="round" stroke-linejoin="round">
      ${mirror(edges+side)}
      ${scales}
      ${type('HOTEL ASTOR',191,64,21,3.2,ink)}
      ${type('31 DECEMBER',809,64,21,3.2,ink)}
      ${mirror(`<path d="M78 289H473M135 294H439" stroke="${gold}" fill="none" stroke-width="1.25"/>
          <path d="M98 226l-10-9 10-10 10 10Z" fill="${gold}"/>${star(98,217,6,pale)}${star(466,289,6,red)}`)}
      ${petals(500,289,10)}</g>`;
    const rim=repeat(72,i=>{
      const a=2*Math.PI*i/72, r=86+2*Math.sin(7*a)+2.3*Math.cos(3*a)+1.45*Math.sin(11*a)+1.8*Math.cos(16*a);
      return (i?'L':'M')+(r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2);
    })+'Z';
    const stamp=`<g transform="translate(500 -108) rotate(-8)">
      <defs><linearGradient id="seal-red" x1="0" y1="0" x2=".56" y2="1">
        <stop stop-color="#d45938"/><stop offset=".18" stop-color="#a8241d"/><stop offset=".52" stop-color="#861411"/>
        <stop offset=".86" stop-color="#a62114"/><stop offset="1" stop-color="#631210"/></linearGradient>
        <radialGradient id="seal-intaglio" cx=".62" cy=".67" r=".71">
          <stop stop-color="#c5321c"/><stop offset=".77" stop-color="#a62213"/><stop offset=".98" stop-color="#721417"/></radialGradient></defs>
      <path d="${rim}" transform="translate(4 6)" fill="#553016" opacity=".16"/>
      <path d="${rim}" transform="translate(1 2.5)" fill="#591111"/>
      <path d="${rim}" fill="url(#seal-red)" stroke="#751115" stroke-width="1.3"/>
      <circle r="72.5" fill="url(#seal-intaglio)" stroke="#d45133" stroke-width="3"/>
      <circle r="69.5" fill="none" stroke="#650d0e" stroke-width="2.5"/>
      ${repeat(44,i=>`<g transform="rotate(${i*(360/44)}) translate(0 61)"><circle r="3.55" fill="#730d0d"/><circle cy="-.65" r="2.4" fill="#d35032"/></g>`)}
      <circle r="53" fill="none" stroke="#e25b39" stroke-width="1.8"/>
      <circle r="50.5" fill="none" stroke="#73100e" stroke-width="2.3"/>
      <g stroke-linejoin="round">
        <path d="M-26-23Q0-31 26-23L23 12C50 6 48 20 20 24Q-14 29-33 20Q-59 5-23 12Z" fill="#c23b26" stroke="#701011" stroke-width="3.8"/>
        <path d="M-26-23Q1-17 26-23M-23 4Q0 10 23 4M-23 12Q0 19 23 12M-39 14Q-10 28 37 15" stroke="#7c1311" fill="none" stroke-width="2.6"/>
        <path d="M-24-23Q-3-30 25-24M-21-17L-19 2M-23 6Q-1 12 23 6M-24 15Q0 21 23 15M-36 18Q-14 29 29 22" stroke="#f4774b" fill="none" stroke-width="2.3"/>
        ${star(0,-37,6,'#ec7045')}${star(-15,-35,3,'#ec7045')}${star(15,-35,3,'#ec7045')}
        <path d="M-14 33Q5 39 14 33M-15 34Q2 43 14 34" stroke="#791213" fill="none" stroke-width="1.9"/>
      </g></g>`;
    const tag=`<path stroke="${ink}" d="M377-220H424" stroke-width="3"/>
      <path d="M387-219Q451-161 484-150L458-130Q414-157 387-219Z" fill="#a62c28" stroke="#601e1a" stroke-width="2"/>
      <path d="M391-216Q430-169 469-145M395-210Q421-168 463-142" fill="none" stroke="#e9b45d" stroke-width="2.4"/>`;
    const foot=`<g transform="translate(0 ${H})">
      <path d="M0-155H1000V0H0Z" fill="#b88a4c" opacity=".065"/>
      <path d="M0-155H1000" stroke="#87522f" opacity=".24" stroke-width="1.7"/>
      <path d="M0-153H1000" stroke="#fff" opacity=".64" stroke-width="2.4"/>
      ${mirror(tag)}
      ${mirror(`<g transform="translate(65 -180) scale(1.045 .94)">${swash}</g>
        <path d="M88-98H356M126-92H318" fill="none" stroke="${gold}" stroke-width="1.25"/>
        ${petals(369,-97,7)}${star(71,-97,10,red)}`)}
      ${type('Given under seal',217,-115,30,.5,ink,true)}
      ${type('No. 712',783,-115,30,.5,ink,true)}
      ${stamp}
    </g>`;
    return crease(h*.345,-.3)+crease(h*.67,.21)+
      `<g transform="scale(${k})">${heading}${foot}</g>`;
  }

  function stationery(j,box,special,list) {
    const {w,h}=box, id=ids[j], letter=id==='letter';
    const texture=papers[id];
    const tint={letter:'#b78047',writ:'#986230',reply:'#4d7862',parable:'#ad702f'}[id];
    const light=`<linearGradient id="leaf-wash" x2=".93" y2=".23">
      <stop stop-color="${tint}" stop-opacity=".16"/><stop offset=".04" stop-color="${tint}" stop-opacity=".04"/>
      <stop offset=".59" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="${tint}" stop-opacity=".08"/></linearGradient>`;
    const fold=`<linearGradient id="leaf-fold" x2="0" y2="1">
      <stop offset="0" stop-color="#7e5c37" stop-opacity="0"/><stop offset=".48" stop-color="#7e5c37" stop-opacity=".055"/>
      <stop offset=".497" stop-color="#725941" stop-opacity=".115"/><stop offset=".518" stop-color="#fff" stop-opacity=".36"/>
      <stop offset=".63" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    const crease=(y,angle)=>`<rect width="${w*1.08}" height="${w*.10}" x="${-w*.04}" y="${y-w*.05}" transform="rotate(${angle} ${w/2} ${y})" fill="url(#leaf-fold)"/>`;
    // A few small flecks of rag paper. No variation between screen and export.
    let seed=42851;
    const noise=()=>((seed=seed*16807%2147483647)/2147483647);
    return `<defs>${light}${fold}</defs>
      <rect width="100%" height="100%" fill="${texture}"/>
      <rect width="100%" height="100%" fill="url(#leaf-wash)"/>
      <g fill="${tint}">${repeat(id==='parable'||id==='writ'?230:70,()=>`<ellipse opacity="${(.05+noise()*.19).toFixed(2)}" cx="${Math.round(noise()*w)}" cy="${Math.round(noise()*h)}" rx="${(.3+noise()*1.8).toFixed(1)}" ry="${(.2+noise()).toFixed(1)}"/>`)}</g>
      ${id==='parable'?illumination(box,special,list):id==='writ'?writ(box,crease):crease(h*.335,-.38)+crease(h*.675,.21)+`<g transform="scale(${w/1000})">${letter?hotel():hat()}</g>`}`;
  }
  function story(j) {
    const data=PROMILLE_LEAVES[ids[j]];
    const list=[];
    data.copy.forEach(([face,text])=>{
      text.split(' ').forEach(word=>list.push({face,word,level:data.settings[list.length]}));
    });
    return {data,list};
  }
  function drawing(j,box,list,print) {
    const paths=print.paths||print;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox',`0 0 ${box.w} ${box.h}`);
    svg.innerHTML=stationery(j,box,print.special,list);
    box.xy.forEach(([x,y,,,,,size=box.sz],i)=>{
      const scale=size/(ids[j]==='letter'?1500:1000);
      const {face,level}=list[i];
      const path=document.createElementNS(svg.namespaceURI,'path');
      const color=face==='initials-colour'?rubrics[1]:
        face==='court' && i<3?'#8b2024':colors[ids[j]];
      path.setAttribute('transform',`translate(${x} ${y}) scale(${scale} ${-scale})`);
      path.setAttribute('fill',color);
      path.setAttribute('d',paths[i]);
      path.dataset.level=PromilleScale.dial(level);
      path.dataset.face=face;
      svg.append(path);
    });
    return svg;
  }
  function ink(id) {
    if (store.has(id)) return store.get(id);
    const src='assets/pages/'+id+'.json?v=1002';
    const request=fetch(src).then(response=>{
      if(!response.ok) throw Error('Unavailable print');
      return response.json();
    }).then(print=>{
      const paths=id==='parable'?print.paths:print;
      if (!Array.isArray(paths)||paths.length!==PROMILLE_LEAVES[id].settings.length)
        throw Error('Incomplete print');
      return print;
    }).catch(error=>{store.delete(id);throw error;});
    store.set(id,request);
    return request;
  }

  // These transparent impressions were made with Promille Ink from the
  // very same paths as the screen and print. One per page and measure.
  // Keep the vector hand visible until its matching image is decoded.
  const texture=$('page-ink');
  let textured=true, layer=null, settleInk;
  function inkSwitch(state) {
    const retry=state==='failed';
    texture.setAttribute('aria-checked',String(textured&&!retry));
    texture.setAttribute('aria-busy',String(state==='pending'));
    texture.querySelector('span').textContent=retry?'Retry ink':'Ink texture';
    texture.title=retry?'Showing plain lettering. Retry the ink filter.':'Compare the lettering before and after the ink filter';
  }
  const inkRequest=new Map();
  async function impression(id,box) {
    const file='assets/pages/ink/'+id+'-'+box.w+'.webp?v=paper1';
    const url=inkRequest.get(file)||file;
    try{
      return await decodeInk(url,box);
    }catch(error){
      // Retry independently of a stale or corrupt image in the decode cache.
      inkRequest.set(file,file+'&retry='+Date.now());
      throw error;
    }
  }
  async function decodeInk(url,box) {
    const image=new Image();
    image.alt='';
    image.draggable=false;
    image.decoding='async';
    if(image.decode){
      image.src=url;
      await image.decode();
    }else{
      await new Promise((resolve,reject)=>{
        image.onload=resolve;
        image.onerror=reject;
        image.src=url;
      });
    }
    if(image.naturalWidth!==2*box.w||image.naturalHeight!==2*box.h)
      throw Error('Unexpected page size');
    return image;
  }
  function proofInk(sheet) {
    clearTimeout(settleInk);
    art.removeAttribute('data-ink');
    if(!sheet||!textured){
      inkSwitch('idle');
      return;
    }
    const show=()=>{
      if(layer!==sheet||!textured||sheet.status!=='ready')return;
      if(!sheet.image.isConnected)art.append(sheet.image);
      art.dataset.ink='ready';
      inkSwitch('ready');
    };
    if(sheet.status==='ready'){show();return;}
    inkSwitch('pending');
    if(sheet.status==='pending')return;
    // Skip superseded requests when turning pages or crossing a breakpoint.
    settleInk=setTimeout(async()=>{
      if(layer!==sheet||!textured)return;
      sheet.status='pending';
      try{
        sheet.image=await impression(sheet.id,sheet.box);
        sheet.status='ready';
        show();
      }catch{
        sheet.status='failed';
        if(layer===sheet&&textured)inkSwitch('failed');
      }
    },80);
  }
  texture.onclick=()=>{
    textured=texture.getAttribute('aria-checked')!=='true';
    proofInk(layer);
  };
  function sheetInk(svg){
    return svg.querySelectorAll(':scope > path[data-level],:scope > g[data-glyph]');
  }

  const fromHash=()=>ids.indexOf(location.hash.slice(1));
  let current=Math.max(0,fromHash()), measured=-1, selected=-1, token=0, near=false;
  let keyboardWord=false, mouseX, mouseY;
  let sample=story(current), ready=false, saving=false;
  const format=PromilleScale.label;
  const measure=()=>leaf.clientWidth>=670?0:leaf.clientWidth>=455?1:2;
  const dims=()=>sample.data.layouts[measured];
  function clearWord() {
    words.children[selected]?.setAttribute('aria-selected','false');
    words.removeAttribute('aria-activedescendant');
    caption.hidden=true;
    selected=-1;
  }
  function point(i,keyboard=false) {
    if (!ready || !words.children[i] || (selected===i && !keyboard))return;
    clearWord();
    const el=words.children[i],item=sample.list[i];
    selected=i;
    keyboardWord=keyboard;
    words.setAttribute('aria-activedescendant',el.id);
    el.setAttribute('aria-selected','true');
    if(keyboard)el.scrollIntoView({block:'nearest',inline:'nearest'});
    caption.firstElementChild.textContent=item.word;
    caption.lastElementChild.textContent=format(item.level);
    caption.hidden=false;
    placeLabel(el);
  }
  function placeLabel(el) {
    const screen=window.visualViewport;
    const rect=leaf.getBoundingClientRect();
    const x=el.offsetLeft+(el.offsetWidth-caption.offsetWidth)/2;
    const above=el.offsetTop-caption.offsetHeight-8;
    const below=el.offsetTop+el.offsetHeight+8;
    let left=4, right=leaf.clientWidth-4, top=$('instrument').getBoundingClientRect().bottom+6;
    // At pinch zoom only a slice of the sheet may fit the screen.
    if(screen?.scale>1){
      const start=Math.max(left,screen.offsetLeft-rect.left+4);
      const end=Math.min(right,screen.offsetLeft+screen.width-rect.left-4);
      if(end-start>=caption.offsetWidth){left=start;right=end;}
      top=Math.max(top,screen.offsetTop+4);
    }
    caption.style.left=Math.max(left,Math.min(right-caption.offsetWidth,x))+'px';
    caption.style.top=(rect.top+above>=top?above:below)+'px';
  }
  function followZoom() {
    if(selected>=0&&!caption.hidden&&words.children[selected])placeLabel(words.children[selected]);
  }
  window.visualViewport?.addEventListener('resize',followZoom);
  window.visualViewport?.addEventListener('scroll',followZoom);
  function options(box,list) {
    const frag=document.createDocumentFragment();
    const capitals=new Set(box.marks?.map(m=>m[5]));
    box.xy.forEach(([,,l,t,r,b],i)=>{
      const option=document.createElement('span');
      const {level,word,face}=list[i];
      option.id='leaf-word-'+i;
      option.setAttribute('role','option');
      const name=sheets.family(face)+(capitals.has(i)&&i?' with Textura Initials':'');
      option.setAttribute('aria-label',word+' · '+format(level)+' · '+name);
      option.setAttribute('aria-selected','false');
      option.style.left=(l-2)/box.w*100+'%';
      option.style.width=(r-l+4)/box.w*100+'%';
      option.style.top=(t-3)/box.h*100+'%';
      option.style.height=(b-t+6)/box.h*100+'%';
      option.dataset.index=i;
      frag.append(option);
      if (box.extra?.[i]) {
        // The large A and H belong to their words. Keep a separate hit area
        // for each so the space over the following lines stays selectable.
        const [x0,y0,x1,y1]=box.extra[i];
        const hit=document.createElement('i');
        hit.style.cssText=`position:absolute;left:${(x0-l)/(r-l+4)*100}%;top:${(y0-t)/(b-t+6)*100}%;width:${(x1-x0+4)/(r-l+4)*100}%;height:${(y1-y0+6)/(b-t+6)*100}%`;
        hit.dataset.index=i;
        option.append(hit);
      }
    });
    return frag;
  }
  function setMeasure() {
    measured=measure();
    const box=dims();
    leaf.style.aspectRatio=box.w+' / '+box.h;
    leaf.style.backgroundColor=papers[ids[current]];
  }
  function updateSave() {
    $('save-page').textContent=saving?'Saving…':'Save PNG';
    $('save-page').disabled=saving||!ready;
  }
  async function present() {
    clearWord();
    const n=++token, j=current, id=ids[j], box=dims(), msg=$('leaf-load');
    ready=false;
    words.replaceChildren();
    words.hidden=true;
    words.tabIndex=-1;
    words.setAttribute('aria-label',id==='parable'?'The book of the hat, word by word':quote[j]+' word by word');
    updateSave();
    layer=null;
    proofInk(null);
    art.replaceChildren();
    msg.textContent='Opening '+quote[j].toLowerCase()+'…';
    msg.hidden=false;
    if (!near)return;
    try {
      const paths=await ink(id);
      if(n!==token)return;
      art.append(drawing(j,box,sample.list,paths));
      layer={id,box,status:'idle'};
      proofInk(layer);
      words.append(options(box,sample.list));
      words.hidden=false;
      ready=true;
      updateSave();
      words.tabIndex=0;
      msg.hidden=true;
      if (document.activeElement===words && words.matches(':focus-visible'))point(0);
    }catch(error) {
      if (n!==token)return;
      msg.textContent='The writing could not be loaded.';
      const retry=document.createElement('button');
      retry.textContent='Try again';
      retry.onclick=present;
      msg.append(retry);
    }
  }
  function selectSign(){PromilleSign.select(ids[current]==='parable'?'textura-book':sample.list[0].face)}
  function select(j,remember=false,returnToTop=false) {
    current=turn.wrap(j,buttons.length);
    sample=story(current);
    if(remember||fromHash()>=0)selectSign();
    if (remember && (fromHash()>=0 || location.hash==='#pages')) {
      history.replaceState(history.state,'',location.pathname+location.search+'#'+ids[current]);
    }
    buttons.forEach((b,i)=>{
      b.tabIndex=i===current?0:-1;
      b.setAttribute('aria-pressed',String(i===current));
    });
    $('leaf-title').textContent=quote[current];
    $('leaf-face').textContent=hands[current];
    setMeasure();
    present();
    if(returnToTop && leaf.getBoundingClientRect().top<$('instrument').clientHeight)
      leaf.scrollIntoView({block:'start'});
  }
  const settle=turn.browse($('leaf-surface'),step=>select(current+step,true),leaf);
  function step(d) {
    if (!d) return selectSign();
    select(current+d,true,true);
    settle(Math.sign(d));
  }
  buttons.forEach((b,i)=>{
    b.onclick=()=>step(i-current);
    b.onkeydown=e=>{
      let next=turn.keyIndex(e.key,current,buttons.length);
      if(e.key==='ArrowDown'||e.key==='ArrowUp')next=turn.wrap(current+(e.key==='ArrowDown'?1:-1),buttons.length);
      if(next<0)return;
      e.preventDefault();
      step(next-current);
      buttons[current].focus({preventScroll:true});
    };
  });
  $('page-next').onclick=()=>step(1);
  $('page-back').onclick=()=>step(-1);
  words.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||e.buttons)return;
    // A keyboard scroll can generate a pointer event over a different word
    // without the mouse moving. Only real movement should resume hovering.
    const moved=mouseX!==undefined && (e.clientX!==mouseX||e.clientY!==mouseY);
    mouseX=e.clientX;
    mouseY=e.clientY;
    if (keyboardWord && !moved)return;
    keyboardWord=false;
    if (e.target.dataset.index===undefined)clearWord();
    else point(+e.target.dataset.index);
  });
  words.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!keyboardWord)clearWord();});
  words.addEventListener('click',e=>{
    if (e.target.dataset.index!==undefined)point(+e.target.dataset.index);
    else clearWord();
  });
  words.onfocus=()=>{if(words.matches(':focus-visible'))point(0,true)};
  words.onblur=clearWord;
  words.onkeydown=e=>{
    const max=sample.list.length-1;
    const keys={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1};
    if(e.key==='Escape'){clearWord();return;}
    const next=e.key==='Home'?0:e.key==='End'?max:Object.hasOwn(keys,e.key)?selected+keys[e.key]:null;
    if(next===null)return;
    e.preventDefault();
    point(Math.min(max,Math.max(0,next)),true);
  };
  $('read-page').onclick=()=>{
    const text=$('page-text'), story=sample.data.copy.map(([,p])=>p);
    $('transcript-title').textContent=quote[current];
    if(ids[current]==='parable')story.splice(0,2,story.slice(0,2).join(' '));
    text.replaceChildren(...story.map(s=>{
      const p=document.createElement('p');p.textContent=s;return p;
    }));
    $('transcript').showModal();
  };
  $('save-page').onclick=async()=>{
    const j=current, id=ids[j], {data,list}=sample, box=data.layouts[0];
    const status=$('page-status');
    // Export the standard 2,000-pixel print composition, even on a phone.
    // Snapshot the selected letter and treatment before any await.
    const chosen=layer, useInk=textured&&chosen?.status!=='failed';
    saving=true;
    updateSave();
    status.className='sr';
    status.textContent='Preparing '+quote[j].toLowerCase()+'.';
    try {
      const svg=drawing(j,box,list,await ink(id));
      let filtered;
      if(useInk){
        try{
          filtered=chosen?.id===id&&chosen.box===box&&chosen.status==='ready'
            ?chosen.image:await impression(id,box);
        }catch{
          // The ready-to-print pen paths also work offline.
        }
      }
      if(filtered)for(const node of sheetInk(svg))node.remove();
      const surface=await sheets.render(svg,id==='parable'?[]:['Roman','Italic'],2*box.w,2*box.h);
      if(filtered)surface.getContext('2d').drawImage(filtered,0,0);
      await sheets.save(surface,id);
      status.textContent='Saved '+quote[j].toLowerCase()+'.';
      if(useInk&&!filtered){
        status.className='print-warning';
        status.textContent='Saved the plain lettering. The ink texture could not be loaded.';
      }
    } catch {
      status.className='print-warning';
      status.textContent='Could not save the page. Check your connection and try again.';
    } finally {
      saving=false;
      updateSave();
    }
  };
  addEventListener('hashchange',()=>{
    const dest=fromHash();
    if (dest>=0 && current!==dest)select(dest);
  });
  new ResizeObserver(()=>{
    if(measure()!==measured){setMeasure();present();}
    else if(selected>=0)clearWord();
  }).observe(leaf);
  near=fromHash()>=0||location.hash==='#pages'||!('IntersectionObserver' in window);
  select(current);
  if (!near) {
    const observe=new IntersectionObserver(entries=>{
      if(!entries[entries.length-1].isIntersecting)return;
      near=true;
      observe.disconnect();
      present();
    },{rootMargin:'350px 0px'});
    observe.observe(desk);
  }
})();
