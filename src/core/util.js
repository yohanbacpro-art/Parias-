// Constantes et utilitaires partagés. Aucune dépendance.
export const W=480,H=270;
export const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.random()*a.length|0];
export function mk(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x]}
export function seeded(s){return ()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}}
const shc={};
export function shade(h,k){const key=h+k;if(shc[key])return shc[key];const n=parseInt(h.slice(1),16);let r=n>>16&255,g=n>>8&255,b=n&255;r=clamp(r*k|0,0,255);g=clamp(g*k|0,0,255);b=clamp(b*k|0,0,255);return shc[key]='#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
export const BLOOD=['#b3001b','#8a0013','#d4142e','#6e000e','#9c0018'];
export const PF='8px Silkscreen, "Courier New", monospace',PF16='16px Silkscreen, "Courier New", monospace';
