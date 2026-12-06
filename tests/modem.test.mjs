import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clock, duration, advance} from '../web/modem-model.mjs';

test('same measured bytes span dial-up to sub-millisecond fibre',()=>{
  assert.equal(clock(duration(102847,56)),'14.7 s');
  assert.equal(clock(duration(102847,1000000)),'<1 ms');
  assert.equal(duration(6650,53.2),1);
  assert.equal(clock(duration(1000000,14.4)),'9 min 16 s');
  assert.equal(clock(3661),'1 h 1 min 1 s');
  assert.equal(clock(59.99),'1 min 0 s');
});
test('accelerated playback and long frames stop exactly at the selected duration',()=>{
  assert.equal(advance(2,75,10,30),2.75);
  assert.equal(advance(3,30000,1,14.7),14.7);
  assert.equal(advance(3,-5,1,14.7),3);
});
