// TRAIN-001: test existing inline trainMotion against a minimal DOM/RAF stub.
// This is deterministic logic coverage, not a browser or visual regression test.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const source = fs.readFileSync(path.join(__dirname, '..', 'sticker-lab-02.html'), 'utf8');
const lines = source.split(/\r?\n/);
const helpers = lines.find(line => line.startsWith('const clamp=') && line.includes('smooth='));
const begin = lines.findIndex(line => line.startsWith('const trainMotion=(()=>{'));
const end = lines.findIndex((line, i) => i > begin && line.trim() === '})();');
assert(helpers && begin >= 0 && end > begin, 'trainMotion source boundary changed; review test');
const make = new Function('reduceFlag', `
  const elem=()=>({style:{getPropertyValue:()=>1},setAttribute(k,v){this[k]=v},append(){}});
  const els=Object.fromEntries(['far','near','tunnel','steam-particles','pause'].map(k=>[k,elem()]));
  const sel={'.railscene .rail':elem(),'.train-assembly':elem(),'.drive-rod':elem(),'.journeylabel':elem()};
  const wheels=[elem(),elem()];
  const $=k=>els[k],document={querySelector:k=>sel[k],querySelectorAll:()=>wheels,createElementNS:()=>elem()};
  const matchMedia=()=>({matches:reduceFlag}),requestAnimationFrame=()=>1;
  ${helpers}
  ${lines.slice(begin,end+1).join('\n')}
  return {trainMotion,els,sel,wheels};
`);
for (const reduced of [false,true]) {
  const {trainMotion:t,els}=make(reduced);
  const step=n=>{for(let i=0;i<n;i++){
    const a=t.getState();t.step(.05);t.render();const b=t.getState();
    assert(b.dist>=a.dist && b.speed>=0 && b.speed<=1,'range and distance monotonic');
    assert(b.particles<=18,'particle pool limit');
  }};
  step(20);
  t.targetSpeed(0);step(20);
  const braking=t.getState();
  assert(braking.speed>0 && braking.speed<1 && braking.phase==='braking');
  step(60);
  const stop=t.getState();
  assert.equal(stop.speed,0);assert.equal(stop.phase,'stopped');
  const position=els.near.style.transform;
  step(100);
  assert.equal(t.getState().dist,stop.dist);
  assert.equal(els.near.style.transform,position);
  assert.equal(t.getState().particles,0);
  t.targetSpeed(1);
  const start=t.getState();
  assert(reduced ? start.particles===0 : start.particles>0);
  step(5);assert.equal(t.getState().speed,0);
  step(90);assert.equal(t.getState().speed,1);assert.equal(t.getState().phase,'running');
  t.targetSpeed(0);step(20);
  const before=t.getState();
  t.targetSpeed(1);
  assert.equal(t.getState().dist,before.dist);
  assert.equal(t.getState().speed,before.speed);
  step(100);assert.equal(t.getState().speed,1);
  console.log('PASS: trainMotion, reduced motion='+reduced);
}
