import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults,inputSchema,filename,templates} from '../src/shared/config';
import {festiveBurstProgress} from '../src/video/Festive';

for(const templateId of ['feux-artifice','coeurs-aquarelle'] as const){
 test(`${templateId}: birthday validation and filename`,()=>{
  const input={...defaults,templateId};assert.equal(inputSchema.safeParse(input).success,true);
  assert.equal(inputSchema.safeParse({...input,firstName:''}).success,false);
  assert.equal(inputSchema.safeParse({...input,age:0}).success,false);
  assert.equal(templates.find(t=>t.id===templateId)?.category,'birthday');
  assert.match(filename(input),new RegExp(templateId==='feux-artifice'?'eclats':'tendresse'));
 });
}
test('firework cycles close at the last encoded frame for every supported duration',()=>{
 for(const seconds of [30,45,61,180])for(const offset of [.15,.4,.62,.85]){
  const total=seconds*30;assert.ok(Math.abs(festiveBurstProgress(0,total,offset)-festiveBurstProgress(total-1,total,offset))<1e-10);
  for(const frame of [0,1,200,total-1]){const progress=festiveBurstProgress(frame,total,offset);assert.ok(progress>=0&&progress<1);}
 }
});

test('festive palettes are validated for each template',()=>{
 for(const [templateId,key,ids] of [
  ['feux-artifice','fireworksPalette',['or','emeraude','prune','argent']],
  ['coeurs-aquarelle','heartsPalette',['rose','peche','lilas','sauge']],
 ] as const){
  for(const id of ids){
   const input={...defaults,templateId,[key]:id};
   assert.equal(inputSchema.parse(input)[key],id);
  }
  assert.equal(inputSchema.safeParse({...defaults,templateId,[key]:'invalid'}).success,false);
 }
});
