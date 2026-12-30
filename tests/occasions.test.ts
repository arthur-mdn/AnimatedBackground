import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {defaults,filename,inputSchema,templates} from '../src/shared/config';
import {occasionDefaults,occasionIds,occasions} from '../src/shared/occasions';
import {OccasionBackdrop} from '../src/video/Occasion';
import {EventSelector} from '../src/web/EventSelector';

for(const templateId of occasionIds){
 test(`${templateId} accepte une ou deux lignes sans imposer les champs d’un autre événement`,()=>{
  const base={...defaults,templateId,firstName:'',age:NaN,weddingDate:'',year:''};
  assert.equal(templates.find(t=>t.id===templateId)?.category,templateId);
  assert.equal(filename(inputSchema.parse(base)),templateId+'_45s.mp4');
  const settings=occasionDefaults(templateId);
  const parse=(patch:Partial<typeof settings>)=>inputSchema.safeParse({...base,occasionSettings:{[templateId]:{...settings,...patch}}});
  for(const palette of occasions[templateId].palettes.keys())assert.ok(parse({palette}).success);
  assert.ok(parse({title:'',subtitle:'Bienvenue à tous'}).success);
  assert.ok(parse({title:'À bientôt',subtitle:''}).success);
  for(const patch of [{title:' ',subtitle:''},{title:'a\nb'},{subtitle:'a'.repeat(81)},{title:'a'.repeat(61)},{palette:-1},{palette:occasions[templateId].palettes.length}])assert.equal(parse(patch).success,false);
 });
 test(`${templateId} propose un décor animé déterministe`,()=>{
  const render=(frame:number)=>renderToStaticMarkup(createElement(OccasionBackdrop,{id:templateId,palette:0,frame,total:900}));
  const still=render(360);
  assert.ok(!still.includes('NaN'));
  assert.ok(still===render(360));
  assert.ok(still!==render(410));
 });
}

test('Les réglages restent indépendants et les anciens formulaires restent lisibles',()=>{
 const {occasionSettings,...legacy}=defaults;
 assert.deepEqual(inputSchema.parse(legacy).occasionSettings,{});
 const saved={...defaults,templateId:'bienvenue',occasionSettings:{
  bienvenue:{title:'  Bienvenue à Lyon ! ',subtitle:'',palette:2},
  halloween:{title:'',subtitle:'',palette:1}
 }};
 const result=inputSchema.parse(saved);
 assert.equal(result.occasionSettings.bienvenue?.title,'Bienvenue à Lyon !');
 assert.equal(result.occasionSettings.halloween?.palette,1);
 assert.equal(inputSchema.safeParse({...saved,templateId:'halloween'}).success,false);
});

test('Le chevron commande le groupe de choix supplémentaires et indique le thème courant',()=>{
 const html=renderToStaticMarkup(createElement(EventSelector,{category:'paques',onSelect:()=>{}}));
 assert.match(html,/aria-expanded="false" aria-controls="extra-events"/);
 assert.match(html,/id="extra-events"[^>]*hidden/);
 for(const id of occasionIds)assert.ok(html.includes(occasions[id].name));
 assert.equal((html.match(/aria-pressed="true"/g)??[]).length,1);
});
