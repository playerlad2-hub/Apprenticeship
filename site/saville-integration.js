/* Integrate the full trainer into the existing Career Hub navigation and provider page. */
(() => {
  'use strict';
  const href='saville.html';
  const oldMenu=renderMenu;
  renderMenu=function(){
    oldMenu();
    const group=[...document.querySelectorAll('.provider-group')].find(el=>el.querySelector('h2')?.textContent.trim()==='Saville Assessment');
    if(!group)return;
    const description=group.querySelector('.provider-heading p');
    if(description)description.textContent='Complete preparation centre · five timed profiles · seven skills · JLR preparation';
    const grid=group.querySelector('.simple-games');
    if(grid)grid.innerHTML=[
      ['Full mock assessments','Published timing profiles, fresh forms, exact replays and worked results.','saville.html#setup','analysis'],
      ['Learn & improve','Choose a skill, difficulty and topic. Get hints and explained answers.','saville.html','pattern'],
      ['JLR preparation','Level 6/7 aptitude, situational judgement and personality familiarisation.','saville.html#jlr','team'],
      ['Your Saville progress','Review attempts, retry mistakes, compare fresh forms and export progress.','saville.html#progress','sequence']
    ].map(([title,description,url,icon])=>`<a class="simple-game saville-entry" href="${url}" style="text-decoration:none;color:inherit"><div class="hub-icon">${svgIcon(icon,24)}</div><div><b>${title}</b><p>${description}</p><small>Open practice centre →</small></div></a>`).join('');
    group.insertAdjacentHTML('beforeend','<p class="hub-footer">Original practice based on published formats. Match the test named in your invitation; employer questions and scoring can differ.</p>');
  };
  if(typeof providerDescriptions!=='undefined')providerDescriptions['Saville Assessment']='Full aptitude practice, repeat attempts, personal feedback and JLR preparation';
  if(typeof hNav!=='undefined'&&!hNav.some(x=>x[0]==='savillepractice'))hNav.push(['savillepractice','Saville practice','games']);
  if(typeof careerNavGroups!=='undefined'){
    const prep=careerNavGroups.find(g=>g[0]==='Preparation');
    if(prep&&!prep[1].includes('savillepractice'))prep[1].splice(prep[1].indexOf('menu')+1,0,'savillepractice');
  }
  if(typeof careerNavIcons!=='undefined')careerNavIcons.savillepractice=careerNavIcons.menu;
  const oldAction=doAction;
  doAction=function(action,node){
    if(action==='savillepractice'){location.href=href;return;}
    // Old saved links to the four earlier Saville drills now open the relevant new area.
    if(action==='open'&&node?.dataset.id?.startsWith('saville-')){
      const map={'saville-numerical':'numerical','saville-logical':'diagrammatic','saville-parallel':'diagrammatic','saville-levers':'mechanical'};
      location.href=href+'?area='+(map[node.dataset.id]||'numerical');return;
    }
    return oldAction(action,node);
  };
  if(location.hash==='#assessment')setTimeout(()=>renderMenu(),200);
})();
