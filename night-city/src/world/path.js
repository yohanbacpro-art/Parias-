// Recherche de chemin (A* sur une grille de 8 px), pour les ennemis et l'IA du combat auto.
// Principe : tant que la ligne droite vers la cible est praticable, on y va tout droit, exactement
// comme avant : le combat ne change pas en terrain dégagé. Le chemin ne prend le relais que si un
// décor barre la route (caisse, pilier, voiture) : avant, on restait collé contre l'obstacle.
import {G,S} from '../core/state.js';
import {boxHit} from './maps.js';
const CELL=8;

// Grille praticable pour un rayon de corps donné (5 : normal, 7 : gros), calculée à la demande,
// une fois par carte (les décors ne bougent pas).
function grid(rx){
  const m=S.map;if(!m.nav)m.nav={cw:Math.ceil(m.w/CELL),ch:Math.ceil(m.h/CELL),g:{}};
  const n=m.nav;if(n.g[rx])return n;
  const g=new Uint8Array(n.cw*n.ch);
  for(let j=0;j<n.ch;j++)for(let i=0;i<n.cw;i++)g[j*n.cw+i]=boxHit(i*CELL+CELL/2,j*CELL+CELL/2,rx)?1:0;
  n.g[rx]=g;return n;
}
// La ligne droite de (x1,y1) à (x2,y2) est-elle praticable pour ce corps ?
export function walkLine(x1,y1,x2,y2,rx){
  const d=Math.hypot(x2-x1,y2-y1),n=Math.ceil(d/4);
  for(let i=1;i<=n;i++){const k=i/n;if(boxHit(x1+(x2-x1)*k,y1+(y2-y1)*k,rx))return false}
  return true;
}
// Case libre la plus proche (spirale), pour un départ ou une arrivée collés à un mur.
function nearestFree(n,g,ci,cj,r){
  if(ci>=0&&cj>=0&&ci<n.cw&&cj<n.ch&&!g[cj*n.cw+ci])return cj*n.cw+ci;
  for(let d=1;d<=r;d++)for(let j=cj-d;j<=cj+d;j++)for(let i=ci-d;i<=ci+d;i++){
    if(Math.max(Math.abs(i-ci),Math.abs(j-cj))!==d||i<0||j<0||i>=n.cw||j>=n.ch)continue;if(!g[j*n.cw+i])return j*n.cw+i}
  return -1;
}
// A* 8 directions, sans couper les coins. Rend la liste des centres de cases, départ exclu.
function astar(n,g,s,t){
  const cw=n.cw,N=cw*n.ch,gs=new Float32Array(N).fill(Infinity),from=new Int32Array(N).fill(-1),closed=new Uint8Array(N);
  const tx=t%cw,ty=t/cw|0,h=i=>{const dx=Math.abs(i%cw-tx),dy=Math.abs((i/cw|0)-ty);return Math.max(dx,dy)+.414*Math.min(dx,dy)};
  const heap=[[h(s),s]];gs[s]=0;let it=0;
  const push=e=>{heap.push(e);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
  while(heap.length&&it++<6000){
    const [,c]=pop();if(closed[c])continue;closed[c]=1;
    if(c===t){const path=[];for(let i=t;i!==s;i=from[i])path.push(i);path.reverse();return path}
    const cx=c%cw,cy=c/cw|0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=cw||ny>=n.ch)continue;const ni=ny*cw+nx;
      if(g[ni]||closed[ni])continue;if(dx&&dy&&(g[cy*cw+nx]||g[ny*cw+cx]))continue;
      const ng=gs[c]+(dx&&dy?1.414:1);if(ng<gs[ni]){gs[ni]=ng;from[ni]=c;push([ng+h(ni),ni])}}
  }
  return null;
}
// Direction (unitaire) à prendre pour aller de e vers (tx,ty). Le chemin est gardé sur l'entité
// et recalculé au plus tous les 0,35 s, ou quand la cible s'est déplacée.
export function steer(e,tx,ty){
  const rx=e.big?7:5,dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1;
  if(walkLine(e.x,e.y,tx,ty,rx)){e.path=null;return [dx/d,dy/d]}
  if(!e.path||G.time-e.pathT>.35||Math.hypot(tx-e.pathTx,ty-e.pathTy)>24){
    const n=grid(rx),g=n.g[rx];e.pathT=G.time;e.pathTx=tx;e.pathTy=ty;e.pathI=0;
    const s=nearestFree(n,g,e.x/CELL|0,e.y/CELL|0,3),t=nearestFree(n,g,tx/CELL|0,ty/CELL|0,6);
    const p=s>=0&&t>=0?astar(n,g,s,t):null;
    e.path=p&&p.map(i=>({x:(i%n.cw)*CELL+CELL/2,y:(i/n.cw|0)*CELL+CELL/2}));
  }
  const P=e.path;if(!P||!P.length)return [dx/d,dy/d];
  // On vise le point du chemin le plus loin qu'on voit en ligne droite (chemin lissé).
  let i=e.pathI;
  while(i<P.length-1&&(Math.hypot(P[i].x-e.x,P[i].y-e.y)<5||(i-e.pathI<12&&walkLine(e.x,e.y,P[i+1].x,P[i+1].y,rx))))i++;
  e.pathI=i;const w=P[i],wx=w.x-e.x,wy=w.y-e.y,wd=Math.hypot(wx,wy)||1;
  return [wx/wd,wy/wd];
}
