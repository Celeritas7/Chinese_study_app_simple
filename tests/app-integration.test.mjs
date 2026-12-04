import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture,A,B } from './fixture.mjs';
import { appFixture,findNode } from './app-fixture.mjs';
const tables=['chinese_study_app_hanzi_database','chinese_study_app_user_word_ratings'];

test('actual word hook paginates through one original-owner operation and publishes mapped rows',async()=>{
  const f=fixture(tables);await f.access.ready;let count=0;
  f.setReply(async()=>new Response(JSON.stringify(++count===1?Array.from({length:1000},(_,i)=>({id:i+1,hanzi:'字'})):[{id:1001,hanzi:'学'}])));
  const app=appFixture(f.access);app.run("useWords('HSK_1')");await app.runEffects();
  assert.equal(f.calls.length,2);assert.ok(app.updates.some(value=>Array.isArray(value)&&value.length===1001&&value[1000].hz==='学'));
  assert.ok(f.calls.every(([,options])=>new Headers(options.headers).get('authorization')==='Bearer fixture-a'));f.access.close();
});
test('actual word hook never publishes a page completed after an account boundary',async()=>{
  const f=fixture(tables);await f.access.ready;f.setReply(async()=>{f.change(B);return new Response('[{"id":1,"hanzi":"private"}]');});
  const app=appFixture(f.access);app.run("useWords('HSK_1')");await app.runEffects();
  assert.ok(!app.updates.some(value=>Array.isArray(value)&&value.some(item=>item.hz==='private')));f.access.close();
});
test('actual sample-rating handler retains a local result without targeting live word IDs',async()=>{
  const f=fixture(tables);await f.access.ready;const app=appFixture(f.access);
  const tree=app.run("Study({source:{key:'HSK_1',level:'H1',label:'Fixture'},onBack:()=>{}})");
  const button=findNode(tree,node=>node.type==='button'&&String(node.props.className||'').startsWith('rrb'));
  assert.ok(button);await button.props.onClick();
  assert.equal(f.calls.length,0);assert.equal(f.retained().length,1);
  assert.equal(f.retained()[0].value.source,'sample');assert.equal(f.retained()[0].owner,A);f.access.close();
});
test('actual canvas checkpoints survive an account boundary under the original owner',async()=>{
  const f=fixture(tables);await f.access.ready;const app=appFixture(f.access);
  app.context.owner=A;const tree=app.run('DrawCanvas({owner,wordId:7,clearRef:{current:null}})');
  const canvas=findNode(tree,node=>node.type==='canvas');const drawing={scale(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},clearRect(){},drawImage(){}};
  canvas.props.ref.current={width:100,height:100,getContext:()=>drawing,getBoundingClientRect:()=>({width:50,height:50,left:0,top:0}),toDataURL:()=> 'data:image/png;base64,fixture-ink'};
  await app.runEffects();canvas.props.onMouseDown({clientX:1,clientY:1});canvas.props.onMouseMove({clientX:2,clientY:2,preventDefault(){}});canvas.props.onMouseUp();
  f.change(B);assert.equal(f.retained()[0].owner,A);assert.equal(f.retained()[0].value.png,'data:image/png;base64,fixture-ink');
  await f.access.verify();assert.equal(f.access.recover('ink:7',A),null);assert.equal(f.values.get('unrelated-pack'),'keep');f.access.close();
});
test('actual page pins the tested SDK and preserves legacy shared rating shape',async()=>{
  const f=fixture(tables);await f.access.ready;const app=appFixture(f.access);
  assert.match(app.html,/@supabase\/supabase-js@2\.120\.0/);assert.doesNotMatch(app.html,/supabase\s*\.\s*from|signUp\(/);
  app.context.owner=A;await app.run('saveRating(7,3,owner)');
  const payload=JSON.parse(f.calls[0][1].body);assert.equal(payload.word_id,7);assert.equal(payload.rating,3);assert.equal('user_id' in payload,false);f.access.close();
});
test('actual rating requires a matching representation before confirming the receipt',async()=>{
  for(const response of ['[]','null','{"word_id":8,"rating":3}']){
    const f=fixture(tables);await f.access.ready;f.setReply(async()=>new Response(response));
    const app=appFixture(f.access);app.context.owner=A;
    await assert.rejects(app.run('saveRating(7,3,owner)'));
    assert.equal(f.retained()[0].state,'uncertain');assert.equal(f.calls.length,1);f.access.close();
  }
});
test('actual navigation reset archives ink without writing a blank replacement',async()=>{
  const f=fixture(tables);await f.access.ready;const app=appFixture(f.access);app.context.owner=A;app.context.clearRef={current:null};
  const tree=app.run('DrawCanvas({owner,wordId:7,clearRef})'),canvas=findNode(tree,node=>node.type==='canvas');
  let pixels='blank';const drawing={scale(){},beginPath(){},moveTo(){},lineTo(){},stroke(){pixels='ink';},clearRect(){pixels='blank';},drawImage(){pixels='ink';}};
  canvas.props.ref.current={width:100,height:100,getContext:()=>drawing,getBoundingClientRect:()=>({width:50,height:50,left:0,top:0}),toDataURL:()=>pixels};
  const cleanup=await app.runEffects();canvas.props.onMouseDown({clientX:1,clientY:1});canvas.props.onMouseMove({clientX:2,clientY:2,preventDefault(){}});canvas.props.onMouseUp();
  app.context.clearRef.current();for(const stop of cleanup)if(typeof stop==='function')stop();
  assert.equal(pixels,'blank');assert.deepEqual(f.retained().map(entry=>entry.value.png),['ink']);
  assert.equal(f.access.recover('ink:7',A).value.png,'ink');
  // Explicit Clear is a separate action and creates a new empty document while
  // retaining the archived ink; the latest same-tab checkpoint wins timestamp ties.
  const next=appFixture(f.access);next.context.owner=A;const nextTree=next.run('DrawCanvas({owner,wordId:7,clearRef:{current:null}})');
  findNode(nextTree,node=>node.type==='canvas').props.ref.current=canvas.props.ref.current;
  await next.runEffects();findNode(nextTree,node=>node.type==='button').props.onClick();
  assert.deepEqual(f.retained().map(entry=>entry.value.png),['ink','blank']);assert.equal(f.access.recover('ink:7',A).value.png,'blank');f.access.close();
});
test('unattributed canvas quota failure is nonrecursive and remains available for local export',async()=>{
  const f=fixture(tables);await f.access.ready;f.access.checkpoint('private-a','ink:7',{png:'private'},A);f.change(null);
  let attempts=0;f.storage.setItem=()=>{attempts++;throw Error('quota');};
  const app=appFixture(f.access),tree=app.run("DrawCanvas({owner:'unattributed',wordId:7,clearRef:{current:null}})");
  const canvas=findNode(tree,node=>node.type==='canvas'),drawing={scale(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},clearRect(){},drawImage(){}};
  canvas.props.ref.current={width:100,height:100,getContext:()=>drawing,getBoundingClientRect:()=>({width:50,height:50,left:0,top:0}),toDataURL:()=> 'sample-ink'};
  await app.runEffects();assert.equal(attempts,0);
  canvas.props.onMouseDown({clientX:1,clientY:1});canvas.props.onMouseMove({clientX:2,clientY:2,preventDefault(){}});canvas.props.onMouseUp();
  assert.equal(attempts,1);assert.equal(app.alerts.length,1);
  const exported=f.access.unattributedRecovery();assert.equal(exported.length,1);assert.equal(exported[0].value.png,'sample-ink');assert.equal(exported[0].owner,'unattributed');
  f.change(B);await f.access.verify();assert.throws(()=>f.access.unattributedRecovery());assert.deepEqual(f.access.recovery(),[]);f.access.close();
});
