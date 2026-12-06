import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore,step,budget} from '../web/modem-pool/model.mjs';
test('capacity, redial and sponsorship',()=>{
 let s=step(initial(),'dial');
 assert.deepEqual(s,{lines:72,on:72,busy:1});
 assert.deepEqual(budget(s),{monthly:4320,annual:51840,short:1,extra:60});
 s=step(s,'resize',73);
 assert.equal(s.busy,1);
 assert.deepEqual(step(s,'retry'),{lines:73,on:73,busy:0});
 assert.deepEqual(step(step(s,'drop'),'retry'),{lines:73,on:72,busy:0});
});
test('a rush, fewer lines and invalid saved setups',()=>{
 const s=step(step(initial(),'resize',75),'dial',10);
 assert.deepEqual(s,{lines:75,on:75,busy:7});
 assert.deepEqual(step(s,'resize',3),{lines:3,on:3,busy:79});
 assert.deepEqual(restore(new URLSearchParams(s)),s);
 for(const q of ['lines=5&on=6&busy=1','lines=-1','lines=1&on=0&busy=999999'])
  assert.deepEqual(restore(new URLSearchParams(q)),initial());
});
