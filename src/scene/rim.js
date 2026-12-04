(()=>{
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  function thickness(radius,artifact,custom){
    const original=Math.min(.049,radius*(artifact==='lotus'?.027:.075));
    return Number.isFinite(custom)?clamp(custom,.003,Math.min(.14,radius*.42)):original;
  }
  function wall(radius,rim,t,artifact,custom){
    const base=thickness(rim,artifact),lip=thickness(rim,artifact,custom);
    const fade=clamp((t-.80)/.20,0,1);
    return Math.min(radius*.86,base+.024*(1-t)+(lip-base)*fade*fade*(3-2*fade));
  }
  window.rimTools={thickness,wall};
})();
