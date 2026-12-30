import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import type {BirthdayInput} from '../shared/config';
import {HeldForeground,useForegroundOnly} from './ClientRendering';
import {FestiveBackdrop,Firework,festiveBurstProgress,festiveSeed} from './Festive';
import {FestivePalette,useFestivePalette} from './FestivePalette';
import {Fonts} from './Fonts';
import {HandwrittenText} from './HandwrittenText';
import {cycle,reveal} from './timing';

const bursts=[
 {x:152,y:582,r:286,offset:.56},
 {x:1758,y:622,r:285,offset:.50},
 {x:330,y:119,r:128,offset:.67},
 {x:1540,y:125,r:126,offset:.38},
 {x:360,y:928,r:143,offset:.98},
 {x:1520,y:923,r:132,offset:.83}
];
const star='M0-1Q.045-.07 .68 0Q.045 .07 0 1Q-.045 .07-.68 0Q-.045-.07 0-1Z';
const embers=Array.from({length:110},(_,i)=>({
 x:festiveSeed(i+140)*1920,offset:festiveSeed(i+310),size:1+festiveSeed(i+40)*2.8,
 turns:1+Math.floor(festiveSeed(i)*3)
}));

function MidnightSky({frame,total}:{frame:number;total:number}){
 const palette=useFestivePalette(),phase=cycle(frame,total);
 const turns=Math.round(total/30/12);
 return <>
  <defs>
   <radialGradient id="midnight-glow">
    <stop stopColor={palette.bright} stopOpacity=".95"/>
    <stop offset=".08" stopColor={palette.accent} stopOpacity=".6"/>
    <stop offset=".38" stopColor={palette.accent} stopOpacity=".16"/>
    <stop offset="1" stopColor={palette.accent} stopOpacity="0"/>
   </radialGradient>
  </defs>
  {bursts.map(({x,y,r,offset},i)=>{
   const p=festiveBurstProgress(frame,total,offset);
   return <g key={i}>
    <circle cx={x} cy={y} r={r*(.33+p)} fill="url(#midnight-glow)" opacity={Math.pow(Math.sin(Math.PI*p),2)*(1-p)}/>
    <Firework x={x} y={y} radius={r} progress={p} seed={i*113}/>
   </g>;
  })}
  {embers.map(({x,offset,size,turns:speed},i)=>{
   const t=(phase*turns*speed/(2*Math.PI)+offset)%1;
   const glow=Math.pow(.5+.5*Math.sin(phase*turns*4+i),6);
   const y=1120-t*(x>480&&x<1440?260:1100);
   return <g key={i} transform={`translate(${x+24*Math.sin(phase*turns+i)} ${y})`} opacity={Math.sin(t*Math.PI)*(.42+.58*glow)}>
    <circle r={size} fill={palette.bright}/>
    {i%5===0&&<path d={star} fill={palette.light} transform={`scale(${size*(1+glow*6)})`}/>}
   </g>;
  })}
 </>;
}

// A fan of twelve rays above the greeting, with a matching rule below the year.
function MidnightOrnaments({frame,total,hasMessage}:{frame:number;total:number;hasMessage:boolean}){
 const palette=useFestivePalette();
 const top=hasMessage?185:290,bottom=hasMessage?915:798;
 const crown=reveal(frame,total,.15,1.9),rule=reveal(frame,total,4.6,2.1);
 return <>
  <g transform={`translate(960 ${top})`} fill={palette.light} opacity={crown}>
   {Array.from({length:12},(_,i)=><path key={i} transform={`rotate(${(i-5.5)*15})`} d={`M-1 -26L0 ${-26-crown*(i%3===1?52:30)}L1 -26Z`} fill={palette.face}/>)}
   <path d={star} transform={`scale(${38*crown})`}/>
   {[-1,1].map(side=><g key={side} transform={`scale(${side*crown} 1)`}>
    <path d="M66 0L83 -1.6L240 0L83 1.6Z" fill={palette.face}/>
    <path d="M48 0l6-4 6 4-6 4Z"/>
   </g>)}
  </g>
  <g transform={`translate(960 ${bottom})`} fill={palette.face} opacity={rule}>
   {[-1,1].map(side=><g key={side} transform={`scale(${side*rule} 1)`}>
    <path d="M49 0L85 -2L374 0L85 2Z"/>
    <path d="M22 0l10-6 10 6-10 6Z"/>
   </g>)}
   <path d={star} transform={`scale(${24*rule})`} fill={palette.light}/>
  </g>
 </>;
}

export function yearDigitProgress(frame:number,total:number,index:number,hasMessage:boolean){
 return reveal(frame,total,(hasMessage?2.45:.7)+index*.28,1.65);
}

function Year({year,frame,total,hasMessage}:{year:string;frame:number;total:number;hasMessage:boolean}){
 const palette=useFestivePalette();
 const baseline=hasMessage?805:683;
 const shine=reveal(frame,total,hasMessage?4.6:3,2.6);
 return <>
  <defs>
   <linearGradient id="year-metal" x1="0" y1="0" x2=".28" y2="1">
    <stop stopColor={palette.light}/><stop offset=".27" stopColor={palette.face}/>
    <stop offset=".47" stopColor={palette.light}/><stop offset=".52" stopColor={palette.bright}/>
    <stop offset=".77" stopColor={palette.shade}/><stop offset="1" stopColor={palette.face}/>
   </linearGradient>
   <linearGradient id="year-shine" gradientUnits="userSpaceOnUse" x1="-150" x2="150" gradientTransform={`translate(${90+1720*shine} 0) skewX(-18)`}>
    <stop stopColor="white" stopOpacity="0"/><stop offset=".5" stopColor="white" stopOpacity=".84"/><stop offset="1" stopColor="white" stopOpacity="0"/>
   </linearGradient>
   <pattern id="year-grain" width="56" height="56" patternUnits="userSpaceOnUse">
    {Array.from({length:84},(_,i)=><circle key={i} cx={festiveSeed(i+80)*56} cy={festiveSeed(i+400)*56} r={.25+festiveSeed(i+620)*.75} fill={i%3?palette.light:palette.shadow} opacity={.2+festiveSeed(i+830)*.38}/>)}
   </pattern>
  </defs>
  <g fontFamily="Portrait, Georgia, serif" fontWeight="700" fontSize="400" textAnchor="middle">
   {Array.from(year,(digit,i)=>{
    const progress=yearDigitProgress(frame,total,i,hasMessage);
    const x=960+(i-(year.length-1)/2)*254;
    return <g key={i} transform={`translate(0 ${baseline+48*(1-progress)})`} opacity={progress}>
     <text x={x+3} y="7" stroke={palette.shadow} strokeWidth="2" fill={palette.shadow}>{digit}</text>
     <text x={x} fill="url(#year-metal)" stroke={palette.light} strokeWidth="2">{digit}</text>
     <text x={x} fill="url(#year-grain)">{digit}</text>
     {shine>0&&shine<1&&<text x={x} fill="url(#year-shine)">{digit}</text>}
    </g>;
   })}
  </g>
 </>;
}

function MidnightScene({year,newYearMessage}:BirthdayInput){
 const frame=useCurrentFrame(),{durationInFrames:total}=useVideoConfig();
 const foregroundOnly=useForegroundOnly(),palette=useFestivePalette();
 const message=newYearMessage.trim(),hasMessage=Boolean(message);
 return <AbsoluteFill style={{background:foregroundOnly?'transparent':palette.background,overflow:'hidden'}}>
  <Fonts/>
  {!foregroundOnly&&<FestiveBackdrop kind="fireworks" frame={frame} total={total} fireworks={<MidnightSky frame={frame} total={total}/>}/>}
  <HeldForeground>
   {message&&<div style={{position:'absolute',top:225,left:0,right:0,textAlign:'center'}}>
    <HandwrittenText text={message} fontFamily="Celebration" fill={palette.ink} fontSize={176} maxWidth={1280} frame={frame} total={total} start={.6} length={2.25}/>
   </div>}
   <svg width="1920" height="1080" viewBox="0 0 1920 1080" aria-label={year} style={{position:'absolute',inset:0}}>
    <MidnightOrnaments frame={frame} total={total} hasMessage={hasMessage}/>
    <Year year={year} frame={frame} total={total} hasMessage={hasMessage}/>
   </svg>
  </HeldForeground>
 </AbsoluteFill>;
}

export function NewYear(props:BirthdayInput){
 return <FestivePalette kind="fireworks" fireworks={props.newYearPalette}><MidnightScene {...props}/></FestivePalette>;
}
