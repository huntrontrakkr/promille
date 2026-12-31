(()=>{
 const $=id=>document.getElementById(id);
 const film=$('film'),play=$('play'),view=$('light'),pan=$('pan'),plate=$('plate'),zoom=$('zoom');
 const sheets=[...document.querySelectorAll('.sheet')], status=$('loadstate');
 let current=0,origin=0,turn=0;
 film.controls=false;play.hidden=false;
 film.addEventListener('error',()=>{play.hidden=true;film.controls=true});
 play.addEventListener('click',()=>{
   film.muted=false;
   film.controls=true;
   play.hidden=true;
   let run=film.play();
   if(run)run.catch(()=>{film.controls=true;play.hidden=true});
 });
 film.addEventListener('play',()=>{play.hidden=true;film.controls=true});
 film.addEventListener('ended',()=>{film.controls=false;play.hidden=false;play.querySelector('span').lastChild.textContent='Replay with sound'});

 let seekPending=null;
 const applyCue=()=>{
   if(seekPending===null||!film.readyState)return;
   film.currentTime=seekPending;seekPending=null;
 };
 film.addEventListener('loadedmetadata',applyCue);
 document.querySelectorAll('#score button').forEach(b=>b.addEventListener('click',()=>{
   seekPending=Number(b.dataset.sec);
   film.controls=true;play.hidden=true;film.muted=false;
   applyCue();
   const start=film.play();
   if(start)start.catch(()=>{film.controls=true;play.hidden=true});
   film.focus({preventScroll:true});
   film.scrollIntoView({block:'center',behavior:'instant'});
 }));
 function detail(start,point){
   let focus=.5,breadth=.5;
   if(point){
     let r=plate.getBoundingClientRect();
     focus=Math.max(0,Math.min(1,(point.clientY-r.top)/r.height));
     breadth=Math.max(0,Math.min(1,(point.clientX-r.left)/r.width));
   }
   pan.classList.toggle('large',start);zoom.textContent=start?'Fit':'Zoom';
   zoom.setAttribute('aria-pressed',String(start));
   if(pan.classList.contains("textOnly")){pan.scrollTop=0;pan.scrollLeft=0;return}
   pan.scrollTop=start?focus*plate.offsetHeight-pan.clientHeight*.5:0;
   pan.scrollLeft=start?breadth*plate.offsetWidth-pan.clientWidth*.5:0;
 }

 const transcription=[[["Arris","0.00","2.14","My dear,","The last train leaves at eleven. If the snow holds off, I shall be home to open the windows and let the old year out. Leave the little lamp on."],["Executive","0.05","2.10","My love,","I have left the lamp burning and a light in every window. You will know the house by the only snowman in the lane still wearing your good hat."]],[["Spencerian","0.00","1.74","Dear heart,","May I have the last waltz? I know I trod upon your dress at Christmas. I have practised all week with a chair. It has made no complaint."],["Italic Corsiva","0.00","1.96","My dear,","The last waltz is yours. I have taken up the hem and borrowed a pair of boots. Bring the chair. We shall both be glad of it by then."]],[["Court","0.00","1.94","To the keeper of the keys,","Pray send the key to the cellar by the bearer of this note. The supper is laid, the guests are seated, and the cups remain most grievously dry."],["Italic","0.03","2.01","Good sir,","The bearer came an hour ago and took the key. I hear him singing in the cellar still. If you will send a second man, I shall send you back the first."]],[["Textura Book","0.00","1.84","Brother,","I have copied the whole of the feast of the Nativity, save for the last leaf. I left it here at vespers, beside a little cup of ale."],["Textura Colophon","0.00","1.90","Dear brother,","I have found your leaf. The words are very fair. The ring about the star of Bethlehem is a marvel. How did you make it so round?"]]];
 const toggle=$('readMode'),transcript=$('transcript');
 function updateText(){
   transcript.replaceChildren(...transcription[current].map(([name,lo,hi,salutation,body])=>{
     const a=document.createElement('article'),h=document.createElement('h3');
     const s=document.createElement('span'),p=document.createElement('p'),em=document.createElement('em');
     s.textContent=lo+' → '+hi+'‰';h.append(name,s);
     em.textContent=salutation;p.append(em,body);a.append(h,p);
     return a;
   }));
 }
 function setReading(on){
   pan.classList.toggle('textOnly',on);
   toggle.setAttribute('aria-pressed',String(on));
   toggle.textContent=on?'Image':'Read';
   detail(false);
 }
 toggle.onclick=()=>setReading(!pan.classList.contains('textOnly'));
 function read(n){
   current=(n+sheets.length)%sheets.length;
   const s=sheets[current],src=s.querySelector('img');
   $('sheetTitle').textContent=s.dataset.title;$('read').textContent=s.dataset.hands;
   updateText();
   const selected=++turn, big=new Image(); status.hidden=true;
   plate.alt=src.alt;plate.src=src.src;plate.dataset.source='preview';
   big.onload=()=>{if(selected===turn){plate.src=big.src;plate.dataset.source='print'}};
   $('savePlate').href=src.dataset.full;$('savePlate').download='Promille-'+src.dataset.full.split('?')[0];
   big.onerror=()=>{if(selected===turn)status.hidden=false};
   big.src=src.dataset.full;
   detail(false);
 }
 function open(j){
   origin=j;film.pause();setReading(false);read(j);view.showModal();
 }
 sheets.forEach((el,i)=>el.addEventListener('click',e=>{
   if(!view.showModal||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
   e.preventDefault();open(i);
 }));
 $('next').onclick=()=>read(current+1);$('prev').onclick=()=>read(current-1);
 $('close').onclick=()=>view.close();
 view.addEventListener('close',()=>{turn++;plate.removeAttribute('src');sheets[origin].focus({preventScroll:true})});
 zoom.onclick=()=>detail(!pan.classList.contains('large'));
 plate.onclick=e=>detail(!pan.classList.contains('large'),e);
 let touchStart=null;
 pan.addEventListener('touchstart',e=>{touchStart=(!pan.classList.contains('large')&&e.touches.length===1)?e.touches[0]:null},{passive:true});
 pan.addEventListener('touchmove',e=>{if(e.touches.length!==1)touchStart=null},{passive:true});
 pan.addEventListener('touchcancel',()=>{touchStart=null},{passive:true});
 pan.addEventListener('touchend',e=>{
   const a=touchStart;touchStart=null;if(!a||pan.classList.contains('large')||!e.changedTouches.length)return;
   const b=e.changedTouches[0],dx=b.clientX-a.clientX,dy=b.clientY-a.clientY;
   if(Math.abs(dx)>Math.max(44,Math.abs(dy)*1.5)){if(e.cancelable)e.preventDefault();read(current+(dx<0?1:-1))}
 },{passive:false});
 view.addEventListener('keydown',e=>{
   if(pan.classList.contains('large'))return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){read(current+(e.key==='ArrowRight'?1:-1));e.preventDefault()}
 });
})();
