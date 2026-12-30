/* Eight original pieces of stationery. Coordinates are on a 1000 × 625 sheet. */
const PROMILLE_PRINTS = (() => {
  const loop = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  function type(text,x,y,size,fill,tracking=0,italic=false) {
    // Use the same optical drawing on the small card and the high-resolution print.
    return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Evenlode Reading" font-size="${size}" letter-spacing="${tracking}" font-style="${italic?'italic':'normal'}" fill="${fill}" style="font-variation-settings:&quot;opsz&quot; ${Math.min(36,size)}">${text}</text>`;
  }
  function hand(face,text,x,y,w,h,ink,extra='') {
    return `<text data-face="${face}" data-box="${[x,y,w,h].join(' ')}" font-size="100" fill="${ink}" ${extra}>${text}</text>`;
  }
  function path(d,color,weight=2,extra='') {
    return `<path fill="none" d="${d}" stroke="${color}" stroke-width="${weight}" ${extra}/>`;
  }
  function box(x,y,w,h,fill,edge='none',width=1) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${edge}" stroke-width="${width}"/>`;
  }
  function dot(x,y,r,fill,stroke='none',weight=1) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`;
  }
  function glint(x,y,r,ink) {
    return `<path transform="translate(${x} ${y}) scale(${r/20})" fill="${ink}" d="M0-24C2-5 4-2 17 0C4 2 2 5 0 24C-2 5-4 2-17 0C-4-2-2-5 0-24Z"/>`;
  }
  function rays(x,y,n,start,end,ink,weight=1,angle=360) {
    return `<g transform="translate(${x} ${y})" stroke="${ink}" stroke-width="${weight}">`+
      loop(n,i=>`<path transform="rotate(${i*angle/n})" d="M0 ${-start}V${-(i%2?end*.92:end)}"/>`)+'</g>';
  }
  function corners(motif) {
    return loop(4,i=>`<g transform="translate(${i%2?1000:0} ${i>1?625:0}) scale(${i%2?-1:1} ${i>1?-1:1})">${motif}</g>`);
  }
  function image(name,x,y,w,h) {
    return `<image href="assets/pen/${name}.svg" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  }
  const gold='#a8712b', wine='#630f29', teal='#123c3d', mint='#d8e4cb', leaf='#27472d';
  const toast = {
    id:'cheers', title:'The toast', face:'Spencerian & Flourishes',
    alt:'Cheers. To old friends and new beginnings. Two champagne coupes above a pointed-pen greeting.',
    color:wine, stock:'#fff4d9',
    draw:()=>box(25,25,950,575,'none',gold,2)+box(33,33,934,559,'none',gold)+
      corners(path('M35 112C128 110 127 8 73 20C40 28 44 81 82 69C100 63 95 39 82 43M120 33Q36 16 33 131M35 33L74 73',gold,2)+
        path('M125 33Q165 48 206 33M33 131Q48 165 33 207',gold,1.4)+dot(81,44,3,gold)+glint(112,112,13,gold)+glint(135,85,5,gold))+
      path('M141 95H385 M615 95H859',gold,1.6)+
      type('DECEMBER',263,82,21,wine,4)+type('THIRTY FIRST',737,82,21,wine,4)+
      image('coupes',406,34,188,132)+
      [[172,255,14],[213,214,7],[131,292,5],[847,363,17],[810,407,9],[890,325,5],[836,466,5]].map(c=>glint(...c,gold)).join('')+
      dot(821,326,3,gold)+dot(882,392,2.5,gold)+dot(178,190,3,gold)+dot(124,246,3,gold)+
      '<g class="toast-pen">'+hand('bold-commercial','Cheers',183,159,632,326,wine)+hand('flourishes','4',482,420,237,67,gold)+'</g>'+
      type('To old friends and new beginnings.',500,545,40,wine,.05,true)
  };
  const ticket = {
    id:'ticket',title:'The dance ticket',face:'Arris',
    alt:'Admit two to the Midnight Ball at the Grand Hotel. Dancing until dawn.',
    color:'#f6d693',stock:teal,
    draw:()=>box(21,21,958,583,'none','#e4bd7e',2)+box(29,29,942,567,'none','#e4bd7e')+
      path('M796 0V625','#e4bd7e',2,'stroke-dasharray="4 8"')+
      loop(13,i=>path(`M${44+9*i} 199Q${44+9*i} ${44+8*i} 217 ${44+8*i}M${764-9*i} 199Q${764-9*i} ${44+8*i} 591 ${44+8*i}M${44+9*i} 426Q${44+9*i} ${581-8*i} 217 ${581-8*i}M${764-9*i} 426Q${764-9*i} ${581-8*i} 591 ${581-8*i}`,'#d7af68',1.65))+
      glint(404,82,28,'#e6b968')+rays(404,82,24,28,49,'#e6b968',1.65)+
      type('GRAND HOTEL',404,180,29,'#f8d69b',7)+
      hand('arris','Midnight',72,207,665,123,'#f7ebc9')+
      hand('arris','Ball',165,339,477,103,'#f7ebc9')+
      glint(163,395,14,'#edc988')+glint(645,395,14,'#edc988')+
      type('Dancing until dawn',404,501,36,'#f6d693',0,true)+
      type('31  ·  XII',404,558,22,'#f6d693',4)+
      '<g transform="translate(888 312) rotate(90)">'+
        type('ADMIT TWO',0,12,43,'#f6d693',7)+path('M-215 -26H215 M-215 35H215','#f6d693')+
        glint(-247,0,16,'#f6d693')+glint(247,0,16,'#f6d693')+
      '</g>'+dot(797,8,20,'#e1cda8')+dot(797,617,20,'#e1cda8')
  };
  const menu = {
    id:'supper',title:'The supper menu',face:'Italic',
    alt:'Le Réveillon. Oysters on ice, roast pears, olives and almonds. Coffee at twelve.',
    color:'#20432d',stock:'#e9ebd2',
    draw:()=>box(32,32,936,561,'none',leaf,1.5)+box(39,39,922,547,'none',leaf,3)+
      image('olives',653,63,275,493)+
      type('LE RÉVEILLON',357,127,48,leaf,4)+path('M120 159H594 M121 165H595',leaf,1.2)+
      glint(351,203,10,leaf)+
      hand('italic','Oysters on ice',91,228,539,70,leaf)+
      hand('italic','Roast pears',90,315,540,68,leaf)+
      hand('italic','Olives &amp; almonds',70,404,580,65,leaf)+
      path('M215 504H499',leaf,1.3)+
      type('Coffee at twelve',357,551,32,leaf,0,true)
  };

  const tab = {
    id:'receipt',title:'The bar tab',face:'Executive',
    alt:'The Hotel Astor. Two French 75s, one ginger ale, one lost hat. Paid in full.',
    color:'#1c3866',stock:'#ffebdc',
    draw:()=>{
      const navy='#152e61',red='#b13029',ruling='#b99b8c';
      return box(42,35,916,554,'none',red,1.8)+box(49,42,902,540,'none',red,.9)+
        type('HOTEL  ASTOR',340,114,60,red,6)+type('GUEST CHECK',802,85,21,red,3)+
        type('Nº  00125',802,124,33,red,2)+
        path('M49 149H951M49 155H951M49 202H951M145 155V471M766 155V582M49 471H951M49 478H951',red,1.8)+
        type('QTY',98,187,20,red,2)+type('DESCRIPTION',452,187,20,red,3)+type('AMOUNT',856,187,20,red,2)+
        loop(3,i=>path(`M49 ${270+i*67}H951`,ruling,1.25))+
        hand('executive','2',69,202,51,57,navy)+hand('executive','French 75',175,200,460,63,navy)+
        hand('executive','24.00',781,208,150,50,navy)+hand('executive','1',74,280,47,46,navy)+
        hand('executive','Ginger ale',156,274,469,62,navy)+hand('executive','4.00',791,276,142,52,navy)+
        hand('executive','1',75,347,47,46,navy)+hand('executive','Lost hat',155,340,455,61,navy)+
        hand('executive','?',809,342,95,56,navy)+
        hand('executive','With thanks!',71,492,456,79,navy)+
        type('TOTAL',665,547,26,red,3)+hand('executive','28.00',778,492,156,74,navy)+
        '<g transform="translate(627 387) rotate(-14)" opacity=".83">'+
          box(-139,-52,278,104,'none',red,6)+box(-130,-44,260,88,'none',red,2)+
          type('PAID',0,26,75,red,10)+'</g>';
    }
  };
  const page = {
    id:'chronicle',title:'The chronicle',face:'Textura Book & Initials',
    alt:'A red N with blue penwork opens “Now the bells ring out the old year.” Seven border tiles form a vine in the opposite margin.',
    color:'#b4251f',stock:'#f9edce',
    draw:()=>{
      const red='#b83c27',blue='#2b5f97',black='#271d1b',gilt='#b47a22';
      // ss05 ends at two fixed strands. Its gilt stops travel with the letter.
      const stops=[-9.5,-6].map(x=>[-105.7,36.5].map(y=>
        `<path transform="translate(${x} ${y})" d="M-1.52 0L0-2.55 1.52 0 0 2.55Z" fill="${gilt}" stroke="${red}" stroke-width=".48"/>`
      ).join('')).join('');
      // Mirror a column of seven real Initials tiles. Very slight end overlap
      // keeps antialiasing from leaving hairline gaps at the strand joins.
      const size=189, step=size*16/45-1.35;
      const vine='_8=0=4_';
      const tiles=loop(vine.length,i=>{
        // Reflect the foot at the head for a matched pair of closed curls.
        const y=312.5+((i===0?6:i)-3)*step+size*.275;
        const flip=i===0?'transform="translate(0 625) scale(1 -1)"':'';
        return `<text data-face="initials-colour" x="98" y="${y}" font-size="${size}" fill="${blue}" ${flip}>${vine[i]}</text>`;
      });
      return box(23,23,954,579,'none',gilt,1.8)+corners(glint(23,23,13,red))+
        '<g data-fit="initial">'+hand('initials-colour','N',54,52,375,521,red,'data-feature="ss05"')+stops+'</g>'+
        '<g transform="translate(1000 0) scale(-1 1)">'+tiles+'</g>'+
        type('ANNO · MMXXVI',662,91,25,red,5)+path('M455 83H523 M797 83H865',gilt,1.6)+
        hand('textura-book','ow the bells',453,126,408,116,black)+
        hand('textura-book','ring out the',453,254,408,116,black)+
        hand('textura-book','old year.',453,382,408,111,red)+
        path('M455 538H607 M713 538H865',gilt,1.6)+
        glint(660,538,17,red)+glint(629,538,7,blue)+glint(691,538,7,blue);
    }
  };
  const charter = {
    id:'charter',title:'The decree',face:'Court',
    alt:'By order of the Court of Misrule. No vow made at midnight shall bind its maker at dawn. A red wax seal hangs from a green ribbon.',
    color:'#59251d',stock:'#f7e8be',
    draw:()=>{
      const body='#31251c',cinnabar='#912f23',gilt='#ac7833',green='#1a5041';
      const cut='data-feature="dlig ss03"';
      // The small variations around the edge recur on each imprint of the seal.
      const wax=loop(144,i=>{
        const a=i*Math.PI/72, r=133+2.5*Math.sin(9*a)+1.8*Math.cos(15*a)+1.5*Math.cos(26*a)+3.5*Math.sin(4*a);
        return (i?'L':'M')+(r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2);
      })+'Z';
      const seal=()=>{
        const relief=(ink,shine)=>
          dot(0,0,114,'none',ink,3.4)+dot(0,0,108,'none',ink,1.5)+dot(0,0,86,'none',ink,3.2)+
          loop(40,i=>'<g transform="rotate('+i*9+')">'+(i%5===0?glint(0,97,8,shine):dot(0,97,2.7,ink))+'</g>')+
          '<path fill="'+ink+'" d="M-57 -29 Q-42 -13 -32 -22 Q-21 -34 -27 -48 Q-12 -24 0 -59 Q12 -24 27 -48 Q21 -34 32 -22 Q42 -13 57 -29 L45 0 Q0 -12 -45 0Z"/>'+
          path('M-44 7 Q0 -3 44 7 M-42 14 Q0 5 42 14',ink,3.6)+glint(0,-61,11,shine)+
          dot(-58,-31,5,ink)+dot(58,-31,5,ink)+dot(27,-48,5,ink)+dot(-27,-48,5,ink)+
          loop(3,i=>glint((i-1)*29,35+(1-Math.abs(i-1))*10,i===1?20:11,ink));
        return '<g transform="translate(807 351) rotate(-9)">'+
          '<path d="'+wax+'" transform="translate(4 9)" fill="#532511" opacity=".24"/>'+
          '<path d="'+wax+'" transform="translate(0 5)" fill="#62241a"/>'+
          '<path d="'+wax+'" fill="url(#charterWax)" stroke="#7d2a1d" stroke-width="2.4"/>'+
          '<g transform="translate(-1 -2)">'+relief('#de6942','#e67c4c')+'</g>'+relief('#7b2319','#702519')+'</g>';
      };
      const stream='<path d="M-31 -8H31V576L0 549L-31 576Z" fill="'+green+'"/>'+
        path('M-24 -8V568 M24 -8V568 M-19 -8V564 M19 -8V564','#c6a35f',1.8)+
        loop(18,i=>path('M-12 '+(i*31+8)+'l12 -11 12 11 -12 11Z','#ae9757',1.35));
      const sprig='<g stroke-linecap="round">'+path('M0 0Q48 -3 107 1M0 0Q27 -9 20 -18Q14 -24 11 -18Q8 -14 16 -13M20 -2Q33 16 45 13Q54 10 47 5',cinnabar,1.8)+
        glint(66,0,8,gilt)+dot(80,0,2.7,cinnabar)+dot(113,1,2.8,gilt)+'</g>';
      return '<defs><radialGradient id="charterWax" cx=".35" cy=".28" r=".79"><stop offset="0" stop-color="#c3482b"/><stop offset=".77" stop-color="#a73423"/><stop offset="1" stop-color="#8f251a"/></radialGradient></defs>'+
        box(26,25,948,575,'none',gilt,1.5)+box(33,32,934,561,'none',cinnabar,1.35)+
        path('M57 50V575 M63 50V575',gilt,1.25)+glint(60,58,12,cinnabar)+glint(60,566,12,cinnabar)+
        type('BY ORDER OF THE',360,94,26,cinnabar,5)+
        '<g transform="translate(203 85) scale(-.85 .85)">'+sprig+'</g>'+
        '<g transform="translate(517 85) scale(.85)">'+sprig+'</g>'+
        hand('court','Court',109,115,510,178,body,cut)+
        type('OF MISRULE',363,337,28,cinnabar,6)+
        path('M115 327H225 M498 327H608',gilt,1.45)+glint(112,327,7,cinnabar)+glint(612,327,7,cinnabar)+
        hand('court','No vow made at midnight',87,363,544,68,body,cut)+
        hand('court','shall bind its maker at dawn.',87,441,544,65,body,cut)+
        path('M115 541H204 M515 541H605',gilt,1.8)+glint(105,541,7,cinnabar)+glint(615,541,7,cinnabar)+
        type('31 · XII · MMXXVI',360,550,24,cinnabar,3.6)+
        '<g transform="translate(754 0) rotate(-8)">'+stream+'</g>'+
        '<g transform="translate(863 0) rotate(9)">'+stream+'</g>'+seal();
    }
  };
  const vow = {
    id:'resolution',title:'The resolution',face:'Italic Corsiva',
    alt:'A postcard. My only resolution is to write more letters. Yours, until midnight.',
    color:'#2a4170',stock:'#f6decb',
    draw:()=>{
      const ink='#283759',red='#aa4133';
      return loop(14,i=>box(i*76,-5,28,21,i%2?red:ink,'none').replace('<rect ','<rect transform="skewX(-26)" '))+
        loop(14,i=>box(i*76,609,28,21,i%2?ink:red,'none').replace('<rect ','<rect transform="translate(295 0) skewX(-26)" '))+
        type('CORRESPONDENCE',290,83,23,ink,5)+path('M65 108H550',ink,1)+
        box(800,54,136,144,'none',red,3)+box(808,62,120,128,'none',red)+
        dot(868,117,40,'none',red,1)+rays(868,117,26,19,37,red,1.5)+glint(868,117,17,red)+
        type('POST',868,181,23,red,5)+
        '<g transform="translate(714 152) rotate(-12)" opacity=".76">'+
        dot(0,0,79,'none',ink,3.3)+dot(0,0,69,'none',ink,1.2)+
        type('31 DEC',0,-9,28,ink,1)+type('23:59',0,31,29,ink,1)+
        loop(4,i=>path(`M79 ${i*12-22}q40 -21 80 0t80 0`,ink,2))+'</g>'+
        loop(3,i=>path(`M65 ${248+i*112}H933`,'#a08472',1.4))+
        '<g transform="rotate(-4 500 312)">'+
        hand('corsiva','My only resolution',67,121,542,109,ink)+
        hand('corsiva','is to write',94,244,618,97,ink)+
        hand('corsiva','more letters.',141,332,691,114,ink)+
        hand('corsiva','Yours, until midnight.',387,488,545,82,red)+'</g>';
    }
  };
  // Each ray stops short of the inner rule, even in an unmasked SVG.
  function nightSky() {
    const count=132, x=500, y=310, inset=30;
    return '<g class="sunburst" stroke="#a27855" stroke-width="1.15">'+loop(count,i=>{
      const a=i*2*Math.PI/count, dx=Math.sin(a), dy=-Math.cos(a);
      const reach=Math.min((x-inset)/Math.abs(dx),((dy<0?y:625-y)-inset)/Math.abs(dy));
      const at=r=>(x+dx*r).toFixed(2)+' '+(y+dy*r).toFixed(2);
      const end=reach-(i%2?Math.min(13,(reach-263)*.25):0);
      return '<path d="M'+at(263)+'L'+at(end)+'"/>';
    })+'</g>';
  }
  const last = {
    id:'midnight',title:'The last page',face:'Textura Colophon',
    alt:'Finis. The last page of the old year, printed in gold under a midnight sky.',
    color:'#e1b462',stock:'#241c36',
    draw:()=>{
      const light='#f9d58a', lilac='#d3bada';
      return box(16,16,968,593,'none','#a27855',1.8)+box(22,22,956,581,'none',light,1)+
        nightSky()+
        dot(500,310,256,'none',light,1.6)+dot(500,310,246,'none',light,1)+
        loop(60,i=>`<g transform="rotate(${6*i} 500 310)">${path('M500 69V'+(i%5===0?'89':'76'),light,i%5===0?3.6:1.7)}</g>`)+
        loop(12,i=>`<g transform="rotate(${30*i} 500 310)">${glint(500,39,i%3===0?9:5,light)}</g>`)+
        dot(500,139,36,light)+dot(514,127,32,'#241c36')+glint(536,130,12,lilac)+
        glint(427,128,8,light)+glint(576,162,5,lilac)+
        hand('textura-colophon','Finis',267,204,466,189,'#ffdeb1')+
        type('THE OLD YEAR',500,460,26,light,4)+type('31 · XII',500,500,22,lilac,2,true)+
        corners(glint(58,57,14,light)+glint(118,78,6,lilac)+dot(82,40,2.5,light)+dot(44,109,3,light));
    }
  };
  return [toast,charter,ticket,menu,tab,page,vow,last];
})();
