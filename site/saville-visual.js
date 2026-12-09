/* Original visual reasoning practice. No proprietary assessment items.
 * Generators receive a seeded RNG from saville.js so every attempt is replayable.
 */
(function () {
  'use strict';
  const bank = window.SavilleGenerators = window.SavilleGenerators || {};
  const INK = '#182c43', BLUE = '#246b87', LIGHT = '#edf4f7', MUTED = '#64788a';
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const levelCount = (level, easy, medium, hard) => level === 'foundation' ? easy : level === 'stretch' ? hard : medium;
  const svg = (w, h, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escape(title)}" style="display:block;width:100%;max-width:${w}px;height:auto;margin:auto;color:${INK};background:white"><title>${escape(title)}</title>${body}</svg>`;
  const text = (x, y, value, size = 16, anchor = 'middle', fill = INK) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-family="Arial,sans-serif" font-size="${size}">${escape(value)}</text>`;
  const line = (x1, y1, x2, y2, stroke = INK, width = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"/>`;
  function arrow(x1, y1, x2, y2, label = '') {
    const angle = Math.atan2(y2-y1, x2-x1), length = 8;
    const a = [x2-length*Math.cos(angle-0.45),y2-length*Math.sin(angle-0.45)];
    const b = [x2-length*Math.cos(angle+0.45),y2-length*Math.sin(angle+0.45)];
    return line(x1,y1,x2,y2) + `<path d="M${a[0]},${a[1]} L${x2},${y2} L${b[0]},${b[1]}" fill="none" stroke="${INK}" stroke-width="2"/>` + (label ? text((x1+x2)/2,(y1+y2)/2-11,label,14) : '');
  }
  const wrap = (title, content, note = '') => `<div class="sv-visual"><h3>${escape(title)}</h3>${content}${note ? `<p class="sv-diagram-note">${escape(note)}</p>` : ''}</div>`;
  const num = value => Number(value.toFixed(2)).toLocaleString('en-GB');
  const shapeNames = ['circle','square','triangle','diamond'];
  function shape(kind, x, y, size, filled = false) {
    const common = `fill="${filled?INK:'white'}" stroke="${INK}" stroke-width="2.5"`;
    if (kind === 0) return `<circle cx="${x}" cy="${y}" r="${size*.43}" ${common}/>`;
    if (kind === 1) return `<rect x="${x-size*.43}" y="${y-size*.43}" width="${size*.86}" height="${size*.86}" ${common}/>`;
    if (kind === 2) return `<path d="M${x},${y-size*.49} L${x+size*.49},${y+size*.4} L${x-size*.49},${y+size*.4} Z" ${common}/>`;
    return `<path d="M${x},${y-size*.5} L${x+size*.5},${y} L${x},${y+size*.5} L${x-size*.5},${y} Z" ${common}/>`;
  }
  const seqKey = seq => seq.map(x=>`${x.kind}${x.fill?1:0}`).join('-');
  const seqDesc = seq => seq.map(x=>`${x.fill?'filled':'outline'} ${shapeNames[x.kind]}`).join(', ');
  const cloneSeq = seq => seq.map(x=>({...x}));
  function sequence(seq, label = '', width = 320) {
    const gap = width/(seq.length+1), h = label ? 94 : 72;
    return svg(width,h,`${label ? label+': ' : ''}${seqDesc(seq)}`, text(width/2,18,label,14,'middle',MUTED) + seq.map((x,i)=>shape(x.kind,gap*(i+1),label?59:36,32,x.fill)).join(''));
  }
  function makeSequence(rng, filled = false) {
    return rng.shuffle([0,1,2,3]).map(kind=>({kind,fill:filled?rng.int(0,1)===1:false}));
  }
  function shuffledChoices(rng, candidates, correct, describe = String, draw) {
    const key = x => typeof x === 'object' ? JSON.stringify(x) : String(x);
    const seen = new Set(), unique = [];
    [correct,...candidates].forEach(value=>{const k=key(value);if(!seen.has(k)){seen.add(k);unique.push(value);}});
    if (unique.length < 4) throw new Error('Visual generator needs four distinct answers');
    const chosen = rng.shuffle(unique.slice(0,4));
    const result = {options:chosen.map(describe),answer:chosen.findIndex(x=>key(x)===key(correct))};
    if (draw) result.optionHtml = chosen.map(draw);
    return result;
  }
  function numericChoices(rng, correct, candidates, suffix = '') {
    const vals = [correct,...candidates].map(x=>Number(x.toFixed(2))).filter(x=>Number.isFinite(x)&&x>0);
    for(let k=1;k<10;k++) vals.push(Number((correct+k*Math.max(1,correct/4)).toFixed(2)));
    return shuffledChoices(rng,vals,Number(correct.toFixed(2)),x=>`${num(x)}${suffix}`);
  }
  const operations = [
    {name:'Reverse',short:'R',description:'Reverse the order of all four symbols.',apply:s=>cloneSeq(s).reverse(),undo:s=>cloneSeq(s).reverse()},
    {name:'Shift left',short:'L',description:'Move the first symbol to the end.',apply:s=>[...cloneSeq(s).slice(1),{...s[0]}],undo:s=>[{...s[s.length-1]},...cloneSeq(s).slice(0,-1)]},
    {name:'Swap ends',short:'E',description:'Exchange the first and last symbols only.',apply:s=>{const t=cloneSeq(s);[t[0],t[t.length-1]]=[t[t.length-1],t[0]];return t;},undo:s=>{const t=cloneSeq(s);[t[0],t[t.length-1]]=[t[t.length-1],t[0]];return t;}},
    {name:'Swap first pair',short:'P',description:'Exchange the first and second symbols only.',apply:s=>{const t=cloneSeq(s);[t[0],t[1]]=[t[1],t[0]];return t;},undo:s=>{const t=cloneSeq(s);[t[0],t[1]]=[t[1],t[0]];return t;}},
    {name:'Change fill',short:'F',description:'Change every outline symbol to filled and every filled symbol to outline.',apply:s=>s.map(x=>({...x,fill:!x.fill})),undo:s=>s.map(x=>({...x,fill:!x.fill}))}
  ];
  function legend(ops) {return `<table class="sv-rule-table"><caption>Operator rules for this question</caption><thead><tr><th>Operator</th><th>Action</th></tr></thead><tbody>${ops.map(o=>`<tr><th>${o.short} · ${o.name}</th><td>${o.description}</td></tr>`).join('')}</tbody></table>`;}
  const pipeline = ops => `<p class="sv-operator-chain"><strong>Apply from left to right:</strong> ${ops.map(o=>`${o.short} (${o.name})`).join(' → ')}</p>`;
  function sequenceChoices(rng, correct, source, extra = []) {
    const candidates = [...extra,...operations.map(o=>o.apply(source)),...operations.map(o=>o.apply(correct))];
    for(let k=0;k<24;k++) candidates.push(rng.shuffle(cloneSeq(source)));
    const dedup = [], keys = new Set();
    [correct,...candidates].forEach(x=>{const k=seqKey(x);if(!keys.has(k)){keys.add(k);dedup.push(x);}});
    return shuffledChoices(rng,dedup,correct,seqDesc,x=>sequence(x));
  }
  function operatorSteps(input, ops) {
    let current=cloneSeq(input);
    return ops.map(o=>{current=o.apply(current);return `${o.name}: ${seqDesc(current)}.`;});
  }
  bank.diagrammatic = function (rng, index, level) {
    const family=index%6, count=levelCount(level,1,2,3), source=makeSequence(rng,family>=4);
    if(family===0) {
      const ops=rng.shuffle(operations.slice(0,4)).slice(0,count), correct=ops.reduce((s,o)=>o.apply(s),source);
      return {topic:'Following operator chains',stimulus:wrap('Symbol machine',sequence(source,'Input')+legend(ops)+pipeline(ops)),prompt:'Which sequence leaves the machine?',...sequenceChoices(rng,correct,source),explanation:`Apply each stated operation in order. The final sequence is ${seqDesc(correct)}.`,steps:operatorSteps(source,ops),tip:'Write the intermediate order after each operator. Do not combine steps in your head until the basic transformations are accurate.',targetSeconds:levelCount(level,35,45,55)};
    }
    if(family===1) {
      const pool=operations.slice(0,4), correctOp=rng.pick(pool), output=correctOp.apply(source), opts=rng.shuffle(pool);
      return {topic:'Finding a missing operator',stimulus:wrap('One missing operation',sequence(source,'Input')+sequence(output,'Output')+legend(pool)),prompt:'Which single operator changes the input into the output?',options:opts.map(o=>`${o.short} — ${o.name}`),answer:opts.indexOf(correctOp),explanation:`${correctOp.name} is the only listed operation that produces ${seqDesc(output)} from this input.`,steps:[`Compare the first and last positions as well as the middle two.`,`${correctOp.description}`,`Applying it gives ${seqDesc(output)}.`],tip:'Track one distinctive symbol through the example, then check that the same rule explains all remaining positions.',targetSeconds:35};
    }
    if(family===2) {
      const op=rng.pick(operations.slice(0,4)), example=makeSequence(rng), example2=makeSequence(rng), correct=op.apply(source);
      return {topic:'Inferring an operator rule',stimulus:wrap('Unknown operator X',`<p>X always applies the same position rule. Symbol shapes do not change.</p>`+sequence(example,'Example 1 input')+sequence(op.apply(example),'Example 1 output')+sequence(example2,'Example 2 input')+sequence(op.apply(example2),'Example 2 output')+sequence(source,'New input')),prompt:'What does X produce from the new input?',...sequenceChoices(rng,correct,source),explanation:`X means “${op.name.toLowerCase()}”. Both examples follow this position rule.`,steps:[op.description,`Apply the rule to the new input: ${seqDesc(correct)}.`],tip:'Infer a rule from positions, not from a particular symbol. Check the rule against both worked examples before using it.',targetSeconds:50};
    }
    if(family===3) {
      const ops=rng.shuffle(operations.slice(0,4)).slice(0,count+1), output=ops.reduce((s,o)=>o.apply(s),source);
      let current=output;
      const steps=ops.slice().reverse().map(o=>{current=o.undo(current);return `Undo ${o.name}: ${seqDesc(current)}.`;});
      return {topic:'Working backwards through operators',stimulus:wrap('Recover the input',legend(ops)+pipeline(ops)+sequence(output,'Known output')),prompt:'Which input produces this output?',...sequenceChoices(rng,source,output),explanation:'Undo the last operation first, then work backwards through the chain. The inverse of a left shift is a right shift.',steps,tip:'Reverse the order of the operators as well as reversing each action. Reusing the forward order is a common trap.',targetSeconds:levelCount(level,40,55,65)};
    }
    if(family===4) {
      const ops=[rng.pick(operations.slice(0,4)),operations[4]];
      if(level!=='foundation') ops.push(rng.pick(operations.slice(0,4)));
      if(level==='stretch') ops.push(operations[4]);
      const correct=ops.reduce((s,o)=>o.apply(s),source);
      return {topic:'Tracking order and fill',stimulus:wrap('Two changing features',sequence(source,'Input')+legend([...new Set(ops)])+pipeline(ops)),prompt:'Which output has both the correct order and the correct fill?',...sequenceChoices(rng,correct,source,[correct.map(x=>({...x,fill:!x.fill}))]),explanation:'Position operators change only the order. F changes only fill, and two F operations cancel each other.',steps:operatorSteps(source,ops),tip:'Track order and fill separately. Check both features before selecting a visually similar option.',targetSeconds:levelCount(level,40,50,60)};
    }
    const branch=source[0].fill?operations[0]:operations[1], final=operations[3], correct=final.apply(branch.apply(source));
    return {topic:'Conditional diagrammatic rules',stimulus:wrap('Branching machine',sequence(source,'Input')+`<div class="sv-rule-box"><p><strong>1.</strong> Inspect the first symbol of the original input.</p><p>If it is filled, apply R. If it is outline, apply L.</p><p><strong>2.</strong> In either case, then apply P.</p></div>`+legend([operations[0],operations[1],operations[3]])),prompt:'Which sequence follows the correct branch and final operation?',...sequenceChoices(rng,correct,source),explanation:`The original first symbol is ${source[0].fill?'filled':'outline'}, so use ${branch.name.toLowerCase()}, followed by ${final.name.toLowerCase()}.`,steps:[`Choose ${branch.short} from the original input, before changing anything.`,...operatorSteps(source,[branch,final])],tip:'Decide which branch applies before doing any transformation. A condition on the original input is not checked again after each step.',targetSeconds:50};
  };

  // Spatial reasoning uses explicit rotation and viewpoint instructions.
  const rotate = grid => grid[0].map((_,i)=>grid.map(row=>row[i]).reverse());
  const reflect = grid => grid.map(row=>row.slice().reverse());
  const rotations = grid => {const result=[grid];for(let k=1;k<4;k++) result.push(rotate(result[k-1]));return result;};
  const gridKey = grid => grid.map(row=>row.join('')).join('/');
  const gridDesc = grid => grid.map((row,i)=>`row ${i+1}: ${row.map(v=>v?'filled':'empty').join(', ')}`).join('; ');
  function gridDraw(grid,label='',size=145) {
    const n=grid.length, cell=(size-24)/n, offset=12, top=label?32:12, height=size+(label?20:0);
    let body=label?text(size/2,18,label,14):'';
    grid.forEach((row,y)=>row.forEach((value,x)=>{body+=`<rect x="${offset+x*cell}" y="${top+y*cell}" width="${cell}" height="${cell}" fill="${value?INK:'white'}" stroke="${value?INK:'#99aeba'}" stroke-width="1.2"/>`;}));
    return svg(size,height,(label?label+'. ':'')+gridDesc(grid),body);
  }
  function gridChoices(rng,correct,candidates) {
    const seen=new Set(), unique=[];
    [correct,...candidates].forEach(g=>{const k=gridKey(g);if(!seen.has(k)){seen.add(k);unique.push(g);}});
    return shuffledChoices(rng,unique,correct,gridDesc,g=>gridDraw(g));
  }
  function changedGrid(grid,x,y) {return grid.map((row,ry)=>row.map((v,rx)=>rx===x&&ry===y?1-v:v));}
  const spatialBases = [
    [[0,1,1],[1,1,0],[0,1,0]],
    [[1,0,0],[1,1,1],[0,0,1]],
    [[1,1,0],[0,1,1],[0,0,1]],
    [[0,1,0],[1,1,1],[1,0,0]]
  ];
  function heightView(heights,label='') {
    const n=heights.length, max=5, cell=24, width=n*cell+40, top=label?35:12;
    let body=label?text(width/2,18,label,14):'';
    for(let x=0;x<n;x++) for(let y=0;y<max;y++) body+=`<rect x="${20+x*cell}" y="${top+(max-y-1)*cell}" width="${cell}" height="${cell}" fill="${y<heights[x]?INK:'white'}" stroke="#9baeba" stroke-width="1"/>`;
    body+=text(width/2,top+max*cell+18,'Front elevation',12);
    return svg(width,top+max*cell+25,(label?label+': ':'')+`column heights ${heights.join(', ')}`,body);
  }
  bank.spatial = function(rng,index,level) {
    const family=index%4, source=rng.pick(spatialBases).map(row=>row.slice());
    if(family===0) {
      const turns=level==='foundation'?1:rng.pick([1,2,3]), correct=rotations(source)[turns], reflected=rotations(reflect(source));
      return {topic:'Rotating a shape',stimulus:wrap('Rotation',gridDraw(source,'Original shape'),`Rotate the entire square grid ${turns*90}° clockwise about its centre. Keep the grid in place; do not reflect it.`),prompt:`Which shape is the ${turns*90}° clockwise rotation?`,...gridChoices(rng,correct,[...rotations(source),...reflected]),explanation:`A ${turns*90}° clockwise rotation is ${turns} quarter-turn${turns>1?'s':''} to the right. Each occupied cell must move with the shape.`,steps:Array.from({length:turns},(_,i)=>`Quarter-turn ${i+1}: each top-edge position moves towards the right edge.`).concat([`The final filled-cell arrangement is ${gridDesc(correct)}.`]),tip:'Track an unusual corner or projecting square. Use it to eliminate reflections before checking the whole outline.',targetSeconds:levelCount(level,25,35,40)};
    }
    if(family===1) {
      // The F pentomino is chiral: its reflection cannot be made by rotation in the plane.
      const base=rotations(spatialBases[0])[rng.int(0,3)], correct=rotations(base)[rng.pick([1,2,3])], wrong=rotations(reflect(base));
      return {topic:'Distinguishing rotation from reflection',stimulus:wrap('Same piece, different orientation',gridDraw(base,'Reference'), 'The piece stays face-up on the page. You may rotate it, but you may not turn it over.'),prompt:'Which option can be made by rotating the reference piece?',...gridChoices(rng,correct,rng.shuffle(wrong)),explanation:'The correct option preserves the order of the protruding squares around the piece. The other options are reflected versions.',steps:['Find the central square and the two-square arm.','Rotate the piece while keeping that arm on the same side of the adjoining square.','A reflected piece reverses that arrangement and cannot match while face-up.'],tip:'A rotation preserves handedness. A mirror image reverses the order of features around the outline.',targetSeconds:35};
    }
    if(family===2) {
      const n=3, a=Array.from({length:n},()=>Array(n).fill(0)), b=Array.from({length:n},()=>Array(n).fill(0));
      rng.shuffle(Array.from({length:9},(_,i)=>i)).slice(0,3).forEach(p=>a[Math.floor(p/n)][p%n]=1);
      rng.shuffle(Array.from({length:9},(_,i)=>i)).slice(0,3).forEach(p=>b[Math.floor(p/n)][p%n]=1);
      const correct=a.map((row,y)=>row.map((v,x)=>v||b[y][x]?1:0));
      const candidates=[a,b,reflect(correct),rotate(correct)];
      for(let y=0;y<n;y++) for(let x=0;x<n;x++) candidates.push(changedGrid(correct,x,y));
      return {topic:'Combining spatial layers',stimulus:wrap('Overlay two layers',`<div class="sv-pair">${gridDraw(a,'Layer A')}${gridDraw(b,'Layer B')}</div>`,'Place A directly over B, aligning all four corners. Neither layer is rotated. A cell is filled in the result if it is filled in either layer.'),prompt:'Which pattern shows the combined layers?',...gridChoices(rng,correct,candidates),explanation:'Take the union of the filled cells. A cell filled on both layers remains filled; overlapping cells do not cancel.',steps:['Align the top-left corners.','Compare matching cells on A and B.','Fill each cell where at least one layer is filled.'],tip:'Work row by row and use the stated overlay rule. Do not accidentally rotate a layer or remove overlapping cells.',targetSeconds:35};
    }
    const n=level==='stretch'?4:3, rows=3, heights=Array.from({length:rows},()=>Array.from({length:n},()=>rng.int(1,level==='foundation'?3:5)));
    const correct=Array.from({length:n},(_,x)=>Math.max(...heights.map(row=>row[x])));
    const candidates=[...heights,correct.slice().reverse()];
    for(let x=0;x<n;x++) {const a=correct.slice();a[x]=a[x]===5?4:a[x]+1;candidates.push(a);}
    const cell=55,w=n*cell+55;
    let body=text(w/2,20,'Top view: stack heights',15);
    heights.forEach((row,y)=>row.forEach((h,x)=>{body+=`<rect x="${25+x*cell}" y="${35+y*cell}" width="${cell}" height="${cell}" fill="${LIGHT}" stroke="${MUTED}"/>`+text(25+x*cell+cell/2,35+y*cell+35,h,22);}));
    body+=arrow(w/2,35+rows*cell+50,w/2,35+rows*cell+7)+text(w/2,35+rows*cell+72,'Look from FRONT',14);
    return {topic:'Reading a front elevation',stimulus:wrap('Stacks of unit cubes',svg(w,35+rows*cell+85,`Top view, back row first: ${heights.map(r=>r.join(', ')).join('; ')}. Look from the bottom edge.`,body),'Every number is the height of that stack in cubes. View horizontally from the marked front edge; taller stacks behind shorter stacks are still visible.'),prompt:'Which front elevation is correct, keeping left and right as shown?',...shuffledChoices(rng,candidates,correct,a=>`Column heights from left to right: ${a.join(', ')}`,a=>heightView(a)),explanation:'For each left-to-right column, the visible height is the tallest stack anywhere along that column.',steps:correct.map((h,x)=>`Column ${x+1}: max(${heights.map(r=>r[x]).join(', ')}) = ${h}.`),tip:'For an elevation, take the maximum height along each sight line. Do not add the heights of stacks behind one another.',targetSeconds:45};
  };

  // Mechanical diagrams state idealised assumptions explicitly.
  function gear(cx,cy,r,teeth,label) {
    const pts=[];
    for(let i=0;i<teeth*4;i++){const angle=-Math.PI/2+i*Math.PI*2/(teeth*4),radius=(i%4===1||i%4===2)?r:r*.9;pts.push(`${cx+radius*Math.cos(angle)},${cy+radius*Math.sin(angle)}`);}
    return `<polygon points="${pts.join(' ')}" fill="${LIGHT}" stroke="${INK}" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="${r*.3}" fill="white" stroke="${INK}" stroke-width="2"/>`+text(cx,cy+5,label,15);
  }
  function clockwiseArrow(cx,cy,r,clockwise=true) {
    const x1=cx-r*.7,y1=cy-r*.7,x2=cx+r*.7,y2=cy-r*.7;
    return `<path d="M${clockwise?x1:x2},${y1} A${r},${r} 0 0 ${clockwise?1:0} ${clockwise?x2:x1},${y2}" fill="none" stroke="${BLUE}" stroke-width="2"/>`+arrow(clockwise?x2-4:x1+4,y2-9,clockwise?x2:x1,y2);
  }
  bank.mechanical = function(rng,index,level) {
    const family=index%5;
    if(family===0) {
      const n=levelCount(level,2,rng.int(3,4),rng.int(4,5)), clockwise=rng.int(0,1)===1, correct=(n%2===1)?clockwise:!clockwise;
      const r=35,gap=66,w=n*gap+40,cy=85;
      let body='';
      for(let i=0;i<n;i++) body+=gear(50+i*gap,cy,r,14,String.fromCharCode(65+i));
      body+=clockwiseArrow(50,cy,r+13,clockwise)+text(w/2,149,'All gears are externally meshed.',14);
      const options=['Clockwise','Anticlockwise','It remains stationary','The direction cannot be determined'];
      const correctText=correct?'Clockwise':'Anticlockwise', opts=rng.shuffle(options);
      return {topic:'Gear direction',stimulus:wrap('Gear train',svg(w,170,`${n} external gears in a row. Gear A rotates ${clockwise?'clockwise':'anticlockwise'}.`,body)),prompt:`Gear A rotates ${clockwise?'clockwise':'anticlockwise'}. Which way does gear ${String.fromCharCode(64+n)} rotate?`,options:opts,answer:opts.indexOf(correctText),explanation:`There are ${n-1} external contacts. Each contact reverses the direction, so the final gear rotates ${correctText.toLowerCase()}.`,steps:Array.from({length:n-1},(_,i)=>`Gear ${String.fromCharCode(66+i)} rotates ${((i%2===0)?!clockwise:clockwise)?'clockwise':'anticlockwise'}.`),tip:'Count the contacts, not just the gears. An odd number of external contacts reverses the original direction.',targetSeconds:25};
    }
    if(family===1) {
      const a=rng.pick([12,16,18,20,24]), multiple=rng.pick([2,3]), b=a*multiple, turns=rng.int(2,7)*multiple, answer=turns/multiple;
      const r1=34,r2=r1*multiple,c1=115,c2=c1+r1+r2-2,cy=r2+30,w=c2+r2+40;
      const body=gear(c1,cy,r1,a,'A')+gear(c2,cy,r2,b,'B')+text(c1,cy+r1+25,`${a} teeth`,14)+text(c2,cy+r2+25,`${b} teeth`,14);
      return {topic:'Gear ratios',stimulus:wrap('Rotation counts',svg(w,cy+r2+45,`Gear A has ${a} teeth and gear B has ${b} teeth. The gears mesh directly.`,body),'The gears mesh without slipping. Count complete turns; direction is not requested.'),prompt:`A makes ${turns} complete turns. How many complete turns does B make?`,...numericChoices(rng,answer,[turns,turns*multiple,answer+1]),explanation:`The same number of teeth passes the contact on each gear. B turns ${turns} × ${a} ÷ ${b} = ${num(answer)} times.`,steps:[`A moves ${turns} × ${a} = ${turns*a} teeth past the contact.`,`B needs ${b} teeth per complete turn.`,`${turns*a} ÷ ${b} = ${num(answer)} complete turns.`],tip:'A larger gear rotates fewer times. Check this direction of change before choosing between a ratio and its reciprocal.',targetSeconds:40};
    }
    if(family===2) {
      const left=rng.int(2,6),right=rng.int(2,6),unit=rng.int(3,12)*10,force=right*unit,answer=left*unit,scale=300/(left+right),pivot=70+left*scale,lx=70,rx=70+(left+right)*scale,y=130;
      const body=line(lx-25,y,rx+25,y,INK,7)+`<path d="M${pivot},${y+4} l-18,29 h36 Z" fill="${LIGHT}" stroke="${INK}" stroke-width="2"/>`+arrow(lx,y-75,lx,y-5)+text(lx,y-90,`${force} N`,17)+arrow(rx,y-75,rx,y-5)+text(rx,y-90,'? N',17)+line(lx,y+55,pivot,y+55,MUTED)+line(pivot,y+55,rx,y+55,MUTED)+text((lx+pivot)/2,y+78,`${left} m`,16)+text((rx+pivot)/2,y+78,`${right} m`,16)+text(pivot,y+107,'Pivot',14);
      return {topic:'Balancing lever moments',stimulus:wrap('Balanced lever',svg(450,260,`A ${force} N downward force acts ${left} m left of the pivot. Unknown downward force acts ${right} m right of the pivot.`,body),'Assume a rigid, weightless horizontal beam and no friction at the pivot. Both forces act straight down.'),prompt:'What force on the right balances the lever?',...numericChoices(rng,answer,[force,force*right/left,force+answer],' N'),explanation:`For balance, clockwise and anticlockwise moments are equal: ${force} × ${left} = F × ${right}. Therefore F = ${num(answer)} N.`,steps:[`Left moment = ${force} N × ${left} m = ${force*left} N m.`,`Right moment must also be ${force*left} N m.`,`F = ${force*left} ÷ ${right} = ${num(answer)} N.`],tip:'Use perpendicular distance from the pivot. A force farther from the pivot needs less magnitude to produce the same moment.',targetSeconds:45};
    }
    if(family===3) {
      const movable=level==='foundation'?true:rng.int(0,1)===1,strands=movable?2:1,load=rng.int(5,18)*20,travel=rng.int(2,8)*10,distanceQuestion=level==='stretch',answer=distanceQuestion?travel*strands:load/strands;
      let body=line(100,35,340,35,INK,5);
      if(movable) {
        body+=`<path d="M175,35 V175 A40,40 0 0 0 255,175 V45" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="215" cy="175" r="35" fill="${LIGHT}" stroke="${INK}" stroke-width="2"/><circle cx="215" cy="175" r="5" fill="${INK}"/>`+line(215,180,215,245)+`<rect x="180" y="245" width="70" height="40" rx="3" fill="${LIGHT}" stroke="${INK}" stroke-width="2"/>`+text(215,270,`${load} N`,16)+arrow(280,115,280,50)+text(325,85,'Pull up',14)+text(130,62,'Fixed end',13);
      } else {
        body+=line(215,35,215,75)+`<circle cx="215" cy="105" r="35" fill="${LIGHT}" stroke="${INK}" stroke-width="2"/><path d="M175,245 V105 A40,40 0 0 1 255,105 V245" fill="none" stroke="${INK}" stroke-width="3"/>`+`<rect x="140" y="245" width="70" height="40" rx="3" fill="${LIGHT}" stroke="${INK}" stroke-width="2"/>`+text(175,270,`${load} N`,16)+arrow(280,175,280,240)+text(328,218,'Pull down',14);
      }
      return {topic:'Ideal pulleys',stimulus:wrap(movable?'Movable pulley':'Fixed pulley',svg(430,310,`${movable?'A single movable pulley supported by two rope segments':'A single fixed pulley supporting the load with one rope segment'}, load ${load} N.`,body),'Use a massless rope and frictionless, weightless pulley. Rope tension is the same throughout.'),prompt:distanceQuestion?`The load rises ${travel} cm. How far must the free end of rope be pulled?`:'What minimum steady effort balances the load?',...numericChoices(rng,answer,distanceQuestion?[travel,travel/2,travel*4]:[load,load/2,load*2,load/4],distanceQuestion?' cm':' N'),explanation:distanceQuestion?`${strands} supporting rope segment${strands===1?'':'s'} shorten${strands===1?'s':''} as the load rises. The free end must move ${travel} × ${strands} = ${answer} cm.`:`There ${strands===1?'is 1 supporting rope segment':'are 2 supporting rope segments'}. Each has the same tension, so effort = ${load} ÷ ${strands} = ${answer} N.`,steps:distanceQuestion?[`Count ${strands} rope segment${strands===1?'':'s'} supporting the moving load.`,`Each shortens by ${travel} cm.`,`Total rope pulled = ${travel*strands} cm.`]:[`Count the rope segments that directly support the moving load: ${strands}.`,`Their total upward tension must equal ${load} N.`,`Required tension = ${load} ÷ ${strands} = ${answer} N.`],tip:'Count rope segments supporting the moving load. A fixed pulley changes direction but does not reduce the required force.',targetSeconds:45};
    }
    const areaA=rng.pick([2,3,4,5]),factor=rng.pick([2,3,4]),areaB=areaA*factor,force=rng.int(4,15)*10,answer=force*factor;
    const body=`<path d="M90,90 V230 H340 V90 M145,90 V185 H265 V90" fill="none" stroke="${INK}" stroke-width="3"/><path d="M93,155 V227 H337 V155 H268 V188 H142 V155 Z" fill="#d8eaf0"/><rect x="90" y="135" width="55" height="17" fill="${MUTED}" stroke="${INK}"/><rect x="265" y="135" width="75" height="17" fill="${MUTED}" stroke="${INK}"/>`+arrow(117,60,117,130)+text(117,45,`${force} N`,17)+arrow(302,130,302,60)+text(302,45,'Output force?',17)+text(117,176,`${areaA} cm²`,14)+text(302,176,`${areaB} cm²`,14)+text(215,268,'Connected fluid at equal pressure',14);
    return {topic:'Hydraulic force and area',stimulus:wrap('Connected pistons',svg(430,290,`Input piston area ${areaA} square centimetres, force ${force} N. Output piston area ${areaB} square centimetres.`,body),'Assume equal pressure in the connected fluid, negligible friction, and no height difference. Drawings are schematic; use the labelled areas.'),prompt:'What upward force acts on the larger output piston?',...numericChoices(rng,answer,[force,force/factor,force*(factor+1)],' N'),explanation:`Equal pressure means F₁/A₁ = F₂/A₂. The output area is ${factor} times larger, so output force is ${factor} times ${force} = ${answer} N.`,steps:[`Input pressure = ${force} ÷ ${areaA} = ${num(force/areaA)} N/cm².`,`Output force = input pressure × ${areaB} cm².`,`Equivalently, ${force} × (${areaB} ÷ ${areaA}) = ${answer} N.`],tip:'Use the area ratio, not the diameter ratio. The larger piston has more force but moves a shorter distance for the same displaced volume.',targetSeconds:45};
  };

  // Abstract patterns distinguish position, number, fill and set-combination rules.
  function ring(position,filled=true,label='') {
    const cx=63,cy=label?82:63,r=39,angle=-Math.PI/2+position*Math.PI/4;
    let body=label?text(cx,17,label,13):'';
    body+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="white" stroke="${MUTED}" stroke-width="1.5"/>`;
    for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/4;body+=`<circle cx="${cx+r*Math.cos(a)}" cy="${cy+r*Math.sin(a)}" r="2" fill="${MUTED}"/>`;}
    body+=`<circle cx="${cx+r*Math.cos(angle)}" cy="${cy+r*Math.sin(angle)}" r="9" fill="${filled?INK:'white'}" stroke="${INK}" stroke-width="2"/>`;
    return svg(126,label?144:126,`${label?label+': ':''}${filled?'filled':'outline'} dot at clockwise position ${position+1} of 8, starting at top`,body);
  }
  const figureRow = items => `<div class="sv-figure-row" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center">${items.map(item=>`<div style="flex:1 1 90px;max-width:150px">${item}</div>`).join('')}</div>`;
  function dots(count,label='') {
    const top=label?40:20;
    let body=label?text(65,18,label,13):'';
    for(let i=0;i<count;i++) body+=`<circle cx="${23+(i%4)*28}" cy="${top+Math.floor(i/4)*28}" r="6.5" fill="${INK}"/>`;
    return svg(130,label?153:133,`${label?label+': ':''}${count} dots`,body);
  }
  function maskGrid(mask,label='') {return gridDraw([[mask&1?1:0,mask&2?1:0],[mask&4?1:0,mask&8?1:0]],label,110);}
  function singleSymbol(item,label='') {return svg(120,label?140:120,`${label?label+': ':''}${item.fill?'filled':'outline'} ${shapeNames[item.kind]}`, (label?text(60,18,label,13):'')+shape(item.kind,60,label?83:60,48,item.fill));}
  bank.abstract = function(rng,index,level) {
    const family=index%4;
    if(family===0) {
      const start=rng.int(0,7),step=rng.pick(level==='foundation'?[1,2]:[1,2,3]),toggle=level==='stretch',initial=rng.int(0,1)===1;
      const frame=i=>({position:(start+step*i)%8,fill:toggle?(i%2===0?initial:!initial):true});
      const correct=frame(4), candidates=Array.from({length:8},(_,position)=>({position,fill:correct.fill}));
      if(toggle) candidates.unshift({position:correct.position,fill:!correct.fill});
      return {topic:'Abstract position patterns',stimulus:wrap('Find the next frame',figureRow(Array.from({length:4},(_,i)=>ring(frame(i).position,frame(i).fill,`Frame ${i+1}`))),'The positions are equally spaced around the circle.'),prompt:'Which frame comes next?',...shuffledChoices(rng,candidates,correct,x=>`${x.fill?'Filled':'Outline'} dot at position ${x.position+1} clockwise from the top`,x=>ring(x.position,x.fill)),explanation:`The dot advances ${step} position${step===1?'':'s'} clockwise each time${toggle?' and alternates between filled and outline':''}.`,steps:[`Positions are ${Array.from({length:4},(_,i)=>frame(i).position+1).join(', ')}.`,`Add ${step} each time and wrap after position 8.`,`Next is position ${correct.position+1}${toggle?`, with ${correct.fill?'filled':'outline'} fill`:''}.`],tip:'Separate movement from fill. Check the size of each jump and whether another feature changes independently.',targetSeconds:35};
    }
    if(family===1) {
      const step=level==='foundation'?1:rng.pick([1,2,3]),start=rng.int(1,Math.min(4,16-step*4)),correct=start+step*4;
      const counts=Array.from({length:4},(_,i)=>start+i*step),candidates=[correct-step,correct+1,correct+step,correct-1,start].filter(x=>x>0&&x<=16);
      for(let i=1;i<=16;i++) candidates.push(i);
      return {topic:'Abstract quantity patterns',stimulus:wrap('Dot sequence',figureRow(counts.map((c,i)=>dots(c,`Frame ${i+1}`))),'Count the dots; their reading order is left to right, row by row.'),prompt:'Which group of dots comes next?',...shuffledChoices(rng,candidates,correct,x=>`${x} dots`,x=>dots(x)),explanation:`The counts are ${counts.join(', ')}. Each frame adds ${step} dot${step===1?'':'s'}, so the next count is ${correct}.`,steps:[`Count each frame: ${counts.join(', ')}.`,`The successive differences are all ${step}.`,`${counts[3]} + ${step} = ${correct}.`],tip:'Translate a busy pattern into one feature, such as count. Check every transition before extending the rule.',targetSeconds:30};
    }
    if(family===2) {
      const pairs=[[3,6],[5,9],[6,12],[10,3],[9,10]],row1=rng.pick(pairs),row2=rng.pick(pairs.filter(x=>x!==row1)),row3=rng.pick(pairs.filter(x=>x!==row1&&x!==row2)),correct=row3[0]^row3[1];
      const body=[row1,row2,row3].map((pair,i)=>`<div class="sv-matrix-row" style="display:flex;gap:8px;align-items:center;justify-content:center">${maskGrid(pair[0],`Row ${i+1}: A`)}${maskGrid(pair[1],'B')}${i===2?svg(110,130,'Missing panel',text(55,79,'?',44)):maskGrid(pair[0]^pair[1],'Result')}</div>`).join('');
      const candidates=[row3[0]|row3[1],row3[0]&row3[1],row3[0],row3[1],15^correct,0,15];
      return {topic:'Abstract matrix combinations',stimulus:wrap('Apply the row rule',body,'The same cell-by-cell rule combines A and B to create the result in every row.'),prompt:'Which panel completes the third row?',...shuffledChoices(rng,candidates,correct,x=>gridDesc([[x&1?1:0,x&2?1:0],[x&4?1:0,x&8?1:0]]),x=>maskGrid(x)),explanation:'A cell is filled in the result only when it is filled in exactly one of the two input panels. Filled cells shared by both inputs disappear.',steps:['In row 1, compare the same cell across A, B and Result.','The same “one filled, but not both” rule also explains row 2.','Apply that rule to each cell in row 3.'],tip:'Test a possible combination rule against overlapping cells. Those cells distinguish “either” from “one or the other, but not both”.',targetSeconds:50};
    }
    const shapes=rng.shuffle([0,1,2,3]).slice(0,level==='stretch'?4:3),start=rng.int(0,shapes.length-1),initial=rng.int(0,1)===1,count=level==='stretch'?6:5;
    const at=i=>({kind:shapes[(start+i)%shapes.length],fill:i%2===0?initial:!initial}),correct=at(count),candidates=[];
    candidates.push({kind:correct.kind,fill:!correct.fill},{kind:at(count-1).kind,fill:correct.fill},{kind:at(count+1).kind,fill:correct.fill});
    return {topic:'Independent abstract features',stimulus:wrap('Shape and fill sequence',figureRow(Array.from({length:count},(_,i)=>singleSymbol(at(i),String(i+1))))),prompt:'Which symbol comes next?',...shuffledChoices(rng,candidates,correct,x=>`${x.fill?'Filled':'Outline'} ${shapeNames[x.kind]}`,x=>singleSymbol(x)),explanation:`Shapes cycle through ${Array.from({length:shapes.length},(_,i)=>shapeNames[at(i).kind]).join(', ')}. Fill alternates independently between filled and outline.`,steps:[`Continue the ${shapes.length}-shape cycle to get a ${shapeNames[correct.kind]}.`,`Alternate the fill from the preceding symbol, giving ${correct.fill?'filled':'outline'}.`,`Combine the two features: ${correct.fill?'filled':'outline'} ${shapeNames[correct.kind]}.`],tip:'Solve each feature as its own sequence, then combine them. An answer can have the correct shape but the wrong fill.',targetSeconds:40};
  };

  window.SavilleVisualInfo = {diagrammaticTemplates:6,spatialTemplates:4,mechanicalTemplates:5,abstractTemplates:4,version:'1'};
})();
