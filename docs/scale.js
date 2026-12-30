/* The physical simulation and stored interpolation tables use hundredths.
   Sliders, labels and exact inputs expose per mille. Match the actual BLAC
   bounds in the font when applying or copying CSS. */
const PromilleScale=(()=>{
  const top=PROMILLE.faces.executive.axes.BLAC[2];
  const tidy=v=>Number(v.toFixed(6));
  const dial=simulation=>tidy(simulation*10);
  const simulation=value=>tidy(value/10);
  const axis=value=>tidy(value*top/5);
  const coordinate=amount=>axis(dial(amount));
  const number=value=>value.toFixed(3).replace(/(\.\d)0{1,2}$/,'$1').replace(/(\.\d\d)0$/,'$1');
  const label=amount=>number(dial(amount))+'‰';
  return Object.freeze({dial,simulation,axis,coordinate,number,label,peak:.6});
})();
