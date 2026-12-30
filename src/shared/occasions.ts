import {fireworksPalettes} from './festive';
import {gardenPalettes} from './garden';

export const occasionIds=['halloween','paques','noel','bienvenue','felicitations','message-libre'] as const;
export type OccasionId=typeof occasionIds[number];
export const isOccasion=(id:string):id is OccasionId=>occasionIds.some(value=>value===id);

export type OccasionColors={
 name:string;sky:string;edge:string;ink:string;accent:string;detail:string;
};
const nightColors=fireworksPalettes.map(p=>({
 name:p.name,sky:p.paper,edge:p.background,ink:p.light,accent:p.face,detail:p.accent
}));
const gardenColors=gardenPalettes.map(p=>({
 name:p.name,sky:p.background,edge:p.background,ink:p.text,accent:p.swatch,detail:p.secondary
}));

type Occasion={
 name:string;description:string;title:string;subtitle:string;palettes:readonly OccasionColors[];
};
export const occasions:Record<OccasionId,Occasion>={
 halloween:{
  name:'Halloween',description:'Citrouilles, lune & chauves-souris',title:'Joyeux Halloween',subtitle:'Des bonbons ou un sort !',
  palettes:[
   {name:'Crépuscule',sky:'#503558',edge:'#120e28',ink:'#ffe2a6',accent:'#ff923c',detail:'#d97c69'},
   {name:'Nuit de brume',sky:'#255265',edge:'#081424',ink:'#ffedc5',accent:'#ffba5e',detail:'#6cabaa'},
   {name:'Braise',sky:'#783436',edge:'#230f20',ink:'#ffe7bd',accent:'#ffa448',detail:'#ff8860'}
  ]
 },
 paques:{
  name:'Pâques',description:'Œufs peints & prairie fleurie',title:'Joyeuses Pâques',subtitle:'À la chasse aux œufs !',
  palettes:[
   {name:'Prairie',sky:'#fffdf0',edge:'#dcecd4',ink:'#426858',accent:'#90b790',detail:'#e99a83'},
   {name:'Lilas',sky:'#fffaf6',edge:'#e6def6',ink:'#695783',accent:'#af98d1',detail:'#e596aa'},
   {name:'Pêche',sky:'#fffaf1',edge:'#fce2cc',ink:'#955447',accent:'#e39473',detail:'#8dbfba'}
  ]
 },
 noel:{
  name:'Noël',description:'Boules suspendues & flocons',title:'Joyeux Noël',subtitle:'Et de belles fêtes de fin d’année',
  palettes:[
   {name:'Sapin & or',sky:'#1c5145',edge:'#041e20',ink:'#fff2d1',accent:'#f2c578',detail:'#c53b44'},
   {name:'Rouge velours',sky:'#8c2839',edge:'#310e20',ink:'#fff1d2',accent:'#edcd88',detail:'#bb6a5a'},
   {name:'Nuit polaire',sky:'#284f78',edge:'#08182f',ink:'#f0f8ff',accent:'#c9e6ff',detail:'#6097ca'}
  ]
 },
 bienvenue:{name:'Bienvenue',description:'Feuillage & cadre doré',title:'Bienvenue',subtitle:'Merci d’être parmi nous',palettes:gardenColors},
 felicitations:{name:'Félicitations',description:'Feux d’artifice & étoiles',title:'Félicitations',subtitle:'Bravo pour cette belle réussite !',palettes:nightColors},
 'message-libre':{name:'Message libre',description:'Ondulations & reflets de lumière',title:'Votre message',subtitle:'',palettes:nightColors}
};

export const occasionDefaults=(id:OccasionId)=>({title:occasions[id].title,subtitle:occasions[id].subtitle,palette:0});
