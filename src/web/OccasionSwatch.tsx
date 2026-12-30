import {occasions,type OccasionId} from '../shared/occasions';
import {Bauble,Egg,Pumpkin,sparkle} from '../video/SeasonalArt';
import {Firework} from '../video/Festive';
import {FestivePalette} from '../video/FestivePalette';
import {fireworksPalettes} from '../shared/festive';

export function OccasionSwatch({id,palette}:{id:OccasionId;palette:number}){
 const colors=occasions[id].palettes[palette];
 return <span className="swatch" aria-hidden="true">
  <svg width="56" height="56" viewBox="-140 -140 280 280" style={{background:colors.sky}}>
   {id==='halloween'&&<><circle cx="73" cy="-79" r="44" fill={colors.ink}/><g transform="translate(-12 33)"><Pumpkin/></g></>}
   {id==='paques'&&<><g transform="translate(-41 -9) rotate(-17)"><Egg color={colors.accent}/></g><g transform="translate(48 33) rotate(15) scale(.8)"><Egg color={colors.detail} pattern={1}/></g></>}
   {id==='noel'&&<><path d="M0-140V-66" stroke={colors.accent} strokeWidth="5"/><g transform="translate(0 26) scale(1.17)"><Bauble color={colors.detail}/></g></>}
   {id==='bienvenue'&&<><rect x="-106" y="-106" width="212" height="212" fill="none" stroke="#c9a463" strokeWidth="4"/>
    {[-1,1].map(s=><path key={s} transform={`scale(${s})`} fill={colors.accent} d="M-136-132Q-10-144 12-84Q-68-65-136-132Q-36-55-80 27Q-135-5-136-132"/>)}
    <text textAnchor="middle" y="58" fontFamily="Celebration" fontSize="165" fill={colors.ink}>B</text></>}
   {id==='felicitations'&&<FestivePalette kind="fireworks" fireworks={fireworksPalettes[palette].id}><g transform="scale(5)"><Firework x={0} y={0} radius={26} progress={.44} compact/></g></FestivePalette>}
   {id==='message-libre'&&<g fill={colors.accent}><path d={sparkle} transform="translate(0 -10) scale(64)"/><path d={sparkle} transform="translate(69 -72) scale(23)"/>
    {[-1,1].map(s=><path key={s} transform={`scale(${s})`} d="M-140-40Q10-140 140-88Q10-163-140-55Z"/>)}</g>}
  </svg>
 </span>;
}
