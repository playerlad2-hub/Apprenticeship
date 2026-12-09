#!/usr/bin/env node
/* Offline regression checks for the original Saville practice bank and engine.
 * Run: node tests/check_saville.cjs
 * No packages, network, browser, accounts or credentials are required.
 * A minimal DOM exercises the real event handlers; this does not test CSS layout.
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, 'site');
const STORE = 'career_plus_saville_training_v1';
const START = Date.parse('2026-12-09T12:00:00.000Z');
const plain = value => JSON.parse(JSON.stringify(value));
const items = record => record.sections.flatMap(section => section.items);
const key = d => `${d.a}:${d.s}:${d.i}:${d.l}:${d.v}`;
const tests = [];
function test(name, run) { tests.push({name, run}); }

function harness(options = {}) {
  let now = options.now ?? START;
  const storage = options.storage || new Map();
  const nodes = new Map(), documentEvents = new Map(), windowEvents = new Map();
  const intervals = [], blobs = new Map(), downloads = [];
  let nextUrl = 0;
  class Element {
    constructor(selector = '') {
      this.selector = selector;this.innerHTML = '';this.textContent = '';this.value = '';
      this.disabled = false;this.hidden = false;this.open = false;this.dataset = {};
      this.listeners = new Map();this.children = new Map();
      this.classList = {add() {}, remove() {}, toggle() {}};
    }
    querySelector(selector) {
      if(!this.children.has(selector))this.children.set(selector,new Element(selector));
      return this.children.get(selector);
    }
    querySelectorAll() { return []; }
    addEventListener(name, callback) { this.listeners.set(name, callback); }
    focus() {}
    scrollIntoView() {}
    setAttribute() {}
    remove() {}
    append() {}
    close() { this.open = false; }
    showModal() { this.open = true; }
    closest() { return this; }
    matches() { return false; }
    click() {
      if(this.download) downloads.push({name:this.download,blob:blobs.get(this.href)});
      if(this.onclick)this.onclick({target:this,preventDefault(){}});
    }
  }
  const node = selector => {
    if(!nodes.has(selector))nodes.set(selector,new Element(selector));
    return nodes.get(selector);
  };
  const document = {
    querySelector:node,querySelectorAll:()=>[],
    addEventListener:(name,callback)=>documentEvents.set(name,callback),
    createElement:tag=>new Element(tag),body:new Element('body'),hidden:false
  };
  class FakeDate extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  }
  const math = Object.create(Math);math.random = () => 0.2718281828;
  const window = {
    addEventListener:(name,callback)=>windowEvents.set(name,callback),
    scrollTo(){},scrollY:0,open(){},print(){}
  };
  const context = {
    window,document,Date:FakeDate,Math:math,console,Blob,URLSearchParams,
    location:{search:'',hash:''},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},
    URL:{createObjectURL(blob){const u='blob:test-'+(++nextUrl);blobs.set(u,blob);return u;},revokeObjectURL(){}},
    setInterval(callback){intervals.push(callback);return intervals.length;},
    clearInterval(){},setTimeout(){return 1;},clearTimeout(){}
  };
  vm.createContext(context);
  for(const file of ['saville-core.js','saville-visual.js','saville-jlr.js','saville.js']) {
    const source = fs.readFileSync(path.join(SITE,file),'utf8');
    vm.runInContext(source,context,{filename:file,timeout:15000});
  }
  assert.ok(window.SavillePractice,'The public practice interface must initialise');
  const click = (action, data={}) => {
    const target=new Element();target.dataset={sv:action,...data};
    documentEvents.get('click')({target,preventDefault(){}});
  };
  const confirm = () => {
    assert.equal(node('#sv-dialog').open,true,'A confirmation should be visible');
    const accept=node('#sv-dialog').querySelector('[data-sv="dialog-accept"]');
    assert.equal(typeof accept.onclick,'function');accept.click();
  };
  return {
    api:window.SavillePractice,window,storage,node,downloads,click,confirm,
    get now(){return now;},advance(ms){now+=ms;},
    tick(){intervals.forEach(callback=>callback());},
    emit(name){(windowEvents.get(name)||documentEvents.get(name))?.();},
    async import(payload, size) {
      const json=typeof payload==='string'?payload:JSON.stringify(payload);
      let read=false;
      const file={size:size??Buffer.byteLength(json),async text(){read=true;return json;}};
      node('#sv-import').listeners.get('change')({target:{files:[file],value:'selected'}});
      // importProgress is deliberately private and reached through the real file-input handler.
      await new Promise(resolve=>setImmediate(resolve));
      return read;
    }
  };
}

function config(overrides={}) {
  return {profileId:'comprehension',mode:'learn',area:'numerical',count:5,level:'standard',multiplier:1,topic:'',custom:false,seconds:{},...overrides};
}
function finishLearning(h) {
  const current=h.api.getState().active;
  if(current.phase==='intro')h.click('begin');
  h.click('submit-section');h.confirm();
  return h.api.getState().history.at(-1);
}
function completedFixture() {
  const h=harness();h.api.startNew(config());h.click('begin');
  let r=h.api.getState().active;const ds=items(r), qs=ds.map(h.api.question);
  h.advance(1000);h.click('answer',{choice:String(qs[0].answer)});
  h.click('next');h.advance(2000);h.click('answer',{choice:String((qs[1].answer+1)%qs[1].options.length)});
  h.click('next');h.advance(3000);h.click('next');
  h.click('hint');h.advance(4000);h.click('answer',{choice:String(qs[3].answer)});
  h.click('next');h.advance(5000);
  r=finishLearning(h);
  return {h,record:r};
}

test('Published presets build deterministic, complete forms without duplicate items within a section', () => {
  const expected={comprehension:570,analysis:1080,analysis_vn:1440,technical:600,apprentice:1290};
  for(const [profileId,seconds] of Object.entries(expected)) {
    const a=harness(), b=harness(), c=config({mode:'mock',profileId});
    a.api.startNew(c);b.api.startNew(c);
    const first=a.api.getState().active, second=b.api.getState().active;
    assert.ok(first,`${profileId}: a form should be created`);
    assert.ok(a.api.validRecord(first,true),`${profileId}: generated record must validate`);
    assert.equal(first.sections.reduce((sum,s)=>sum+s.seconds,0),seconds);
    assert.deepEqual(plain(first.sections),plain(second.sections),'Same seed inputs must reconstruct the same form');
    for(const section of first.sections) {
      const signatures=section.items.map(d=>{const q=a.api.question(d);return q.stimulus+'|'+q.prompt;});
      assert.equal(new Set(signatures).size,signatures.length,`${profileId}/${section.area}: avoid repeated content in a fresh mixed form`);
      section.items.forEach(d=>{
        const q=a.api.question(d),q2=b.api.question(d);
        assert.deepEqual(plain(q),plain(q2),'A descriptor must reconstruct the same question and option order');
        assert.ok(q.explanation&&q.tip&&q.steps.length,'Each item must teach its method');
      });
    }
    a.api.startNew(c);a.confirm();
    const fresh=a.api.getState().active;
    assert.notEqual(fresh.form,first.form);
    assert.notDeepEqual(items(fresh).map(key),items(first).map(key),'A new form should use new descriptors');
  }
});

test('Scoring separates omissions, answered accuracy, completion, hints and elapsed time', () => {
  const {h,record}=completedFixture(),s=h.api.summary(record);
  assert.equal(record.status,'complete');assert.ok(h.api.validRecord(record));
  assert.equal(s.total,5);assert.equal(s.answered,3);assert.equal(s.correct,2);
  assert.equal(s.score,40);assert.equal(s.accuracy,67);assert.equal(s.completion,60);
  assert.equal(s.hinted,1);assert.equal(s.seconds,15);
  assert.equal(record.used[0],15);assert.equal(s.skills.numerical.total,5);
  assert.equal(Object.values(s.topics).reduce((n,t)=>n+t.total,0),5);
});

test('Exact replay preserves descriptor identity; mistake retry includes errors, omissions and hints only', () => {
  const {h,record}=completedFixture(),before=JSON.stringify(record);
  h.api.startNew(record.config,record);
  let replay=h.api.getState().active;
  assert.equal(replay.kind,'replay');assert.equal(replay.form,record.form);
  assert.deepEqual(items(replay).map(key),items(record).map(key));
  assert.ok(replay.answers.every(a=>a===null));assert.ok(replay.times.every(t=>t===0));
  h.click('discard');h.confirm();
  h.api.startNew(record.config,record,true);
  const retry=h.api.getState().active;
  assert.equal(retry.kind,'mistakes');assert.equal(retry.config.mode,'learn');
  const expected=items(record).filter((d,i)=>record.answers[i]!==h.api.question(d).answer||record.hinted[i]).map(key).sort();
  assert.deepEqual(items(retry).map(key).sort(),expected);
  assert.equal(expected.length,4);assert.ok(retry.sections.every(s=>s.seconds===0));
  assert.equal(JSON.stringify(record),before,'Creating a replay must not mutate the original result');
});

test('Timed deadlines survive reload and auto-submit without gaining extra time', () => {
  const h=harness();h.api.startNew(config({mode:'timed',area:'checking',custom:true,seconds:{checking:30}}));
  h.click('begin');const initial=h.api.getState().active,deadline=initial.deadline;
  assert.equal(deadline,h.now+30000);
  h.click('pause');assert.equal(h.api.getState().active.phase,'running','Timed sessions cannot pause');
  h.advance(12000);h.emit('pagehide');
  const restored=harness({storage:new Map(h.storage),now:h.now});
  assert.equal(restored.api.getState().active.deadline,deadline,'Reload must not reset the clock');
  restored.advance(18001);restored.api.renderActive();
  const state=restored.api.getState();
  assert.equal(state.active,null);assert.equal(state.history.length,1);
  assert.equal(state.history[0].status,'complete');assert.equal(state.history[0].used[0],30);
  assert.equal(restored.api.summary(state.history[0]).score,0);
  restored.click('answer',{choice:'0'});
  assert.equal(restored.api.getState().history[0].answers.filter(x=>x!==null).length,0,'No answer can be accepted after expiry');
});

test('Section expiry locks prior answers and leaves the next clock stopped until its instructions are accepted', () => {
  const h=harness();h.api.startNew(config({mode:'mock',profileId:'technical',custom:true,seconds:{spatial:30,mechanical:30,diagrammatic:30},multiplier:1.5}));
  h.click('begin');assert.equal(h.api.getState().active.deadline,h.now+45000);
  h.advance(45001);h.tick();
  let r=h.api.getState().active;
  assert.equal(r.section,1);assert.equal(r.phase,'intro');assert.equal(r.deadline,null);
  const secondStart=r.sections[0].items.length;
  h.advance(120000);h.tick();assert.equal(h.api.getState().active.phase,'intro');
  h.click('begin');assert.equal(h.api.getState().active.deadline,h.now+45000);
  h.click('jump',{index:'0'});r=h.api.getState().active;
  assert.equal(r.cursor,secondStart,'Submitted sections cannot be revisited');
  assert.equal(r.answers.slice(0,secondStart).filter(a=>a!==null).length,0);
});

test('Learning pause excludes break time and checked answers cannot be overwritten', () => {
  const h=harness();h.api.startNew(config());h.click('begin');
  const d=items(h.api.getState().active)[0],q=h.api.question(d);
  h.advance(5000);h.click('pause');assert.equal(h.api.getState().active.phase,'paused');
  h.advance(100000);h.tick();h.click('unpause');h.advance(2000);
  h.click('answer',{choice:String(q.answer)});h.click('check');
  h.click('answer',{choice:String((q.answer+1)%q.options.length)});
  const r=h.api.getState().active;
  assert.equal(r.answers[0],q.answer);assert.equal(r.times[0],7000);assert.equal(r.checked[0],true);
});

test('Backup export/import preserves history and an active session, and rejects invalid files', async () => {
  const {h,record}=completedFixture();h.click('export');
  assert.equal(h.downloads.length,1);
  const backup=JSON.parse(await h.downloads[0].blob.text());
  assert.equal(backup.app,'Career Hub Saville practice');assert.equal(backup.bank,h.api.version);
  assert.equal(backup.history.length,1);assert.equal(backup.active,undefined,'Export explicitly contains completed history, not a live timer');
  h.api.startNew(config({area:'verbal'}));const activeBefore=h.api.getState().active;
  const incoming=plain(backup);incoming.history[0].answers.fill(null);
  const extra=plain(record);extra.id+='-imported';extra.finished='2026-12-09T12:05:00.000Z';incoming.history.push(extra);
  await h.import(incoming);h.confirm();
  let state=h.api.getState();assert.equal(state.history.length,2);
  assert.deepEqual(plain(state.history.find(r=>r.id===record.id).answers),plain(record.answers),'Existing IDs win over imported duplicates');
  assert.deepEqual(plain(state.active),plain(activeBefore),'Import must preserve the active attempt');
  const unchanged=JSON.stringify(state);
  const incompatible=plain(backup);incompatible.bank='unknown-future-version';
  await h.import(incompatible);assert.equal(JSON.stringify(h.api.getState()),unchanged);
  assert.match(h.node('#sv-toast').textContent,/incompatible|invalid/i);
  await h.import('{broken json');assert.equal(JSON.stringify(h.api.getState()),unchanged);
  const wasRead=await h.import(backup,65*1024*1024);assert.equal(wasRead,false,'Oversized input should be refused before reading');
  assert.equal(JSON.stringify(h.api.getState()),unchanged);
});

test('Record validation rejects corrupted descriptors, arrays and impossible active cursors', () => {
  const {h,record}=completedFixture();
  const mutations=[
    r=>{r.answers.pop();},r=>{r.times[0]=-1;},r=>{r.sections[0].items[0].s=-1;},
    r=>{r.sections[0].items[0].a='unknown';},r=>{r.sections[0].items[0].v='unknown';},
    r=>{r.hinted[0]='yes';},r=>{r.finished='not a date';}
  ];
  mutations.forEach((change,i)=>{const broken=plain(record);change(broken);assert.equal(Boolean(h.api.validRecord(broken)),false,`Reject malformed record case ${i+1}`);});
  const active=harness();active.api.startNew(config({mode:'mock',profileId:'technical'}));
  const r=active.api.getState().active;r.cursor=r.sections[0].items.length;
  assert.equal(Boolean(active.api.validRecord(r,true)),false,'A cursor in another section is not a valid active session');
});

test('Calculator parses arithmetic safely, with correct precedence, unary signs and rejection of code', () => {
  const {api}=harness();
  const cases=[['240 * 1.15','276'],['12 + 3 * 4','24'],['(12 + 3) * 4','60'],['18 - 4 / 2','16'],['-5 + 2','-3'],['2*-3','-6'],['.5 + 0.25','0.75'],['(8 − 2) ÷ 3','2']];
  cases.forEach(([expression,result])=>assert.equal(api.calculateExpression(expression),result,expression));
  for(const expression of ['1/0','2+','(2+3','globalThis.process','2;alert(1)','2**3',''])assert.throws(()=>api.calculateExpression(expression),undefined,expression);
});

test('Verbal mocks use linked passages, independently seeded options, and exclude the instruction passage', () => {
  for(const profileId of ['comprehension','analysis','analysis_vn','apprentice']) {
    const h=harness();h.api.startNew(config({mode:'mock',profileId}));
    const section=h.api.getState().active.sections.find(s=>s.area==='verbal');
    const groups=new Map();
    for(const d of section.items) {
      assert.equal(Number.isInteger(d.p),true);assert.equal(Number.isInteger(d.t),true);
      const group=groups.get(d.p)||[];group.push(d);groups.set(d.p,group);
    }
    for(const group of groups.values()) {
      assert.equal(group.length,4,'Standard verbal profiles should use four related questions');
      assert.equal(new Set(group.map(d=>h.api.question(d).stimulus)).size,1);
      assert.equal(new Set(group.map(d=>h.api.question(d).prompt)).size,4);
      assert.equal(new Set(group.map(d=>d.s)).size,4,'Option shuffles must have independent seeds');
      assert.equal(h.node('#saville-app').innerHTML.includes(h.api.question(group[0]).stimulus),false,'Do not reuse the instructional passage in the scored form');
    }
  }
});

test('JLR content has independent four-action scenarios and non-scored six-statement blocks', () => {
  const h=harness(),j=h.window.SavilleJLR;
  assert.equal(j.scenarios.length,12);assert.equal(j.ratingLabels.length,7);
  j.scenarios.forEach(s=>{assert.equal(s.actions.length,4);assert.ok(s.situation.length>100);s.actions.forEach(a=>{assert.ok(a.rating>=1&&a.rating<=7);assert.ok(a.reason.length>50);});});
  assert.equal(j.reflection.length,24);assert.ok(j.reflection.every(s=>s.text.length>12));
  h.click('scenario',{index:'0'});
  [2,5,6,4].forEach((value,index)=>h.click('rate-action',{index:String(index),value:String(value)}));
  h.click('scenario-check');
  assert.deepEqual(plain(h.api.getState().jlr.scenarios[j.scenarios[0].id]),[2,5,6,4]);
  assert.equal(h.api.getState().history.length,0,'SJT learning ratings are not an aptitude or personality pass score');
});

test('Existing Career Hub navigation opens the new trainer and retains unrelated actions', () => {
  const heading={textContent:'Saville Assessment'},description={textContent:''},grid={innerHTML:''};let menuCalls=0,forwarded='';
  const group={querySelector:sel=>sel==='h2'?heading:sel==='.provider-heading p'?description:sel==='.simple-games'?grid:null,insertAdjacentHTML(){}};
  const ctx={renderMenu:()=>menuCalls++,document:{querySelectorAll:()=>[group]},providerDescriptions:{},hNav:[],careerNavGroups:[['Preparation',['menu','prep']]],careerNavIcons:{menu:'icon'},svgIcon:()=>'<svg></svg>',location:{href:'',hash:''},doAction:act=>forwarded=act,setTimeout:()=>{}};
  vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(SITE,'saville-integration.js'),'utf8'),ctx);
  ctx.renderMenu();assert.equal(menuCalls,1);assert.match(grid.innerHTML,/saville.html#jlr/);assert.match(grid.innerHTML,/saville.html#setup/);
  assert.equal(ctx.hNav[0][0],'savillepractice');assert.ok(ctx.careerNavGroups[0][1].includes('savillepractice'));
  ctx.doAction('savillepractice');assert.equal(ctx.location.href,'saville.html');
  ctx.doAction('open',{dataset:{id:'saville-logical'}});assert.equal(ctx.location.href,'saville.html?area=diagrammatic');
  ctx.doAction('tracker',{});assert.equal(forwarded,'tracker');
});

(async()=>{
  let failed=0;
  for(const {name,run} of tests) {
    try {await run();console.log('PASS '+name);}
    catch(error){failed++;console.error('FAIL '+name+'\n'+error.stack);}
  }
  console.log(`\n${tests.length-failed}/${tests.length} Saville regression checks passed.`);
  if(failed)process.exitCode=1;
})();
