import {useLayoutEffect,useMemo,useRef,useState,type ReactElement} from 'react';
import {flushSync} from 'react-dom';
import {inkGL,INK_PAD as PAD} from './inkGL';
import {useClientRasterScale,useVideoAsset} from './ClientRendering';
import {VIDEO} from '../shared/config';
import {useCurrentFrame,useVideoConfig,useDelayRender} from 'remotion';
import {goldStops,nuggetDust,nuggetMotion,nuggetPose,nuggetPour,nuggetShape,NUGGET_COUNT} from './GoldNuggets';
import {inkOutline,interiorContours,pigmentBounds,type InkState} from './inkMotion';
import {inkPaint} from './inkPaint';
import {useWatercolorBase,useWatercolorColor} from './WatercolorPalette';

type Context=CanvasRenderingContext2D;
type Color=(hex:string)=>string;
type Motion=InkState['water'];
const SIZE=896;
function surface(size:number){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d');
 if(!ctx)throw Error('Canvas indisponible.');
 return ctx;
}

function prepareGold(seed:number,color:Color){
 const fragments=Array.from({length:NUGGET_COUNT},(_,i)=>{
  const shape=nuggetShape(i,seed);
  return {...shape,body:new Path2D('M'+shape.points+'Z'),highlight:new Path2D(shape.light),shade:new Path2D(shape.dark),spark:new Path2D(shape.star)};
 });
 const dust=Array.from({length:16},(_,i)=>nuggetDust(i,seed));
 return (ctx:Context,frame:number,total:number,spread:number,water:Motion,opposite:boolean)=>{
  fragments.forEach((f,i)=>{
   const {x,y,angle,opacity,sparkle}=nuggetPose(f,i,seed,opposite,frame,total,spread,water);
   const {r}=f;
   if(x<-4*r||y<-4*r)return;
   ctx.save();ctx.translate(x+PAD,y+PAD);ctx.rotate(angle*Math.PI/180);
   ctx.translate(.7,1);ctx.globalAlpha=opacity*.25;ctx.fillStyle=color('#a67e3a');ctx.fill(f.body);ctx.translate(-.7,-1);
   const gradient=ctx.createLinearGradient(-r,-.9*r,r,.84*r);
   for(const [offset,tone] of goldStops)gradient.addColorStop(offset,color(tone));
   ctx.globalAlpha=opacity;ctx.fillStyle=gradient;ctx.fill(f.body);
   ctx.globalAlpha=opacity*.9;ctx.fillStyle=color('#fff9dc');ctx.fill(f.highlight);
   ctx.globalAlpha=opacity*.4;ctx.fillStyle=color('#b48430');ctx.fill(f.shade);
   if(sparkle>0){
    const glow=ctx.createRadialGradient(0,0,0,0,0,r*3.5);
    glow.addColorStop(0,alpha(color('#fffce9'),.7));glow.addColorStop(.35,alpha(color('#ffe9a7'),.25));glow.addColorStop(1,alpha(color('#ffe9a7'),0));
    ctx.globalAlpha=opacity*sparkle*.95;ctx.fillStyle=glow;ctx.fillRect(-4*r,-4*r,8*r,8*r);
    ctx.fillStyle=color('#fff9e6');ctx.fill(f.spark);
    ctx.fillStyle=color('#fffdf3');ctx.beginPath();ctx.arc(0,0,r*.35,0,2*Math.PI);ctx.fill();
   }
   ctx.restore();
  });
  const drift=nuggetMotion(frame,total,999,seed);
  ctx.save();ctx.globalAlpha=.72;ctx.translate(PAD+drift.x*.5,PAD+(opposite?-1:1)*drift.y*.6);
  dust.forEach((d,i)=>{
   const p=nuggetPour(i+3,seed+1049,spread,water);
   ctx.fillStyle=color(d.fill);ctx.beginPath();ctx.arc(p.x,p.y,d.r,0,2*Math.PI);ctx.fill();
  });
  ctx.restore();
 };
}

function alpha(css:string,opacity:number){
 return css.startsWith('#')?css+Math.round(255*opacity).toString(16).padStart(2,'0'):css.replace(')',` / ${opacity})`);
}
function prepareInk(color:Color,showGold:boolean,scale:number){
 const pixels=SIZE*scale,layer=surface(pixels),shape=surface(pixels),leaves=surface(pixels);
 for(const ctx of [layer,shape,leaves])ctx.scale(scale,scale);
 const gold=showGold?[prepareGold(13,color),prepareGold(47,color)]:null;
 const {left,top,width,height}=pigmentBounds;
 let lastPhase=NaN,lastSpread=NaN,contours:Path2D[]=[];
 return (target:HTMLCanvasElement,gpu:NonNullable<ReturnType<typeof inkGL>>,frame:number,total:number,{spread,water,edge,radius}:InkState,paint:ReturnType<typeof inkPaint>)=>{
  const ctx=target.getContext('2d')!;
  ctx.clearRect(0,0,target.width,target.height);
  // The wash stays still after dilution. Its mask, the flowing edge and
  // every particle still receive the exact frame time on the GPU.
  const changed=lastPhase!==water.phase||lastSpread!==spread;
  if(changed){
   if(lastPhase!==water.phase)contours=interiorContours(water.phase).map(d=>new Path2D(d));
   lastPhase=water.phase;lastSpread=spread;
   layer.clearRect(0,0,SIZE,SIZE);
   layer.save();layer.translate(PAD,PAD);
   layer.translate(left,top);layer.scale(width,height);
   const gradient=layer.createRadialGradient(.28,.25,0,.28,.25,.78);
   for(const [offset,tone,opacity] of paint.stops)gradient.addColorStop(offset,alpha(tone,opacity));
   layer.fillStyle=gradient;layer.fillRect(0,0,1,1);layer.restore();
   layer.save();layer.translate(PAD,PAD);
   contours.forEach((d,i)=>{
    layer.save();layer.translate(Math.sin(i*3)*40,Math.cos(i*2)*45);
    layer.fillStyle=paint.washes[i%3===0?0:1];layer.globalAlpha=i%3===0?.09:.032;layer.fill(d);
    layer.strokeStyle=paint.stroke;layer.globalAlpha=.09;layer.lineWidth=1.2;layer.stroke(d);
    layer.restore();
   });
   layer.restore();
  }
  gpu.start(changed?layer.canvas:null,edge,water,paint.ink,paint.rimColors);
  for(const index of [0,1]){
   const opposite=index===1;
   const outline=new Path2D(inkOutline(radius,opposite?8:3,.98,edge.phase));
   shape.fillStyle='#000';shape.fillRect(0,0,SIZE,SIZE);
   shape.save();shape.translate(PAD,PAD);shape.globalCompositeOperation='lighter';
   shape.fillStyle='#f00';shape.fill(outline);
   paint.rims.forEach(([weight],i)=>{
    shape.strokeStyle=i===0?'#0f0':'#00f';shape.lineWidth=weight;shape.stroke(outline);
   });
   shape.restore();
   leaves.clearRect(0,0,SIZE,SIZE);
   gold?.[index](leaves,frame,total,spread,water,opposite);
   gpu.draw(index,shape.canvas,leaves.canvas);
   ctx.save();
   if(opposite){ctx.translate(target.width,target.height);ctx.rotate(Math.PI);}
   ctx.drawImage(gpu.canvas,-PAD*scale,-PAD*scale);
   ctx.restore();
  }
 };
}

export function InkCanvas({showGoldNuggets,state,children}:{showGoldNuggets:boolean;state:InkState;children:ReactElement}){
 const frame=useCurrentFrame(),{durationInFrames:total}=useVideoConfig(),scale=useClientRasterScale();
 const base=useWatercolorBase(),color=useWatercolorColor(),ref=useRef<HTMLCanvasElement>(null);
 const top=useVideoAsset('textures/ink-noise-23.png'),bottom=useVideoAsset('textures/ink-noise-47.png');
 const first=useVideoAsset('textures/ink-noise-31.png'),second=useVideoAsset('textures/ink-noise-11.png');
 const {delayRender,continueRender}=useDelayRender();
 const [gpu,setGpu]=useState<ReturnType<typeof inkGL>>();
 useLayoutEffect(()=>{
  let disposed=false,controller:ReturnType<typeof inkGL>=null;
  const handle=delayRender('Préparation des textures aquarelle');
  Promise.all([top,bottom,first,second].map(async src=>{
   const image=new Image();image.src=src;await image.decode();return image;
  })).then(images=>{
   if(disposed)return;
   controller=inkGL(SIZE,scale,images);
   flushSync(()=>setGpu(controller));
  }).catch(()=>{if(!disposed)flushSync(()=>setGpu(null));}).finally(()=>continueRender(handle));
  return ()=>{disposed=true;controller?.close();};
 },[scale,top,bottom,first,second]);
 const paint=useMemo(()=>inkPaint(base,state.spread),[base,state.spread]);
 const draw=useMemo(()=>{
  if(!gpu)return null;
  try{return prepareInk(color,showGoldNuggets,scale);}
  catch{return null;}
 },[gpu,color,showGoldNuggets,scale]);
 useLayoutEffect(()=>{
  if(!gpu||!draw)return;
  try{draw(ref.current!,gpu,frame,total,state,paint);}
  catch{gpu.close();setGpu(null);}
 });
 if(gpu!==undefined&&!draw)return children;
 return <canvas ref={ref} width={VIDEO.width*scale} height={VIDEO.height*scale} style={{position:'absolute',inset:0,width:VIDEO.width,height:VIDEO.height}}/>;
}
