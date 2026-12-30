import {cssRGB,mixColors} from '../shared/color';
import {watercolorTone,watercolorRGB,WATERCOLOR_DEFAULT} from './WatercolorPalette';

export function inkPaint(base:string,spread:number){
 const color=(hex:string)=>watercolorTone(hex,base);
 const paper=color('#fff1e9');
 const diluted=(hex:string,amount=spread*.58)=>mixColors(color(hex),paper,amount);
 const original=base.toUpperCase()===WATERCOLOR_DEFAULT?[.76,.38,.4]:watercolorRGB('#c26166',base);
 const rgb=cssRGB(paper);
 const [red,green,blue]=original.map((v,i)=>v+(rgb[i]-v)*spread*.58);
 const rims=[[11,diluted('#b76f83',.15+spread*.2),.2],[2.2,diluted('#bc7585',.12+spread*.22),.13]] as const;
 return {
  ink:[red,green,blue],
  matrix:`0 0 0 0 ${red}  0 0 0 0 ${green}  0 0 0 0 ${blue}  0 0 0 .48 -.13`,
  stops:[[0,diluted('#eda4a7'),.62],[.52,diluted('#f3bcb8'),.6],[.85,diluted('#de929a'),.58],[1,diluted('#f1b8b9'),.58]] as const,
  washes:[diluted('#f7d5d0'),diluted('#d58b9a')],
  stroke:diluted('#c78594'),
  rims,rimColors:rims.map(([,tone,opacity])=>[...cssRGB(tone),opacity])
 };
}
