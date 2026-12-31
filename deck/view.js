import { calculate, normalizeBalance, normalizePax } from '../calculator.js';
import { sections, byId } from './catalogue.js';
import { deckLink, readScenario, maxCourses } from './scenario.js';
import { readTag, shareOrigin, taggedHash } from './entity.js';

const corporate = location.pathname === '/corpdeck';
let company = '';
let openedWithPlan = false;

const el = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const slides = [];
const courses = [...byId.values()];
const cat = id => byId.get(id);
let current = 0;

const images = {
  "hero": "/deck/images/vi-workshop-b492d4f10f43.webp",
  "work": "/deck/images/instructor.webp",
  "end": "/deck/images/facade.webp",
  "ai": "/deck/images/learning.webp",
  "data": "/deck/images/team.webp",
  "marketing": "/deck/images/vi-hands-on-16f44eb926ac.webp",
  "security": "/deck/images/workshop-table.webp",
  "people": "/deck/images/collaboration.webp",
  "growth": "/deck/images/consultation.webp",
  "logo": "/deck/images/vi-logo.svg"
};
const copy = {
  "cover.line": "Hands-on training in AI, technology and soft skills.",
  "about.heading": "We start with work your team already does.",
  "about.work": "Our goal is to help people grow in their careers and build the skills your business needs.",
  "about.check": "Teams practise using AI and other digital tools to solve everyday problems at work.",
  "about.accred": "Vertical Institute offers WSQ-accredited courses in Singapore. Selected programmes have IBF accreditation.",
  "about.scope": "Private classes can use examples based on finance or technology standards. We’ll check certification separately.",
  "funding.heading": "Course fees and funding",
  "fund.aa.title": "Course fee subsidy",
  "fund.aa.text": "Up to 50% for eligible employer-sponsored Singapore citizens and PRs on qualifying courses.",
  "fund.bb.title": "Enhanced support",
  "fund.bb.text": "Up to 70% for eligible SME-sponsored Singapore citizens and PRs. At the 50% rate, eligible Singapore citizens aged 40+ may receive 20 extra percentage points.",
  "fund.cc.title": "Enhanced SFEC",
  "fund.cc.text": "Eligible employers can unlock up to S$10,000 in SkillsFuture Enterprise Credit. One shared balance can cover up to 100% of eligible net fees across courses. GST remains payable.",
  "fund.footer": "Check course, employer and participant eligibility before enrolment.",
  "compare.heading": "Support by employee group",
  "support.0.local": "Check the applicable 50% or 70% subsidy and available enhanced SFEC.",
  "support.0.other": "Full tuition plus GST. No SSG subsidy or enhanced SFEC.",
  "support.1.local": "Claim S$4.50 per eligible training hour separately, capped at S$100,000 per enterprise per calendar year.",
  "support.1.other": "No AP in this estimate.",
  "support.2.local": "Employers may qualify for a 400% tax deduction on the first S$400,000 of eligible training expenses per year of assessment, after grants and subsidies. Check course and expense eligibility for both groups.",
  "support.3.local": "Estimates include 9% GST on full tuition. GST-registered employers may claim input tax if eligible. Check with Finance.",
  "support.footer": "AP, EIS and input tax claims do not reduce the upfront payment.",
  "courses.heading": "What would your team like to learn?",
  "tools.heading": "Tools by task",
  "tool.0.text": "Draft and check a summary.",
  "tool.1.text": "Connect tools and test a workflow.",
  "tool.2.text": "Query data and explain the results.",
  "tool.3.text": "Prototype a page or test a campaign.",
  "tools.note": "Tools vary by course. We’ll confirm tools, licences and access before training.",
  "format.heading": "Public or private training?",
  "format.desc": "Join a scheduled class. We’ll confirm attendance requirements and which assessments apply.",
  "format.practical.text": "Show the skill on a sample task.",
  "format.written.text": "Explain your approach and decisions.",
  "format.home.text": "Apply the skill independently if required.",
  "format.custom": "We adapt delivery. The approved syllabus, required hours and assessments stay the same.",
  "tailor.0": "Practise with examples from your daily work.",
  "tailor.1": "Use approved tools that fit the course.",
  "tailor.2": "Plan sessions around your operations.",
  "tailor.3": "Review trainer experience and agree on examples together.",
  "format.note": "Private classes typically have more than 10 participants. For a group of 10, I can check what’s possible.",
  "process.heading": "Process at a Glance",
  "step.0.title": "Discuss priorities",
  "step.0.text": "Who’s joining and where do they need support in their daily work?",
  "step.1.title": "Review the proposal",
  "step.1.text": "Compare courses, formats, dates and fees. Check potential funding.",
  "step.2.title": "Confirm the programme",
  "step.2.text": "Agree on arrangements and sign the quotation.",
  "step.3.title": "Brief the trainer",
  "step.3.text": "For private classes, check trainer fit and agree on examples, tools and timing.",
  "step.4.title": "Review after training",
  "step.4.text": "Try the skills at work and review where your team still needs help.",
  "process.note": "To get started, share your team size, one task and your preferred training period.",
  "end.question": "Which task would your team like to improve?",
  "end.text": "Share an example and I’ll suggest where to start."
};

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const val=(key,text)=>copy[key]??text;
function field(key,text,tag='span',cls=''){
 return `<${tag} class="copy ${cls}">${esc(val(key,text))}</${tag}>`
}
const picture=(name,alt='',cls='')=>`<img draggable="false" class="${cls}" alt="${esc(alt)}" src="${images[name] || '/deck/images/' + name + '.svg'}">`;
const logo=()=>picture('logo','Vertical Institute','logo');
// Static paths from the existing VI catalogue (public/catalogue.js).
const conceptPaths = {
 "ai": "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z M4 2v4M2 4h4",
 "data": "M3 21h18M5 17v-5h3v5zM11 17V8h3v9z M17 17V3h3v14z",
 "power": "M3 3h18v16H3zM3 8h18M9 8v11M12 16l3-4 3 2",
 "marketing": "M3 10l16-6v14L3 14Z M6 15l2 6h4l-2-5M22 9v4",
 "seo": "M15 15l6 6 M17 10a7 7 0 1 0-14 0a7 7 0 1 0 14 0M6 11l3-3 2 2 3-3",
 "lock": "M12 2l8 4v6c0 4-4 8-8 10-4-2-8-6-8-10V6ZM8 12l3 3 5-6",
 "chain": "M8 3h8v7H8zM2 15h7v6H2zm13 0h7v6h-7zM12 10v3H5v2m7-2h7v2",
 "talk": "M2 4h15v11H8l-4 4v-4H2zM20 9h2v10h-2v3l-4-3h-5M6 8h7M6 11h4",
 "check": "M3 12l6 6L21 6",
 "stack": "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"
};
const subjectSigns = {ai:'ai',data:'data',marketing:'marketing',security:'lock',people:'chain',growth:'stack'};
const processSigns = ['talk','seo','check','power','data'];
function concept(sign) {
 const path = conceptPaths[sign];
 return typeof path==='string' ? `<svg class="concept" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${path}"/></svg>` : '';
}
// Use the same assets as the Tools slide, keyed to the courses on this page.
const toolExamples = {
 training:[['openai-icon','ChatGPT'],['copilot','Copilot']],
 automation:[['n8n-icon','n8n'],['ollama','Ollama']],
 'data-analytics':[['mysql-icon','MySQL'],['tableau-icon','Tableau']],
 'power-bi':[['microsoft-power-bi','Power BI']],
 'data-science':[['python','Python']],
 'digital-marketing':[['meta-icon','Meta'],['google-ads','Google Ads']],
 'google-analytics':[['google-analytics','Google Analytics']],
 'google-youtube-marketing':[['google-ads','Google Ads'],['youtube-icon','YouTube']],
 'ux-design':[['figma','Figma']]
};
function chapterMarks(part) {
 const marks = part.flatMap(c => Object.hasOwn(toolExamples,c.id) ? toolExamples[c.id] : []);
 if (!marks.length) return '';
 return `<div class="chapterMarks" role="group" aria-label="Tool examples">${marks.map(([id,name])=>`<span title="${esc(name)}">${picture(id,name)}</span>`).join('')}</div>`;
}
const pad=n=>String(n).padStart(2,'0');
const jump=(key,label,cls='')=>`<button data-go="${key}" class="${cls}">${label}</button>`;
const link=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
// A photograph sits behind the content. Only the ambient layer is defocused.
const environments={
 cover:'hero',about:'work',courses:'room','courses-ai':'ai','courses-data':'data',
 'courses-marketing':'marketing','courses-marketing-2':'growth','courses-security':'security',
 'courses-people':'people','courses-growth':'growth',format:'work',close:'end'
};
const scene=id=>id==='courses'?'<div class="scene" aria-hidden="true"></div>':environments[id]?`<div class="scene" aria-hidden="true">${picture(environments[id],'','ambient')}${picture(environments[id],'','sharp')}</div>`:'';
const layout=(id,title,kicker,heading,body,cls='')=>{
 const top=kicker?`<header><span class="folio">${pad(slides.length+1)} &nbsp; / &nbsp; 17</span></header>`:'';
 slides.push({id,title,html:`<section class="slide ${cls}" data-slide="${id}" aria-label="${esc(title)}">${scene(id)}${top}${heading?field(id+'.heading',heading,'h1'):''}${body}</section>`})
};
function message(key,heading,copy){
 return `<div class="message">${field(key+'.title',heading,'h3')}${field(key+'.text',copy,'p')}</div>`
}
function intro(){
 const signature=`<div class="signature">${field('person','Ryan Euclid Chin','strong')}${field('role','Enterprise Account Exec','p')}<div class="front-contact"><a href="mailto:ryanchin@verticalinstitute.com">${field('email','ryanchin@verticalinstitute.com')}</a><a href="tel:+6591443890">${field('phone','+65 9144 3890')}</a></div></div>`;
 layout('cover','Corporate Deck','','',`<div class="front">${logo()}<div class="frontTitle">

 ${field('cover.name','Vertical Institute','h1')}
 ${field('cover.line','Practical training in AI, technology and soft skills for your team.','p','lead')}
 <p id="prepared-for" hidden></p>
 </div>${signature}</div>`,'fullcover');
 layout('about','About VI','Vertical Institute','We start with work your team already does.',`<div class="split"><div>

 ${field('about.work',copy['about.work'],'p','lead')}
 ${field('about.check',copy['about.check'],'p','lead')}
 </div><aside><div class="cred">
 ${field('about.accred','Vertical Institute is a Singapore training provider offering WSQ-accredited courses. IBF accreditation applies to selected programmes.','p')}
 ${field('about.scope','For private training, we can map examples to finance or technology standards. We’ll check any specific certification separately.','p')}</div></aside></div>`,'about');
 layout('funding','Funding schemes','Employer funding','Grant & Funding Summary',`<div class="grants">
 <div>${field('fund.a','50%','strong')}${message('fund.aa','Course fee subsidy','Eligible employer-sponsored Singapore citizens and permanent residents can receive up to 50% support on qualifying courses.')}</div>
 <div>${field('fund.b','70%','strong')}${message('fund.bb','Enhanced support','Eligible SME-sponsored citizens and PRs can receive up to 70%. At the 50% rate, eligible Singapore citizens aged 40 or above can receive another 20 percentage points.')}</div>
 <div>${field('fund.c','S$10,000','strong')}${message('fund.cc','Enhanced SFEC','Eligible employers can unlock up to S$10,000 in SkillsFuture Enterprise Credit. One company balance can cover up to 100% of qualifying net fees across courses. GST remains payable.')}</div>
 </div><div class="refline">${field('fund.footer','Check the course, employer and learner eligibility before signing up.')}<div>${link('https://www.tpgateway.gov.sg/training-grants/training-grants-from-government-agencies/course-fee-grants-for-employers','SSG funding')} ${link('https://file.go.gov.sg/sfec-faq-employer.pdf','SFEC guide')}</div></div>`,'funding');
 const support=[
 ['Course fees','Check the 50% or 70% subsidy and available enhanced SFEC.','Full tuition and GST apply. No SSG or enhanced SFEC offset.'],
 ['Absentee Payroll (AP)','Claim S$4.50 per eligible training hour separately. The annual cap is S$100,000 per enterprise.','No AP support in this estimate.'],
 ['Enterprise Innovation Scheme (EIS)','Employers may qualify for a 400% tax deduction on the first S$400,000 of eligible training expenses per year of assessment, net of grants and subsidies. Check course and expense eligibility for both groups.'],
 ['GST on tuition','These estimates use 9% GST on full course fees. A GST-registered employer may claim input tax if the conditions are met. Confirm with Finance.']
 ];
 const heading = 'What changes for work pass holders?';
 const estimate = jump('calculator','Calculate fees →','action');
 const comparison = corporate
   ? `<div class="support-intro"><div>${field('compare.heading',heading,'h1')}${companyControls('funding')}</div>${estimate}</div>`
   : `<div class="customer">${companyControls('funding')}${estimate}</div>`;
 layout('compare','Eligibility by employee','Employer funding',corporate?'':heading,`
 ${comparison}
 <table class="compare"><thead><tr><th>Employer checks</th><th>Eligible Singapore citizens / PRs</th><th>Work pass holders</th></tr></thead><tbody>
 ${support.map((row,i)=>`<tr><th>${field('support.'+i,row[0])}</th><td colspan="${row.length===2?2:1}">${field('support.'+i+'.local',row[1])}</td>${row[2]?' <td>'+field('support.'+i+'.other',row[2])+'</td>':''}</tr>`).join('')}</tbody></table>
 <div class="refline">${field('support.footer','AP, EIS and any input tax claims are separate from the upfront payment.')}<div>${link('https://www.iras.gov.sg/schemes/disbursement-schemes/enterprise-innovation-scheme-%28eis%29','IRAS · EIS')} ${link('https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/claiming-gst-(input-tax)/conditions-for-claiming-input-tax','IRAS · GST')}</div></div>`,'eligibility');
}
function catalogue(){
 const first=s=>'courses-'+s.art;
 layout('courses','All courses','Course catalogue','What does your team want to learn?',`<div class="index">
 ${sections.map((s,i)=>`<div class="subject"><div><small>${pad(i+1)}${corporate ? concept(subjectSigns[s.art]) : ''}</small>${field('section.'+s.art,s.title,'h2')}<span class="n-course">${s.courses.length} courses</span></div><button data-go="${first(s)}" class="go" aria-label="Open ${esc(s.title)}">→</button></div>`).join('')}</div>`,'directory');
 for(const s of sections){
  const parts=s.courses.length>4?[s.courses.slice(0,3),s.courses.slice(3)]:[s.courses];
  parts.forEach((part,n)=>{
   const id=first(s)+(n?'-2':''),cap=parts.length>1?' &nbsp; / &nbsp; '+(n+1)+' of '+parts.length:'';
   const chapterLinks = `<div class="chapterlinks">${jump('courses','← All courses')}${parts.length>1?jump(first(s)+(n?'':'-2'),n?'First three':'Next three →'):''}</div>`;
   layout(id,s.title+(parts.length>1?' · '+(n+1):''),'Course catalogue'+cap,'',`<div class="coursegrid">
    <div class="chapter">${field('section.'+s.art,s.title,'h1')}${field('section.'+s.art+'.intro',s.summary,'p')}
    ${corporate ? `<div class="chapterFoot">${chapterLinks}${chapterMarks(part)}</div>` : chapterLinks}</div>
    <div class="rows rows${part.length}">${part.map(c=>`<article data-course="${c.id}"><div><h2>${field('name.'+c.id,c.title)}</h2>
    <p class="outcome">${field('out.'+c.id,c.outcome)}</p>
    <p class="topics">${c.modules.map((v,i)=>field('module.'+c.id+'.'+i,v)).join('<i> · </i>')}</p></div>
    <button data-info="${c.id}" aria-label="Course details for ${esc(c.title)}">↗</button></article>`).join('')}</div>
    </div>`,'catalogue')
  })
 }
}
function extras(){
 const tools=[
 ['AI assistants','Draft, compare and check information.',['openai-icon','ChatGPT'],['copilot','Copilot'],['claude-icon','Claude'],['gemini','Gemini']],
 ['Automation & code','Connect steps and test a workflow.',['n8n-icon','n8n'],['ollama','Ollama'],['docker-icon','Docker'],['python','Python']],
 ['Data & analytics','Query data and explain the results.',['mysql-icon','MySQL'],['tableau-icon','Tableau'],['microsoft-power-bi','Power BI'],['google-analytics','Analytics']],
 ['Design & marketing','Prototype a page or test a campaign.',['figma','Figma'],['google-ads','Google Ads'],['meta-icon','Meta'],['youtube-icon','YouTube']]
 ];
 layout('tools','Tools','Hands-on learning','Tools your team can practise with',`<div class="tools">${tools.map(([h,desc,...icons],i)=>`<div class="toolset">${message('tool.'+i,h,desc)}${icons.map(([icon,name])=>`<div>${picture(icon)}<span>${esc(name)}</span></div>`).join('')}</div>`).join('')}</div>${field('tools.note','Examples vary by course. We’ll confirm the tools, licences and access your team needs before training.','p','fine')}`,'toolpage');
 layout('format','Public or private','Delivery options','Public or private training?',`<div class="formats">
 <div>${field('format.public','Public class','h2')}${field('format.desc','Your staff join a scheduled class. We’ll explain the attendance requirements and which assessments apply.','p')}
 ${message('format.practical','Practical assessment','Demonstrate the skill on a sample task.')}
 ${message('format.written','Written assessment','Explain the concepts and the choices you made.')}
 ${message('format.home','Take-home assignment','Apply what you learnt independently where the course requires it.')}</div>
 <div>${field('format.private','Private class','h2')}${field('format.custom','We adapt the delivery and keep the approved syllabus, required hours and assessments.','p')}
 ${['Tailor exercises to your daily work.','Use your approved tools where they fit the course.','Plan session times around your operations.','Review the trainer’s experience and agree on examples together.'].map((v,i)=>`<div class="tailor"><strong>${pad(i+1)}</strong>${field('tailor.'+i,v)}</div>`).join('')}
 </div></div>${field('format.note','Private classes are typically for more than 10 participants. For a group of 10, I can check the arrangements with you.','p','fine')}`,'format');
 layout('calculator','Grant calculator','','',calculatorView(),'calculator');
 const items=[
 ['Discuss priorities','Identify who’s joining, how they work today and where they need support.'],
 ['Review the proposal','Compare courses, formats, dates and fees. Check the funding that may apply.'],
 ['Confirm the programme','Agree on the arrangements and sign the quotation.'],
 ['Brief the trainer','For private classes, review trainer fit and agree on examples, tools and timing.'],
 ['Train and review','Try the skills at work. Review what helped and where the team needs more support.']];
 layout('process','Process at a Glance','Working together','Process at a Glance',`<div class="steps">${items.map(([a,b],i)=>`<div><div class="chevron">${pad(i+1)}${corporate ? concept(processSigns[i]) : ''}</div>${message('step.'+i,a,b)}</div>`).join('')}</div>${field('process.note','To get started, share your team size, one task you want to improve and your preferred training period.','p','fine')}`,'process');
 layout('close','Next conversation','','',`<div class="front"><div class="frontTitle">${field('end.question','What’s one task your team would like to get better at?','h1')}${field('end.text','Share an example with me, and I’ll recommend a starting point.','p','lead')}</div>
 <div class="signature">${field('person','Ryan Euclid Chin','strong')}${field('role','Enterprise Accounts Exec.','p')}<div>${field('email','ryanchin@verticalinstitute.com')}<br>${field('phone','+65 9144 3890')}</div></div></div>`,'fullcover closing')
}

function viewCourse(id){
 const c=cat(id),d=el('#dialog');
 const title=val('name.'+id,c.title);
 d.innerHTML=`<button aria-label="Close details" class="dismiss">×</button>
 <h2>${esc(title)}</h2><p>${esc(val('out.'+id,c.outcome))}</p>
 <ol>${c.modules.map((v,i)=>`<li>${esc(val('module.'+id+'.'+i,v))}</li>`).join('')}</ol>
 <p class="price">${cash(c.fee)} per person before GST and funding</p>
 <div class="actions"><button class="action" data-price="${id}">Estimate fees →</button>
 ${link(c.url,'View course')}</div>`;
 d.showModal();
}
function screen(){
 const stage=el('#stage');
 const narrow=matchMedia('(max-width:760px) and (orientation:portrait)').matches;
 const scale=Math.min(stage.clientWidth/1280,stage.clientHeight/720);
 stage.style.setProperty('--ratio',narrow?'1':String(scale));
 stage.style.setProperty('--sw',(scale*1280)+'px');
 stage.style.setProperty('--sh',(scale*720)+'px');
}
function go(to){
 const n=typeof to==='string'?slides.findIndex(s=>s.id===to):to;
 if(n<0||n>=slides.length)return;
 current=n;
 all('.slide').forEach((s,i)=>s.classList.toggle('active',i===current));
 const id=slides[n].id;

 el('#jump').value=id;
 el('#back').disabled=!n;el('#forward').disabled=n===slides.length-1;
 el('#progress').value=n+1;
 el('#number').textContent=pad(n+1)+' / '+pad(slides.length);
 el('#stage').scrollTop=0;
 document.title=slides[n].title+' · Vertical Institute';
 all('#nav [data-go]').forEach(b=>b.classList.toggle('selected',b.dataset.go===id||b.dataset.go==='courses'&&id.startsWith('courses-')));
 screen();
}
function route(e){
 const b=e.target.closest('button');
 if(!b){
  if(e.target.id==='dialog')el('#dialog').close();
  const target=e.target.closest('[data-course],.subject');
  if(target)target.querySelector('button').click();
  return
 }
 if(b.dataset.go)go(b.dataset.go);
 if(b.dataset.info)viewCourse(b.dataset.info);
 if(b.classList.contains('dismiss'))el('#dialog').close();
 if(b.dataset.price){el('#dialog').close();chooseCourse(b.dataset.price);go('calculator')}
}
function boot(){
 intro();catalogue();extras();
 el('#stage').innerHTML='<div id="canvas">'+slides.map(s=>s.html).join('')+'</div>';
 el('#nav').innerHTML=`<div class="links">${jump('cover','Home')}${jump('funding','Funding')}${jump('courses','Courses')}${jump('format','Delivery')}${jump('calculator','Calculator')}${jump('process','Process')}</div>
 <div class="paging"><select id="jump" aria-label="Go to slide">${slides.map((s,i)=>`<option value="${s.id}">${pad(i+1)} &nbsp; ${esc(s.title)}</option>`).join('')}</select>
 <button id="back" aria-label="Previous slide">←</button><span id="number"></span><button id="forward" aria-label="Next slide">→</button>
 <button type="button" id="share" aria-label="Copy link with course and funding settings" title="Copy link with course and funding settings only"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7L12 5M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19"/></svg><span>Copy link</span></button><button id="print" title="Print slides or save as PDF">Print</button><button id="expand" title="Full screen" aria-label="Full screen">⛶</button></div><progress id="progress" max="${slides.length}"></progress>`;
 bindEstimate();
 el('#share').onclick=copyLink;
 document.addEventListener('click',route);
 el('#jump').onchange=e=>go(e.target.value);
 el('#back').onclick=()=>go(current-1);el('#forward').onclick=()=>go(current+1);
 el('#print').onclick=()=>{
   document.activeElement.blur();
   window.print();
 };
 el('#expand').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{document.body.classList.toggle('presenting');screen()}
 };
 if(!document.fullscreenEnabled)el('#expand').hidden=true;
 document.addEventListener('fullscreenchange',screen);
 document.addEventListener('keydown',e=>{
   if(el('#dialog').open||e.target.closest('input,select,textarea')||e.altKey||e.metaKey||e.ctrlKey)return;
   if(['ArrowRight','PageDown'].includes(e.key)||(e.key===' '&&!e.target.closest('button'))){e.preventDefault();go(current+1)}
   if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();go(current-1)}
   if(e.key==='Home')go(0);if(e.key==='End')go(slides.length-1);
   if(e.key==='Escape'){document.body.classList.remove('presenting');screen()}
 });
 let sx,sy;
 el('#stage').addEventListener('touchstart',e=>{if(e.target.closest('select,button,input,a')){sx=undefined;return}
 sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 el('#stage').addEventListener('touchend',e=>{if(sx===undefined)return;const dx=e.changedTouches[0].clientX-sx;
 if(Math.abs(dx)>64&&Math.abs(dx)>1.8*Math.abs(e.changedTouches[0].clientY-sy))go(current+(dx<0?1:-1));sx=undefined},{passive:true});

 window.addEventListener('hashchange',openLink);window.addEventListener('resize',screen);
 window.addEventListener('afterprint',screen);openLink();
 document.fonts.ready.then(()=>{screen();document.body.dataset.ready='true'})
}

// Inputs live in this presentation only. Each phase receives the previous phase's balance.
const cash=n=>'S$'+(Math.round(n)/100).toLocaleString('en-SG',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2});
function companyControls(key){
 // A deliberate company tag is display-only. Never mount form controls on /corpdeck.
 if (corporate) return '<span class="company-display" hidden></span>';
 return `<label class="entity">Entity <input type="text" maxlength="65" autocomplete="off" aria-label="Entity name" placeholder="Company name" id="entity-${key}" data-entity></label>
 <label class="registration"><input type="checkbox" id="gst-${key}" data-gst> GST registered</label>`
}
const newPhase=(id='training')=>({id,rate:50,local:1,foreign:0,older:0,on:true});
let phases=[newPhase()],at=0,wallet=0;
function calculatorView(){
 const step=(name,label)=>`<div class="stepper"><button data-unit="${name}" data-step="-1" aria-label="Remove one ${label}">−</button><input id="${name}" type="number" min="0" max="9999" inputmode="numeric" aria-label="${label}"><button data-unit="${name}" data-step="1" aria-label="Add one ${label}">+</button></div>`;
 const row=(text,id,desc='',cls='')=>`<tr class="${cls}"><th>${text} <small id="${id}-note">${desc}</small></th><td id="local-${id}"></td><td id="foreign-${id}"></td></tr>`;
 return `<div class="calcTop"><h1>SFEC Grant Calculator</h1>${companyControls('calc')}<button id="reset">Reset</button></div>
 <div class="controls"><label>Course<select id="course">${sections.map(s=>`<optgroup label="${esc(s.title)}">${s.courses.map(c=>`<option value="${c.id}">${esc(val('name.'+c.id,c.title))}</option>`).join('')}</optgroup>`).join('')}</select></label>
 <fieldset><legend>SSG subsidy</legend><div class="segmented">${[0,50,70].map(n=>`<label><input type="radio" value="${n}" name="subsidy"><span>${n}%</span></label>`).join('')}</div></fieldset>
 <label>SFEC offset<div class="switch"><input id="sfec-enabled" type="checkbox" role="switch" aria-label="Apply enhanced SFEC"><span id="switch-label">100%</span></div></label>
 <label>Opening SFEC (S$)<input id="sfec-balance" inputmode="decimal" type="number" min="0" max="10000" step="0.01"></label></div>
 <div class="tranche"><span id="phases"></span><button id="plan" hidden>See plan</button><button id="addPhase">＋ Course</button><button id="removePhase">Remove</button><strong id="available"></strong><button id="fill-target"></button></div>
 <table id="fees-table"><thead><tr><th><button id="toggle-pass">Hide work pass</button></th><th>Singaporeans / PRs</th><th>Work pass holders</th></tr></thead><tbody>
 <tr><th>Participants <small id="age-rule">SC aged 40+ included in SG/PR</small></th><td><div class="counts">${step('local-pax','SG/PR participants')}<label id="age">SC 40+ <input id="local-older" type="number" min="0" inputmode="numeric" aria-label="Eligible Singapore citizens 40 and above within SG/PR total"></label></div></td><td>${step('foreign-pax','work pass participants')}</td></tr>
 ${row('Total course fees','gross')+row('After course subsidy','net')+row('SFEC offset','offset','Eligible net fees only')+row('After SFEC offset','after')+row('Total GST','gst','9% of full fees')+row('Upfront payable','payable','Including GST','payable-row')}
 </tbody></table>
 <div class="subtotal"><div><span id="credit-used"></span> <span id="credit-remaining"></span><progress id="meter" max="100"></progress></div><div id="summary-label"></div><output id="total-payable" aria-live="polite"></output></div>
 <p class="calcNote" id="tax-note"></p><section id="plan-print" hidden></section>`
}
function chooseCourse(id){
 phases[at].id=id;syncEstimate();
}
function results(){
 let balance=wallet;
 return phases.map(p=>{
  const result=calculate({subsidy:p.rate,sfec:p.on?100:0,balance,[p.id]:{local:p.local,foreign:p.foreign,localOlder:p.older,eligibleOlder:p.rate===50?p.older:0}});
  balance=result.remaining;return result
 })
}
function syncEstimate(){
 const p=phases[at];
 el('#course').value=p.id;el('input[name=subsidy][value="'+p.rate+'"]').checked=true;
 el('#sfec-enabled').checked=p.on;el('#sfec-balance').value=wallet/100;
 for(const [k,key] of [['local-pax','local'],['foreign-pax','foreign'],['local-older','older']])el('#'+k).value=p[key];
 renderEstimate()
}
function renderEstimate(){
 const p=phases[at],rows=results(),r=rows[at],one=r.rows.find(x=>x.id===p.id),remaining=rows.at(-1).remaining;
 const put=(key,text)=>{el('#'+key).textContent=text};
 const older=p.rate===50&&p.older;
 el('#age').hidden=el('#age-rule').hidden=p.rate!==50;
 el('#local-older').max=p.local;
 put('switch-label',p.on?'100%':'Off');
 put('available','Available here  '+cash(r.balance));
 put('gross-note',cash(one.fee)+' per person');
 put('net-note',p.rate+'%'+(older?' · 70% for '+p.older+' eligible SCs aged 40+':' subsidy'));
 put('offset-note',p.on?'Up to 100% of eligible net fees':'Offset off');
 put('fill-target',p.on&&r.balance?'Use '+one.target+' pax ↗':'No offset');
 el('#fill-target').disabled=!p.on||!r.balance;
 el('#phases').innerHTML=phases.map((z,i)=>`<button data-phase="${i}" aria-pressed="${i===at}" title="${esc(val('name.'+z.id,cat(z.id).title))}">${i+1}</button>`).join('');
 el('#addPhase').disabled=phases.length>=maxCourses;el('#removePhase').hidden=phases.length===1;
 const values={gross:[r.localGross,r.foreignGross],net:[r.localNet,r.foreignGross],offset:[r.localOffset,0],after:[r.shortfall,r.foreignGross],gst:[r.localGst,r.foreignGst],payable:[r.localPayable,r.foreignPayable]};
 for(const [key,[a,b]] of Object.entries(values)){
  put('local-'+key,(key==='offset'&&a?'−':'')+cash(a));put('foreign-'+key,key==='offset'?'Not eligible':cash(b))
 }
 put('credit-used','SFEC used  '+cash(wallet-remaining));
 put('credit-remaining','Remaining  '+cash(remaining));
 el('#meter').value=wallet?100*(wallet-remaining)/wallet:0;
 put('summary-label',rows.length===1?'Total upfront':'Total for '+rows.length+' courses');
 put('total-payable',cash(rows.reduce((sum,a)=>sum+a.totalUpfront,0)));
 planSummary(rows);
 const taxInfo = corporate ? 'GST is included upfront. Check any input tax claim with Finance.'
   : el('#gst-calc').checked ? 'Check input tax with Finance. GST is included upfront.' : 'GST stays payable. Check GST registration separately.';
 put('tax-note','Illustration only. Confirm eligibility, fees and separate charges. AP and EIS are excluded. '+taxInfo);
}
function bindEstimate(){
 all('[data-entity]').forEach(e=>e.oninput=()=>all('[data-entity]').forEach(x=>{if(x!==e)x.value=e.value}));
 all('[data-gst]').forEach(e=>e.onchange=()=>{all('[data-gst]').forEach(x=>x.checked=e.checked);renderEstimate()});
 el('#course').onchange=e=>chooseCourse(e.target.value);
 all('[name=subsidy]').forEach(r=>r.onchange=()=>{phases[at].rate=Number(r.value);renderEstimate()});
 el('#sfec-enabled').onchange=e=>{phases[at].on=e.target.checked;renderEstimate()};
 const balance=el('#sfec-balance');
 balance.oninput=()=>{wallet=normalizeBalance(Number(balance.value)*100);if(balance.value>10000||balance.value<0) balance.value=wallet/100;renderEstimate()};
 balance.onblur=()=>balance.value=wallet/100;
 const keys={'local-pax':'local','foreign-pax':'foreign','local-older':'older'};
 for(const [k,key] of Object.entries(keys)){
  const input=el('#'+k);
  input.oninput=()=>{
   const p=phases[at];p[key]=normalizePax(input.value);p.older=Math.min(p.local,p.older);
   if(key==='local')el('#local-older').value=p.older;
   if(input.value!=='')input.value=p[key];renderEstimate()
  };input.onblur=()=>input.value=phases[at][key]
 }
 all('[data-step]').forEach(b=>b.onclick=()=>{const input=el('#'+b.dataset.unit);input.value=Number(input.value)+Number(b.dataset.step);input.oninput()});
 el('#fill-target').onclick=()=>{const p=phases[at],one=results()[at].rows.find(y=>y.id===p.id);p.local=one.target;p.older=one.targetAges.eligible;syncEstimate()};
 el('#phases').onclick=e=>{if(e.target.dataset.phase!==undefined){at=Number(e.target.dataset.phase);syncEstimate()}};
 el('#addPhase').onclick=()=>{
  const p=phases[at],next=courses.find(c=>c.id==='automation'&&!phases.some(z=>z.id===c.id))||courses.find(c=>!phases.some(z=>z.id===c.id));
  phases.push({...p,id:next.id});at=phases.length-1;syncEstimate()
 };
 el('#removePhase').onclick=()=>{if(phases.length>1){phases.splice(at,1);at=Math.min(at,phases.length-1);syncEstimate()}};
 el('#toggle-pass').onclick=()=>{
  const hidden=el('#fees-table').classList.toggle('single');
  el('#toggle-pass').textContent=hidden?'Show work pass':'Hide work pass';
  if(hidden){for(const p of phases){p.held=p.foreign;p.foreign=0}}
  else for(const p of phases)p.foreign=p.held||0;
  syncEstimate()
 };
 el('#plan').onclick=()=>{const d=el('#dialog');d.innerHTML='<button aria-label="Close details" class="dismiss">×</button>'+el('#plan-print').innerHTML;d.showModal()};
 el('#reset').onclick=()=>{
  openedWithPlan=false;
  phases=[newPhase()];wallet=0;at=0;
  el('#fees-table').classList.remove('single');el('#toggle-pass').textContent='Hide work pass';
  all('[data-entity]').forEach(x=>x.value=company);all('[data-gst]').forEach(x=>x.checked=false);syncEstimate()
 };
 syncEstimate()
}

function planSummary(rows){
 el('#plan').hidden=rows.length<2;
 const box=el('#plan-print');
 if(rows.length<2){box.innerHTML='';return}
 box.innerHTML=`<div class="plan-summary"><h2>Training plan</h2>
    <table><thead><tr><th>Course</th><th>Credit used</th><th>Due incl. GST</th></tr></thead>
    <tbody>${rows.map((r,i)=>`<tr><td>${i+1}. ${esc(val('name.'+phases[i].id,cat(phases[i].id).title))}
      <small>${r.localPax} SG/PR · ${r.foreignPax} work pass · ${r.subsidy}% base${r.subsidy===50&&phases[i].older?' · '+phases[i].older+' eligible at 70%':''}</small></td><td>${cash(r.offset)}</td><td>${cash(r.totalUpfront)}</td></tr>`).join('')}
    <tr><th>Total</th><th>${cash(wallet-rows.at(-1).remaining)}</th><th>${cash(rows.reduce((s,r)=>s+r.totalUpfront,0))}</th></tr></tbody></table>
    <p>Shared opening SFEC ${cash(wallet)} · Remaining ${cash(rows.at(-1).remaining)}</p>
    <p>Illustration only. Confirm eligibility and any separate charges. AP, EIS and input tax claims are excluded.</p></div>`
}

function showCompany(name) {
  company = name;
  const caption = el('#prepared-for');
  caption.hidden = !company;
  caption.replaceChildren();
  if (company) {
    const label = document.createElement('strong');
    label.textContent = company;
    caption.append('Prepared for ', label);
  }
  all('.company-display').forEach(label => {
    label.textContent = company;
    label.hidden = !company;
  });
  const share = el('#share');
  share.querySelector('span').textContent = company ? 'Copy tagged link' : 'Copy link';
  share.title = company ? 'Copy link including the displayed company and estimate' : 'Copy link with course and funding settings only';
  share.setAttribute('aria-label', share.title);
}

// Copy only on a deliberate click. A denied clipboard still leaves a selectable URL.
let timer;
function announce(text) {
  const notice = el('#notice');
  clearTimeout(timer);
  notice.textContent = text;
  timer = setTimeout(() => { notice.textContent = ''; }, 4900);
}
async function copyLink() {
  let url;
  let included = true;
  const disclosure = corporate
    ? (company ? 'The link includes the displayed company name.' : '')
    : 'Company name and GST registration stay here.';
  try {
    url = deckLink(phases, wallet);
    if (corporate) {
      // A catalogue-only link must not gain a suggested estimate on re-share.
      included = openedWithPlan || url !== deckLink([newPhase()], 0);
      url = shareOrigin(location.origin) + '/corpdeck' + taggedHash(company, included ? new URL(url).hash : '');
    }
  } catch (error) {
    announce(error.message);
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    announce((included ? 'Link copied with your course and funding settings. ' : 'Catalogue link copied. ') + disclosure);
  } catch {
    const d = el('#dialog');
    d.innerHTML = '<button aria-label="Close details" class="dismiss">×</button>' +
      (included ? '<h2>Copy estimate link</h2><p>Includes course choices, participant counts and funding settings. ' : '<h2>Copy catalogue link</h2><p>') +
      disclosure + '</p>' +
      '<input id="manual-link" aria-label="Share link" readonly>';
    const input = el('#manual-link');
    input.value = url;
    d.showModal();
    input.select();
  }
}

// Opening a shared scenario always starts on the cover. Local slide changes
// never replace the estimate in the address bar with a slide id.
function openLink() {
  const hash = location.hash;
  const slide = slides.find(s => '#' + s.id === hash);
  const tag = corporate ? readTag(hash) : null;
  if (tag) showCompany(tag.name);
  const settings = tag ? tag.params.toString() : hash;
  const scenario = readScenario(settings);
  const plan = scenario ? new URL(deckLink(scenario.phases, scenario.wallet)).hash : '';
  const canonical = slide ? hash : (tag ? taggedHash(company, plan) : plan);
  if (location.search || hash !== canonical) {
    history.replaceState(null, '', location.pathname + canonical);
  }
  if (el('#dialog').open) el('#dialog').close();
  if (!slide) {
    el('#reset').click();
    if (scenario) {
      openedWithPlan = true;
      ({phases, wallet} = scenario);
      syncEstimate();
    } else if (settings) {
      announce('This estimate link is incomplete or invalid. The calculator has opened with its defaults.');
    }
    if (tag?.rejected) announce('The company label was invalid and has been omitted.' +
      (settings && !scenario ? ' The estimate has been reset.' : ''));
  }
  go(slide ? slide.id : 0);
}

boot();
