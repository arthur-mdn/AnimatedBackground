import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inkState,inkOutline,interiorContours} from '../src/video/inkMotion';
import {inkPaint} from '../src/video/inkPaint';
import {watercolorColors} from '../src/video/WatercolorPalette';
import {nuggetPose,nuggetShape,NUGGET_COUNT} from '../src/video/GoldNuggets';

test('Aquarelle GPU et SVG partagent les mêmes pigments et bordures, même en couleur personnalisée',()=>{
 for(const base of [...watercolorColors.map(p=>p.value),'#002F85','#FFFACA']){
  for(const spread of [0,.5,1]){
   const paint=inkPaint(base,spread);
   const matrix=paint.matrix.split(/\s+/).map(Number);
   assert.deepEqual(paint.ink,[matrix[4],matrix[9],matrix[14]]);
   paint.rims.forEach(([,css,opacity],i)=>{
    const [r,g,b,a]=paint.rimColors[i];
    assert.equal(a,opacity);
    assert.equal(`rgb(${[r,g,b].map(v=>Math.round(255*v)).join(' ')})`,css);
   });
  }
 }
});

test('Le fond réutilisable reste indépendant des mouvements du bord et des pépites',()=>{
 for(const total of [1350,5400]){
  const a=inkState(510,total),b=inkState(570,total);
  assert.deepEqual([a.spread,a.water],[b.spread,b.water]);
  assert.equal(interiorContours(a.water.phase).length,12);
  for(const [seed,opposite] of [[13,false],[47,true]] as const){
   const outline=(state:typeof a)=>inkOutline(state.radius,opposite?8:3,.98,state.edge.phase);
   assert.notEqual(outline(a),outline(b));
   for(let i=0;i<NUGGET_COUNT;i++){
    const pose=(frame:number)=>{
     const {water,spread}=inkState(frame,total);
     return nuggetPose(nuggetShape(i,seed),i,seed,opposite,frame,total,spread,water);
    };
    assert.deepEqual(pose(0),pose(total-1));
    assert.notDeepEqual(pose(510),pose(570));
   }
  }
 }
});
