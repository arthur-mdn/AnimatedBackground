import {useMemo} from 'react';
import {inkPaint} from './inkPaint';
import {useWatercolorBase,useWatercolorColor} from './WatercolorPalette';
import {Img,useCurrentFrame,useVideoConfig} from 'remotion';
import {inkOutline,inkState,interiorContours,pigmentPath,type InkState} from './inkMotion';
export {inkOutline,inkSpread,inkWaterMotion,inkEdgeMotion} from './inkMotion';
import {GoldNuggets} from './GoldNuggets';
import {InkCanvas} from './InkCanvas';
import {useClientRendering,useVideoAsset,useClientRasterScale} from './ClientRendering';
import {mixColors} from '../shared/color';
import {useLightweightPreview} from './PreviewPerformance';

// Fixed interior contours avoid rebuilding thousands of path coordinates per frame.
const previewContours=Array.from({length:6},(_,i)=>inkOutline(350+i*75,i+1,.94));
function PreviewInkCorner({id,spread,water,edge,showGoldNuggets,opposite=false}:{id:string;spread:number;water:InkState['water'];edge:InkState['water'];showGoldNuggets:boolean;opposite?:boolean}){
 const color=useWatercolorColor(),paper=color('#fff1e9');
 const diluted=(hex:string,amount=spread*.58)=>mixColors(color(hex),paper,amount);
 const outline=inkOutline(250+spread*450,opposite?8:3,.98,edge.phase);
 return <g opacity={.84} transform={opposite?'translate(1920 1080) rotate(180)':'translate(0 0)'}>
  <defs><radialGradient id={`${id}-preview-pigment`} cx="28%" cy="25%" r="78%"><stop stopColor={diluted('#eda4a7')} stopOpacity=".62"/><stop offset=".52" stopColor={diluted('#f3bcb8')} stopOpacity=".6"/><stop offset=".85" stopColor={diluted('#de929a')} stopOpacity=".58"/><stop offset="1" stopColor={diluted('#f1b8b9')} stopOpacity=".58"/></radialGradient><clipPath id={`${id}-preview-spread`}><path d={outline}/></clipPath></defs>
  <g clipPath={`url(#${id}-preview-spread)`}>
   <path d={outline} fill={`url(#${id}-preview-pigment)`}/>
   {previewContours.map((d,i)=><path key={i} d={d} fill={diluted(i%3===0?'#f7d5d0':'#d58b9a')} fillOpacity={i%3===0?.14:.05} stroke={diluted('#c78594')} strokeOpacity=".07" strokeWidth="1.8" transform={`translate(${Math.sin(i*3)*40+water.x} ${Math.cos(i*2)*45+water.y}) rotate(${water.phase*3})`}/>)}
   {showGoldNuggets&&<GoldNuggets id={id} seed={opposite?47:13} opposite={opposite} spread={spread} water={water}/>}
  </g>
  <path d={outline} fill="none" stroke={diluted('#b76f83',.15+spread*.2)} strokeWidth="9" strokeOpacity=".09"/>
  <path d={outline} fill="none" stroke={diluted('#bc7585',.12+spread*.22)} strokeWidth="2.2" strokeOpacity=".11"/>
 </g>;
}

function InkCorner({id,spread,water,edge,showGoldNuggets,opposite=false}:{id:string;spread:number;water:InkState['water'];edge:InkState['water'];showGoldNuggets:boolean;opposite?:boolean}){
 const base=useWatercolorBase(),lightweight=useLightweightPreview();
 const bleedTexture=useVideoAsset(`textures/ink-noise-${opposite?47:23}.png`),pigmentTexture=useVideoAsset(`textures/ink-noise-${opposite?11:31}.png`);
 const contours=useMemo(()=>lightweight?[]:interiorContours(water.phase),[water.phase,lightweight]);
 if(lightweight)return <PreviewInkCorner id={id} spread={spread} water={water} edge={edge} showGoldNuggets={showGoldNuggets} opposite={opposite}/>;
 const paint=inkPaint(base,spread);
 const outline=inkOutline(250+spread*450,opposite?8:3,.98,edge.phase);
 return <g opacity={0.84} transform={opposite?'translate(1920 1080) rotate(180)':'translate(0 0)'}>
 <defs>
  <radialGradient id={`${id}-pigment`} cx="28%" cy="25%" r="78%">
   {paint.stops.map(([offset,stopColor,stopOpacity])=><stop key={offset} offset={offset} stopColor={stopColor} stopOpacity={stopOpacity}/>)}
  </radialGradient>
  <filter id={`${id}-bleed`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
   <feImage href={bleedTexture} x="-350" y="-350" width="1600" height="1600" preserveAspectRatio="none" result="grain"/>
   <feOffset in="grain" dx={edge.x} dy={edge.y} result="flow"/>
   <feDisplacementMap in="SourceGraphic" in2="flow" scale={42} xChannelSelector="R" yChannelSelector="G"/>
   <feGaussianBlur stdDeviation=".55"/>
  </filter>
  <filter id={`${id}-rim`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
   <feImage href={bleedTexture} x="-350" y="-350" width="1600" height="1600" preserveAspectRatio="none" result="rim-grain"/>
   <feOffset in="rim-grain" dx={edge.x} dy={edge.y} result="rim-flow"/>
   <feDisplacementMap in="SourceGraphic" in2="rim-flow" scale="42" xChannelSelector="R" yChannelSelector="G"/>
   <feGaussianBlur stdDeviation="2.6"/>
  </filter>
  <filter id={`${id}-texture`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
   <feImage href={pigmentTexture} x="-350" y="-350" width="1600" height="1600" preserveAspectRatio="none" result="pigment-grain"/>
   <feOffset in="pigment-grain" dx={water.x} dy={water.y}/>
   <feColorMatrix type="matrix" values={paint.matrix}/>
  </filter>
  <mask id={`${id}-spread`} maskUnits="userSpaceOnUse" x="-70" y="-70" width="1000" height="1000">
   <path d={outline} fill="white" filter={`url(#${id}-bleed)`}/>
  </mask>
 </defs>
 <g mask={`url(#${id}-spread)`}>
  <path d={pigmentPath} fill={`url(#${id}-pigment)`}/>
  <g filter={`url(#${id}-bleed)`}>
  {contours.map((d,i)=><path key={i} d={d}
    fill={paint.washes[i%3===0?0:1]} fillOpacity={i%3===0?.09:.032}
    stroke={paint.stroke} strokeOpacity=".09" strokeWidth={1.2}
    transform={`translate(${Math.sin(i*3)*40} ${Math.cos(i*2)*45})`}
    />)}
  </g>
  <rect x="-20" y="-20" width="900" height="900" filter={`url(#${id}-texture)`} opacity=".65"/>
  {showGoldNuggets&&<GoldNuggets id={id} seed={opposite?47:13} opposite={opposite} spread={spread} water={water}/>}
 </g>
 {paint.rims.map(([width,stroke,opacity])=><path key={width} d={outline} fill="none" stroke={stroke} strokeWidth={width} strokeOpacity={opacity} filter={`url(#${id}-rim)`}/>)}
 </g>;
}

function TexturePreload({seed}:{seed:number}){const src=useVideoAsset(`textures/ink-noise-${seed}.png`);return <Img src={src} style={{display:'none'}}/>;}

export function RoseInk({showGoldNuggets}:{showGoldNuggets:boolean}){
 const frame=useCurrentFrame(),{durationInFrames}=useVideoConfig(),lightweight=useLightweightPreview(),rasterScale=useClientRasterScale();
 const client=useClientRendering();

 const state=inkState(frame,durationInFrames);
 const {spread,water,edge}=state;
 const svg=<>{!lightweight&&[23,47,11,31].map(seed=><TexturePreload key={seed} seed={seed}/>) }<svg data-client-raster="ink" width={1920*rasterScale} height={1080*rasterScale} viewBox="0 0 1920 1080" style={{position:'absolute',inset:0,transform:rasterScale===1?undefined:`scale(${1/rasterScale})`,transformOrigin:'top left'}} aria-hidden="true">
  <InkCorner id="ink-top" spread={spread} water={water} edge={edge} showGoldNuggets={showGoldNuggets}/>
  <InkCorner id="ink-bottom" spread={spread} water={water} edge={edge} showGoldNuggets={showGoldNuggets} opposite/>
 </svg></>;
 return client?<InkCanvas state={state} showGoldNuggets={showGoldNuggets}>{svg}</InkCanvas>:svg;
}
