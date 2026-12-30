import type {OccasionColors} from '../shared/occasions';
import {festiveSeed as seed} from './Festive';

type Scene={colors:OccasionColors;phase:number;entry:number};
export const sparkle='M0-1Q.06-.06 .8 0Q.06 .06 0 1Q-.06 .06-.8 0Q-.06-.06 0-1Z';

export function Pumpkin({light=1}:{light?:number}){
 return <>
  <path d="M-11-55Q-8-92-31-98L-15-107Q11-100 10-53Z" fill="#62402d" stroke="#351c2b" strokeWidth="4"/>
  {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
   <ellipse cx="46" cy="3" rx="60" ry="70" fill="#ba4824"/>
   <ellipse cx="34" cy="3" rx="49" ry="78" fill="#e06a27" stroke="#b5481b" strokeWidth="3"/>
   <path d="M51-67Q94-12 55 67Q106 10 71-52Z" fill="#ffb132" opacity=".38"/>
  </g>)}
  <ellipse cy="3" rx="43" ry="81" fill="#f48426" stroke="#cc5518" strokeWidth="3"/>
  <path d="M-48-27Q-39-69-14-67M-26-35Q-18-62-4-66" fill="none" stroke="#ffe397" strokeWidth="5" strokeLinecap="round" opacity=".42"/>
  <path d="M-58-32L-13-9L-61-4ZM58-32L13-9L61-4ZM0-7L10 9H-10ZM-66 10L-35 22V31H-23V24Q0 30 28 24L30 33L42 30L41 20L65 10Q51 40 14 51V40H0V53Q-45 54-66 10Z"
   fill="#ffed84" fillOpacity={light} stroke="#8c351c" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke fill"/>
 </>;
}

export function Halloween({colors,phase,entry}:Scene){
 return <>
  <g transform={`translate(0 ${12*Math.sin(phase)})`}>
   <circle cx="1530" cy="215" r="119" fill={colors.ink}/>
   <g fill="#c16036" opacity=".13"><circle cx="1594" cy="176" r="20"/><circle cx="1560" cy="150" r="10"/><circle cx="1475" cy="238" r="32"/></g>
  </g>
  {Array.from({length:6},(_,i)=>{
   const t=phase*2+i*1.6;
   const tip=-45-34*Math.sin(4*t);
   return <g key={i} transform={`translate(${(i<3?1570:332)+(i%3-1)*153+93*Math.cos(t)} ${161+49*(i%3)+42*Math.sin(t)} ) rotate(${12*Math.sin(t)}) scale(${.48+seed(i)*.45})`} fill="#0b0615">
    <path d="M-11-16L-6-4H6L11-16Q14 11 0 18Q-14 11-11-16"/>
    {[-1,1].map(s=><path key={s} transform={`scale(${s} 1)`} d={`M5 0Q35 ${tip-17} 83 ${tip}Q55 ${tip+12} 57 3Q41-7 32 13Q14 6 6 20Z`}/>)}
   </g>;
  })}
  <path d="M0 728Q350 685 694 890T1370 871T1920 712V1080H0Z" fill={colors.edge} opacity=".68"/>
  {[-1,1].map((s,i)=><g key={s} transform={i?'translate(1920 0) scale(-1 1)':undefined}>
   <g fill="#160f23" transform={`translate(0 ${i?70:0}) rotate(${Math.sin(phase+i)*1.3})`}>
    <path d="M0 973L74 904L39 631L146 470L192 454L275 368L195 429L149 439L171 323L123 447L29 561L0 374Z"/>
    <path d="M0 477L80 329L71 272L112 164L61 250L29 218L62 280L55 320L0 368ZM131 479L249 488L326 449L251 474L169 460Z"/>
   </g>
   <path d="M0 811Q407 891 614 985T1040 1007V1080H0Z" fill="#130e20"/>
   {[0,1].map(n=><g key={n} transform={`translate(${n?404:168} ${(n?959:862)+(1-entry)*290}) rotate(${(n?8:-6)+1.4*Math.sin(phase+i+n)}) scale(${n?.91:1.75})`}>
    <Pumpkin light={.8+.14*Math.sin(phase*6+i+n)+.06*Math.cos(phase*11+n)}/>
   </g>)}
  </g>)}
 </>;
}

export function Egg({color,pattern=0}:{color:string;pattern?:number}){
 return <>
  <path d="M0-100C-62-100-120 95 0 95S62-100 0-100Z" fill={color}/>
  <g stroke="#fff9eb" fill="none" strokeWidth="7" strokeLinejoin="round">
   <path d="M-52-43Q0-25 52-43M-66 35Q0 56 66 35"/>
   {pattern%2===0?<path d="M-68-5L-51 13L-31-9L0 18L31-9L51 13L68-5"/>:
    <path d="M-61-6Q0 15 61-6" strokeWidth="15" strokeLinecap="round" strokeDasharray="1 23"/>}
  </g>
  <path d="M-27-63Q-45-39-48-17" stroke="white" opacity=".4" strokeWidth="10" strokeLinecap="round" fill="none"/>
  <path d="M41-70C77-20 99 118-29 91Q78 90 41-70" opacity=".14" fill="#672c41"/>
 </>;
}

function Daisy({petals}:{petals:string}){
 return <>
  {Array.from({length:9},(_,i)=><ellipse key={i} cy="-19" rx="9" ry="18" transform={`rotate(${i*40})`} fill={petals}/>)}
  <circle r="12" fill="#f4b655"/><circle r="7" cy="-2" fill="#ffd47a"/>
 </>;
}

export function Easter({colors,phase,entry}:Scene){
 return <>
  <path d="M0 642Q274 645 612 813T1310 816T1920 677V1080H0Z" fill={colors.accent} opacity=".28"/>
  <path d="M0 820Q320 700 915 904Q1440 966 1920 739V1080H0Z" fill="#99bc8c" opacity=".56"/>
  {[-1,1].map((side,i)=><g key={side} transform={i?'translate(1920 0) scale(-1 1)':undefined}>
   {[0,1,2].map(n=>{
    const angle=[-16,14,-7][n]+3*Math.sin(phase+i+n);
    return <g key={n} transform={`translate(${[104,310,504][n]} ${[781,853,929][n]+(1-entry)*510+Math.sin(phase*2+i+n)*10}) rotate(${angle}) scale(${[2.15,1.52,1.17][n]})`}>
     <Egg color={[colors.detail,colors.accent,'#efbb53'][(i+n)%3]} pattern={i+n}/>
    </g>;
   })}
  </g>)}
  <path d="M0 912Q440 935 738 995T1450 973T1920 937V1080H0Z" fill="#78a67c"/>
  {Array.from({length:34},(_,i)=>{
   const x=i*59+seed(i)*33,y=905+Math.sin(x/1920*Math.PI)*120;
   const size=.6+seed(i+50)*.8;
   return <g key={i} transform={`translate(${x} ${y+115}) rotate(${7*Math.sin(phase+i)+seed(i+80)*26-13}) scale(${size})`}>
    <path d="M0 0Q8-40 0-106" stroke="#518963" fill="none" strokeWidth="4"/>
    <path d="M0-27Q-42-34-47-79Q-3-69 0-27M3-40Q10-84 39-83Q39-53 3-40" fill={i%2?'#aacb8f':'#619965'}/>
    {i%3!==0&&<g transform="translate(0 -105)"><Daisy petals={i%4?'#fffdf2':colors.detail}/></g>}
   </g>;
  })}
  {Array.from({length:16},(_,i)=><g key={i} opacity=".65" transform={`translate(${45+seed(i+21)*1820+30*Math.sin(phase+i)} ${90+seed(i+122)*155+18*Math.cos(phase+i)}) rotate(${i*42+phase*40}) scale(${.22+seed(i+96)*.6})`}>
   <Daisy petals={i%2?colors.detail:'#fff'}/>
  </g>)}
 </>;
}

export function Bauble({color}:{color:string}){
 return <>
  <rect x="-16" y="-87" width="32" height="22" rx="4" fill="#dca962"/>
  <circle r="73" fill={color} stroke="#fff2c3" strokeWidth="2"/>
  <path d="M-64 34Q45 89 58-43A72 72 0 0 1-64 34" fill="#391826" opacity=".21"/>
  <path d="M-48-25Q-38-44-22-47" stroke="#fff" opacity=".47" fill="none" strokeLinecap="round" strokeWidth="9"/>
  <g stroke="#fff0c8" strokeWidth="3" fill="none" strokeLinecap="round">
   {Array.from({length:6},(_,i)=><path key={i} transform={`rotate(${60*i})`} d="M0 0V-40M-9-24L0-33L9-24M-7-11L0-18L7-11"/>)}
  </g>
 </>;
}

export function Christmas({colors,phase,entry}:Scene){
 return <>
  {[157,365,590,1290,1536,1760].map((x,i)=>{
   const y=[417,214,119,164,258,481][i],s=[1.54,1,.75,.72,1.02,1.5][i];
   return <g key={i} transform={`translate(${x} ${-680*(1-entry)}) rotate(${Math.sin(phase+i)*4})`}>
    <path d={`M0-4V${y}`} stroke={colors.accent} strokeWidth="2"/>
    <g transform={`translate(0 ${y}) scale(${s})`}><Bauble color={i%3===1?colors.accent:colors.detail}/></g>
   </g>;
  })}
  <path d="M0 912Q320 871 843 1006Q1334 1068 1920 873V1080H0Z" fill="#fff" opacity=".14"/>
  <path d="M0 1018Q342 904 983 1035T1920 954V1080H0Z" fill="#fff" opacity=".23"/>
  {Array.from({length:120},(_,i)=>{
   const y=(seed(i+9)+phase/(2*Math.PI)*(1+i%3))%1;
   return <circle key={i} cx={seed(i+72)*1920+30*Math.sin(phase+i)} cy={y*1140-30} r={1+seed(i)*5} fill="white" opacity={.12+seed(i+400)*.48}/>;
  })}
 </>;
}
