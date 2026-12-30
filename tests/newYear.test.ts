import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults,filename,inputSchema,templates} from '../src/shared/config';
import {fireworksPaletteIds} from '../src/shared/festive';
import {yearDigitProgress} from '../src/video/NewYear';

const input={...defaults,templateId:'minuit' as const};

test('Minuit affiche les vœux et l’année sans exiger les autres champs',()=>{
 const parsed=inputSchema.parse({...input,firstName:'',age:NaN,brideName:'',groomName:'',weddingDate:''});
 assert.equal(templates.find(t=>t.id===parsed.templateId)?.category,'new-year');
 assert.equal(`${parsed.newYearMessage} ${parsed.year}`,'Bonne et heureuse année 2027');
 assert.equal(filename(parsed),'nouvel_an_2027_45s.mp4');
 const custom=inputSchema.parse({...input,year:'2032',newYearMessage:'  Meilleurs vœux ! ',durationSeconds:60});
 assert.equal(custom.newYearMessage,'Meilleurs vœux !');
 assert.equal(filename(custom),'nouvel_an_2032_60s.mp4');
 assert.equal(inputSchema.parse({...input,newYearMessage:''}).newYearMessage,'');
});

test('Année à quatre chiffres, vœux sur une ligne et palettes indépendantes',()=>{
 for(const year of ['','0000','0202','202','20ab','20270','../2']){
  assert.equal(inputSchema.safeParse({...input,year}).success,false);
  assert.equal(inputSchema.safeParse({...defaults,year}).success,true);
 }
 for(const newYearMessage of ['a\nb','x'.repeat(61)])assert.equal(inputSchema.safeParse({...input,newYearMessage}).success,false);
 for(const newYearPalette of fireworksPaletteIds){
  const parsed=inputSchema.parse({...input,newYearPalette});
  assert.equal(parsed.newYearPalette,newYearPalette);
  assert.equal(parsed.fireworksPalette,'or');
 }
 assert.equal(inputSchema.safeParse({...input,newYearPalette:'inconnue'}).success,false);
});

test('Les réglages déjà enregistrés conservent leur modèle et leurs champs',()=>{
 const {year,newYearMessage,newYearPalette,...saved}={...defaults,templateId:'feux-artifice',firstName:'Léa'};
 const parsed=inputSchema.parse(saved);
 assert.equal(parsed.templateId,'feux-artifice');
 assert.equal(parsed.firstName,'Léa');
 assert.equal(parsed.year,year);
 assert.equal(parsed.newYearMessage,newYearMessage);
 assert.equal(parsed.newYearPalette,newYearPalette);
});

test('Les chiffres se révèlent dans l’ordre et la sortie est symétrique',()=>{
 for(const total of [900,1350,5400])for(const message of [true,false]){
  for(let i=0;i<4;i++){
   assert.equal(yearDigitProgress(0,total,i,message),0);
   assert.equal(yearDigitProgress(270,total,i,message),1);
   for(let f=0;f<=270;f++){
    const current=yearDigitProgress(f,total,i,message);
    assert.equal(current,yearDigitProgress(total-1-f,total,i,message));
    if(i>0)assert.ok(current<=yearDigitProgress(f,total,i-1,message));
   }
  }
  assert.ok(yearDigitProgress(90,total,0,message)>yearDigitProgress(90,total,3,message));
 }
});
