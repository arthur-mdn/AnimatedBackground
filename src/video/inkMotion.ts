import {smooth} from './timing';

/** An organic capillary front: fixed harmonics keep the texture deterministic. */
function outlinePoints(radius:number,seed:number,stretch=1,motion=0){
 const points=Array.from({length:241},(_,i)=>{
  const a=i/240*Math.PI*2;
  const wave=1+.065*Math.sin(a*7+seed+motion)+.035*Math.sin(a*17+seed*2-motion*.7)+.018*Math.sin(a*41+seed+motion*.4)+.008*Math.sin(a*83);
  return [(Math.cos(a)*radius*wave*stretch).toFixed(2),(Math.sin(a)*radius*wave).toFixed(2)];
 });
 return points;
}
export function inkOutline(radius:number,seed:number,stretch=1,motion=0){
 return `M${outlinePoints(radius,seed,stretch,motion).join(' L')}Z`;
}

export function inkSpread(frame:number,total:number){
 const distance=Math.min(frame,total-1-frame)/30;
 // Keep the spread radius fixed for seven seconds at either end of the loop.
 // On short loops, shorten the travel slightly so it reaches full spread.
 const travelSeconds=Math.min(9,Math.floor((total-1)/2)/30-7);
 return smooth((distance-7)/Math.max(1/30,travelSeconds));
}

// Mirrored frame time gives identical liquid states at both encoded endpoints.
// Flow settles gradually from 7 to 9 seconds, while the spreading takes over.
export function inkWaterMotion(frame:number,total:number){
 const time=Math.min(frame,total-1-frame)/30;
 const strength=smooth(time/1.2)*(1-smooth((time-7)/2));
 if(strength===0)return {x:0,y:0,phase:0};
 return {x:10*Math.sin(time*.8)*strength,y:8*Math.sin(time*.63)*strength,phase:.45*Math.sin(time*.9)*strength};
}

// The edge keeps breathing while the spread radius and pigment concentration hold.
export function inkEdgeMotion(frame:number,total:number){
 const time=Math.min(frame,total-1-frame)/30,strength=smooth((time-9)/5);
 if(strength===0)return {x:0,y:0,phase:0};
 const turns=Math.max(1,Math.round((total-1)/30/9));
 const phase=2*Math.PI*turns*frame/Math.max(1,total-1);
 return {x:5*Math.sin(phase)*strength,y:4*Math.sin(phase*2+.4)*strength,phase:.12*Math.sin(phase+.7)*strength};
}

const pigment=outlinePoints(800,3,.98);
export const pigmentPath=`M${pigment.join(' L')}Z`;
const xs=pigment.map(p=>Number(p[0])),ys=pigment.map(p=>Number(p[1]));
const left=Math.min(...xs),top=Math.min(...ys);
export const pigmentBounds={left,top,width:Math.max(...xs)-left,height:Math.max(...ys)-top};

export function inkState(frame:number,total:number){
 const spread=inkSpread(frame,total),water=inkWaterMotion(frame,total),drift=inkEdgeMotion(frame,total);
 const edge={x:water.x+drift.x,y:water.y+drift.y,phase:water.phase+drift.phase};
 return {spread,water,edge,radius:250+spread*450};
}
export type InkState=ReturnType<typeof inkState>;

export function interiorContours(phase:number){
 return Array.from({length:12},(_,i)=>inkOutline(350+i*40,i+1,.94,phase));
}
