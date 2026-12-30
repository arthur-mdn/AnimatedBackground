import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import type {BirthdayInput} from '../shared/config';
import {occasionDefaults,occasions,type OccasionId} from '../shared/occasions';
import {fireworksPalettes} from '../shared/festive';
import {gardenPalettes} from '../shared/garden';
import {HeldForeground,useClientRasterScale,useClientRendering,useForegroundOnly} from './ClientRendering';
import {Fonts} from './Fonts';
import {Backdrop} from './Backdrop';
import {FestiveBackdrop,FestiveWash,Firework,festiveBurstProgress,festiveSeed as seed} from './Festive';
import {FestivePalette} from './FestivePalette';
import {GardenPalette} from './GardenPalette';
import {WeddingFoliage} from './WeddingFoliage';
import {HandwrittenText} from './HandwrittenText';
import {TypingText} from './TypingText';
import {cycle,reveal} from './timing';
import {fadeUp} from './textMotion';
import {Halloween,Easter,Christmas,sparkle} from './SeasonalArt';

type DecorProps={id:OccasionId;palette:number;frame:number;total:number};
const seasonal={halloween:Halloween,paques:Easter,noel:Christmas};

export function OccasionBackdrop({id,palette,frame,total}:DecorProps){
 const colors=occasions[id].palettes[palette],scale=useClientRasterScale(),client=useClientRendering();
 const clock=cycle(frame,total),phase=clock*Math.round(total/30/10),entry=reveal(frame,total,0,2.6);
 if(id==='felicitations')return <FestivePalette kind="fireworks" fireworks={fireworksPalettes[palette].id}>
  <FestiveBackdrop kind="fireworks" frame={frame} total={total} fireworks={<>
   {[[104,466,216,.18],[1818,509,212,.61],[547,155,148,.42],[1400,143,125,.86],[1260,926,125,.31],[475,950,112,.77]].map(([x,y,radius,offset],i)=>
    <Firework key={i} x={x} y={y} radius={radius} progress={festiveBurstProgress(frame,total,offset)} seed={i*113}/>)}
  </>}/>
 </FestivePalette>;
 if(id==='bienvenue')return <GardenPalette palette={gardenPalettes[palette].id}>
  <WeddingFoliage phase={phase} time={Math.min(frame,total-1-frame)/30}/>
  <div style={{position:'absolute',inset:67,border:'2px solid #c9a463',opacity:entry*.66}}/>
 </GardenPalette>;
 const Scene=id==='message-libre'?null:seasonal[id];
 return <Backdrop><svg data-client-raster={client?'occasion':undefined} width={1920*scale} height={1080*scale} viewBox="0 0 1920 1080" style={{position:'absolute',inset:0,transform:scale===1?undefined:`scale(${1/scale})`,transformOrigin:'top left'}} aria-hidden="true">
  <FestiveWash kind={id==='paques'?'hearts':'fireworks'} idPrefix="occasion" phase={clock} palette={{paper:colors.sky,background:colors.edge,colors:[colors.edge,colors.sky,colors.detail,colors.edge],grain:colors.accent}}/>
  <g opacity={entry}>
   {id!=='paques'&&Array.from({length:64},(_,i)=>{
    const glow=Math.pow(.5+.5*Math.sin(phase*2+i),4);
    return <path key={i} d={sparkle} transform={`translate(${seed(i+40)*1920} ${seed(i+80)*1080+Math.cos(phase+i)*17}) scale(${(i%4?4:11)*(.45+glow)})`} fill={colors.ink} opacity={.12+glow*.55}/>;
   })}
   {Scene?<Scene colors={colors} phase={phase} entry={entry}/>:<g fill="none" stroke={colors.accent}>
    {[false,true].map(flip=><g key={String(flip)} transform={flip?'translate(1920 1080) rotate(180)':undefined}>
     {Array.from({length:14},(_,i)=><path key={i} opacity={.18+i*.033} strokeWidth={i===13?3:1.6}
      d={`M-50 ${130+i*12}C460 ${-100+i*9+Math.sin(phase)*80} 740 ${430-i*13+Math.cos(phase)*78} 1360 ${-40-i*12}S1900 0 2000 0`}/>)}
    </g>)}
   </g>}
  </g>
 </svg></Backdrop>;
}

export function Occasion({id,input}:{id:OccasionId;input:BirthdayInput}){
 const frame=useCurrentFrame(),{durationInFrames:total}=useVideoConfig(),foregroundOnly=useForegroundOnly();
 const {title,subtitle,palette}=input.occasionSettings[id]??occasionDefaults(id);
 const colors=occasions[id].palettes[palette],twoLines=Boolean(title&&subtitle);
 const script=id!=='halloween'&&id!=='message-libre';
 const main=title||subtitle,secondary=twoLines?subtitle:'';
 const size=script?234:164;
 const center=twoLines?454:526;
 return <AbsoluteFill style={{background:foregroundOnly?'transparent':colors.sky,color:colors.ink,overflow:'hidden',textAlign:'center'}}>
  <Fonts/>
  {!foregroundOnly&&<OccasionBackdrop id={id} palette={palette} frame={frame} total={total}/>}
  <HeldForeground>
   <div style={{position:'absolute',left:0,right:0,top:center-size*.625,height:size*1.25,display:'flex',justifyContent:'center',alignItems:'center',...fadeUp(frame,total,.5,1.8,2.6,24)}}>
    {script?<HandwrittenText text={main} fontFamily="Celebration" fill={colors.ink} fontSize={size} textStrokeWidth={.5} maxWidth={id==='felicitations'?1150:1240} frame={frame} total={total} start={.6} length={2.25}/>:
     <TypingText text={main} fontFamily="Portrait" fontWeight={700} fontSize={size} maxWidth={id==='halloween'?1180:1290} singleLine frame={frame} total={total} start={.6} length={1.7}/>}
   </div>
   {secondary&&<>
    <svg width="1920" height="80" viewBox="-960 -40 1920 80" style={{position:'absolute',left:0,top:569}} aria-hidden="true">
     <g fill={colors.accent} opacity={reveal(frame,total,2.3,1.5)} transform={`scale(${reveal(frame,total,2.3,1.5)} 1)`}>
      <path d="M-266 0L-34-1.6L-23 0L-34 1.6ZM266 0L34-1.6L23 0L34 1.6Z"/>
      <path d={sparkle} transform="scale(17)"/>
     </g>
    </svg>
    <div style={{position:'absolute',left:0,right:0,top:646,color:id==='bienvenue'?colors.detail:colors.ink,...fadeUp(frame,total,3,2)}}>
     <TypingText text={secondary} fontFamily="Invitation" letterSpacing={2} fontSize={74} maxWidth={id==='bienvenue'?1040:1170} singleLine frame={frame} total={total} start={3} length={1.25}/>
    </div>
   </>}
  </HeldForeground>
 </AbsoluteFill>;
}
