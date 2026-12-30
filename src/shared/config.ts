import {z} from 'zod';
import {isOccasion,occasionDefaults,occasionIds,occasions} from './occasions';
import {gardenPaletteIds} from './garden';
import {childhoodPaletteIds} from './childhood';
import {fireworksPaletteIds,heartsPaletteIds} from './festive';
import {vowsPaletteIds} from './vows';
import {isWeddingDate,weddingNames} from './wedding';
import {ornamentIds} from './ornaments';
import {nocturnePaletteIds} from './nocturne';
const oneLine=(maximum:number,label:string)=>z.string().trim().max(maximum,`${label} est limitée à ${maximum} caractères.`).refine(s=>!/[\r\n]/.test(s),`${label} doit tenir sur une seule ligne.`);
export const templateIds=['rose-poudre','bleu-minuit','ballon-enfance','feux-artifice','coeurs-aquarelle','jardin-mariage','sceau-voeux','minuit',...occasionIds] as const;
export type TemplateId=typeof templateIds[number];
export const isWeddingTemplate=(id:TemplateId)=>id==='jardin-mariage'||id==='sceau-voeux';
const newYearDefaults={year:'2027',newYearMessage:'Bonne et heureuse année',newYearPalette:'or'} as const;
export const isValidYear=(year:string)=>/^[1-9]\d{3}$/.test(year);
export const inputSchema = z.object({
  templateId:z.enum(templateIds),
  occasionSettings:z.partialRecord(z.enum(occasionIds),z.object({
   title:oneLine(60,'La ligne principale'),
   subtitle:oneLine(80,'La seconde ligne'),
   palette:z.number().int().nonnegative()
  })).default({}),
  year:z.string().default(newYearDefaults.year),
  newYearMessage:oneLine(60,'La ligne de vœux').default(newYearDefaults.newYearMessage),
  newYearPalette:z.enum(fireworksPaletteIds).default(newYearDefaults.newYearPalette),
  firstName:z.string().trim().max(30,'Le prénom est limité à 30 caractères.').refine(s=>!/[\p{Cc}\p{Cf}]/u.test(s),'Le prénom contient un caractère invisible non pris en charge.'),
  age:z.number().or(z.nan()),
  brideName:oneLine(30,'Le prénom de la mariée'),
  groomName:oneLine(30,'Le prénom du marié'),
  reverseNames:z.boolean(),
  weddingDate:z.string().max(10),
  gardenPalette:z.enum(gardenPaletteIds).default('ivoire'),
  childhoodPalette:z.enum(childhoodPaletteIds).default('ciel'),
  fireworksPalette:z.enum(fireworksPaletteIds).default('or'),
  heartsPalette:z.enum(heartsPaletteIds).default('rose'),
  vowsPalette:z.enum(vowsPaletteIds).default('or'),
  weddingMessage:oneLine(100,'La phrase du mariage'),
  showGoldNuggets:z.boolean(),
  ornament:z.enum(ornamentIds),
  nocturneColor:z.string().regex(/^#[0-9a-fA-F]{6}$/,'Choisissez une couleur valide.'),
  nocturnePalette:z.enum(nocturnePaletteIds),
  watercolorColor:z.string().regex(/^#[0-9a-fA-F]{6}$/,'Choisissez une couleur valide.'),
  messageLine1:oneLine(40,'La ligne 1'),
  messageLine2:oneLine(60,'La ligne 2'),
  durationSeconds:z.number().int().min(30).max(180)
}).superRefine((input,ctx)=>{
 for(const id of occasionIds){
  const settings=input.occasionSettings[id];
  if(settings&&settings.palette>=occasions[id].palettes.length)ctx.addIssue({code:'custom',path:['occasionSettings',id,'palette'],message:'Choisissez une palette valide.'});
 }
 if(isOccasion(input.templateId)){
  const settings=input.occasionSettings[input.templateId]??occasionDefaults(input.templateId);
  if(!settings.title&&!settings.subtitle)ctx.addIssue({code:'custom',path:['occasionSettings',input.templateId],message:'Renseignez au moins une ligne de texte.'});
 }else if(input.templateId==='minuit'){
  if(!isValidYear(input.year))ctx.addIssue({code:'custom',path:['year'],message:'Saisissez une année à quatre chiffres.'});
 }else if(isWeddingTemplate(input.templateId)){
  if(!input.brideName)ctx.addIssue({code:'custom',path:['brideName'],message:'Saisissez le prénom de la mariée.'});
  if(!input.groomName)ctx.addIssue({code:'custom',path:['groomName'],message:'Saisissez le prénom du marié.'});
  if(!isWeddingDate(input.weddingDate))ctx.addIssue({code:'custom',path:['weddingDate'],message:'Renseignez la date du mariage.'});
 }else{
  if(!input.firstName)ctx.addIssue({code:'custom',path:['firstName'],message:'Saisissez un prénom.'});
  if(!Number.isInteger(input.age)||input.age<1||input.age>120)ctx.addIssue({code:'custom',path:['age'],message:'L’âge doit être compris entre 1 et 120 ans.'});
 }
}).transform(input=>({...input,age:Number.isFinite(input.age)?input.age:50}));
export type BirthdayInput=z.infer<typeof inputSchema>;
export const defaults:BirthdayInput={...newYearDefaults,occasionSettings:{},templateId:'rose-poudre',firstName:'Prénom',age:50,brideName:'Prénom',groomName:'Prénom',reverseNames:false,weddingDate:'',gardenPalette:'ivoire',childhoodPalette:'ciel',vowsPalette:'or',fireworksPalette:'or',heartsPalette:'rose',weddingMessage:'',showGoldNuggets:true,ornament:'heart',watercolorColor:'#CF7E7F',nocturnePalette:'bleu-nuit',nocturneColor:'#20366F',messageLine1:'Joyeux',messageLine2:'Anniversaire',durationSeconds:45};
export const VIDEO={width:1920,height:1080,fps:30} as const;
export const templates=[
 {id:'rose-poudre',category:'birthday',name:'Aquarelle',description:'Encre, éclats & couleurs au choix'},
 {id:'bleu-minuit',category:'birthday',name:'Nocturne',description:'Étoiles, lumières & notes de musique'},
 {id:'ballon-enfance',category:'birthday',name:'Enfance',description:'Ballons, guirlande & pastels'},
 {id:'feux-artifice',category:'birthday',name:'Éclats',description:'Feux d’artifice & ciel aquarelle'},
 {id:'coeurs-aquarelle',category:'birthday',name:'Tendresse',description:'Cœurs flottants & aquarelle pastel'},
 {id:'jardin-mariage',category:'wedding',name:'Jardin',description:'Feuillage animé & colombe'},
 {id:'sceau-voeux',category:'wedding',name:'Vœux',description:'Enveloppe, cachet de cire & calligraphie'},
 {id:'minuit',category:'new-year',name:'Minuit',description:'Feux d’artifice & année métallisée'},
 ...occasionIds.map(id=>({id,category:id,name:occasions[id].name,description:occasions[id].description})),
] as const;
export type EventCategory=typeof templates[number]['category'];
function safeName(value:string){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'invite';}
const birthdaySlug:Record<string,string>={'rose-poudre':'aquarelle','bleu-minuit':'nocturne','ballon-enfance':'enfance','feux-artifice':'eclats','coeurs-aquarelle':'tendresse'};
export function filename(p:BirthdayInput){
 if(isOccasion(p.templateId))return `${p.templateId}_${p.durationSeconds}s.mp4`;
 if(p.templateId==='minuit')return `nouvel_an_${p.year}_${p.durationSeconds}s.mp4`;
 if(isWeddingTemplate(p.templateId))return `mariage_${weddingNames(p).map(safeName).join('-')}_${p.weddingDate}_${p.durationSeconds}s.mp4`;
 return `anniversaire_${safeName(p.firstName)}_${p.age}ans_${birthdaySlug[p.templateId]??p.templateId}_${p.durationSeconds}s.mp4`;
}
