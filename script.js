// Departments of the college
var DEPTS=["AIML","AI&DS","ECE","EEE","CSE","IT","CYBER"];

// Subjects for each department (same order as DEPTS). Edit these to match your syllabus.
var SUBJECTS=[
  ["Machine Learning","Deep Learning","Python Programming","Data Structures","Linear Algebra"],
  ["Data Analytics","Big Data","Statistics","Machine Learning","Python Programming"],
  ["Digital Electronics","Signals and Systems","Communication Systems","Microprocessors","VLSI Design"],
  ["Circuit Theory","Electrical Machines","Power Systems","Control Systems","Power Electronics"],
  ["Data Structures","Operating Systems","DBMS","Computer Networks","Algorithms"],
  ["Web Technology","DBMS","Software Engineering","Computer Networks","Cloud Computing"],
  ["Network Security","Cryptography","Ethical Hacking","Digital Forensics","Operating Systems"]
];
var YEARS=["1st year","2nd year","3rd year","4th year"];
var SLOTS=["Mon 6 pm","Tue 6 pm","Wed 6 pm","Thu 6 pm","Fri 6 pm","Sat 10 am","Sun 10 am"];
var STYLES=["Discussion","Practice problems","Visual notes"];

// Sample students. d = department index, y = year, sub = subject indexes they study,
// s = free slot indexes, t = study style index, r = rating
var PEOPLE=[
{n:"Aditi S.",y:2,d:0,sub:[0,1,2],s:[0,2,5],t:1,r:4.8},
{n:"Karthik R.",y:3,d:0,sub:[2,3,4],s:[1,3,6],t:0,r:4.5},
{n:"Pooja M.",y:2,d:0,sub:[0,3,4],s:[0,1,4],t:2,r:4.6},
{n:"Meera N.",y:2,d:1,sub:[0,1,2],s:[0,1,4],t:2,r:4.9},
{n:"Rahul V.",y:3,d:1,sub:[2,3,4],s:[2,4,5],t:1,r:4.4},
{n:"Naveen K.",y:1,d:1,sub:[0,3,4],s:[0,3,6],t:0,r:4.3},
{n:"Ananya K.",y:2,d:2,sub:[0,1,2],s:[0,3,6],t:0,r:4.7},
{n:"Vikram D.",y:3,d:2,sub:[2,3,4],s:[1,2,5],t:1,r:4.6},
{n:"Deepak R.",y:4,d:2,sub:[0,3,4],s:[0,4,5],t:2,r:4.5},
{n:"Divya P.",y:2,d:3,sub:[0,1,2],s:[0,4,6],t:2,r:4.8},
{n:"Sanjay M.",y:3,d:3,sub:[2,3,4],s:[2,3,5],t:0,r:4.3},
{n:"Keerthana S.",y:2,d:3,sub:[0,3,4],s:[1,3,5],t:1,r:4.7},
{n:"Nisha B.",y:2,d:4,sub:[0,1,2],s:[0,1,2],t:1,r:4.9},
{n:"Arjun T.",y:3,d:4,sub:[2,3,4],s:[1,4,6],t:2,r:4.5},
{n:"Gokul P.",y:4,d:4,sub:[0,3,4],s:[0,3,5],t:0,r:4.4},
{n:"Lakshmi G.",y:2,d:5,sub:[0,1,2],s:[0,3,5],t:0,r:4.6},
{n:"Imran A.",y:3,d:5,sub:[2,3,4],s:[3,4,6],t:1,r:4.2},
{n:"Swetha J.",y:1,d:5,sub:[0,3,4],s:[1,2,6],t:2,r:4.8},
{n:"Harini C.",y:2,d:6,sub:[0,1,2],s:[0,2,4],t:2,r:4.7},
{n:"Surya L.",y:3,d:6,sub:[2,3,4],s:[1,3,5],t:0,r:4.4},
{n:"Bala V.",y:2,d:6,sub:[0,3,4],s:[0,5,6],t:1,r:4.5}
];

var pickedSlots={},style=0,sent={};
function el(id){return document.getElementById(id)}

function fill(select,items,selected){
  select.innerHTML="";
  items.forEach(function(x,i){
    var o=document.createElement("option");o.value=i;o.textContent=x;
    if(i===selected)o.selected=true;select.appendChild(o);
  });
}
function fillSubjects(){fill(el("subject"),SUBJECTS[+el("dept").value],0)}

function chip(parent,text,fn){
  var b=document.createElement("button");b.type="button";b.className="chip";b.textContent=text;b.setAttribute("aria-pressed","false");
  b.addEventListener("click",function(){fn(b)});parent.appendChild(b);return b;
}

function build(){
  fill(el("dept"),DEPTS,0);
  fill(el("year"),YEARS,1);
  fillSubjects();
  el("dept").addEventListener("change",fillSubjects);
  SLOTS.forEach(function(x,i){chip(el("slots"),x,function(b){pickedSlots[i]=!pickedSlots[i];b.setAttribute("aria-pressed",!!pickedSlots[i])})});
  var sb=[];
  STYLES.forEach(function(x,i){var b=chip(el("styles"),x,function(){style=i;sb.forEach(function(k,j){k.setAttribute("aria-pressed",j===i)})});sb.push(b);if(i===0)b.setAttribute("aria-pressed","true")});
  el("go").addEventListener("click",render);
}

function render(){
  var dept=+el("dept").value, year=+el("year").value+1, subj=+el("subject").value;
  var mine=Object.keys(pickedSlots).filter(function(k){return pickedSlots[k]}).map(Number);
  // Name and at least one free slot are required before showing matches
  var name=el("sname").value.trim(),problems=[];
  if(!name)problems.push("your name");
  if(!mine.length)problems.push("at least one free slot");
  el("sname").classList.toggle("invalid",!name);
  el("slots").classList.toggle("need",!mine.length);
  if(problems.length){
    el("msg").textContent="";
    var rb=el("results");rb.innerHTML="";
    rb.appendChild(mk("div","empty","Please enter "+problems.join(" and ")+" to see your matches."));
    if(!name)el("sname").focus();
    return;
  }
  // Match: same department and same subject, then rank by free time, study style and year
  var list=PEOPLE.filter(function(p){return p.d===dept && p.sub.indexOf(subj)>-1}).map(function(p){
    var ov=p.s.filter(function(x){return mine.indexOf(x)>-1});
    var slotPart=mine.length?ov.length/mine.length:0;
    var score=40+Math.round(30*slotPart)+(p.t===style?15:0)+(p.y===year?15:0);
    return {p:p,score:Math.min(score,99),ov:ov};
  }).sort(function(a,b){return b.score-a.score});
  var box=el("results");box.innerHTML="";
  if(!list.length){box.innerHTML='<div class="empty">No partners for this subject yet. Try another subject.</div>';return}
  list.forEach(function(m,idx){
    var p=m.p,d=document.createElement("div");d.className="match pop-in";d.style.animationDelay=(idx*70)+"ms";
    var common=m.ov.length?m.ov.map(function(i){return SLOTS[i]}).join(", "):"No shared slots yet";
    d.innerHTML='<div class="av"></div><div class="mi"><b></b><small></small><div class="tags"></div><div class="bar"><i></i></div></div><div class="score"></div><button type="button" class="btn ghost">Connect</button>';
    d.querySelector(".av").textContent=p.n.charAt(0);
    d.querySelector("b").textContent=p.n;
    d.querySelector("small").textContent="Year "+p.y+" · "+DEPTS[p.d]+" · ★ "+p.r.toFixed(1);
    var tags=[SUBJECTS[dept][subj],STYLES[p.t],common];
    if(p.y===year)tags.unshift("Same year");
    if(idx===0)tags.unshift("Best match");
    var tg=d.querySelector(".tags");
    tags.forEach(function(t){var s=document.createElement("span");s.className="tag"+(t==="Best match"?" best":"");s.textContent=t;tg.appendChild(s)});
    d.querySelector(".bar i").style.width=m.score+"%";
    var sc=d.querySelector(".score");sc.textContent=m.score+"%";var sm=document.createElement("small");sm.textContent="match";sc.appendChild(sm);
    var btn=d.querySelector("button");
    if(sent[p.n]){btn.textContent="Request sent";btn.disabled=true}
    btn.addEventListener("click",function(){burst(btn);sent[p.n]=true;btn.textContent="Request sent";btn.disabled=true});
    box.appendChild(d);
  });
}
// ---- College management (prototype) ----
// Submitted requests are kept in this browser (localStorage). A real system would send them to a server/database.
var KEY="studymate_requests", store=[];
function loadStore(){try{store=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){store=[]}}
function saveStore(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}}
function mk(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}

function submitDept(){
  var name=el("sname").value.trim(), msg=el("msg");
  var slots=Object.keys(pickedSlots).filter(function(k){return pickedSlots[k]}).map(function(k){return SLOTS[k]});
  if(!name){msg.textContent="Please enter your name first.";return}
  if(!slots.length){msg.textContent="Pick at least one free slot.";return}
  var d=+el("dept").value;
  store.unshift({id:Date.now(),name:name,reg:el("sreg").value.trim(),dept:DEPTS[d],year:YEARS[+el("year").value],
    subject:SUBJECTS[d][+el("subject").value],slots:slots,style:STYLES[style],status:"Pending",
    time:new Date().toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})});
  saveStore();renderMgmt();
  msg.textContent="Submitted to the "+DEPTS[d]+" department.";
  burst(el("submitDept"));
}

function setStatus(id,status){
  store.forEach(function(r){if(r.id===id)r.status=status});
  saveStore();renderMgmt();
}

function renderMgmt(){
  if(!el("reqs"))return; // management view is not on this page
  var f=el("mfilter").value;
  var list=store.filter(function(r){return f==="All"||r.dept===f});
  function cnt(s){return list.filter(function(r){return r.status===s}).length}
  var st=el("stats");st.innerHTML="";
  [["Total",list.length],["Pending",cnt("Pending")],["Approved",cnt("Approved")],["Rejected",cnt("Rejected")]].forEach(function(x){
    var c=mk("div","card stat");c.appendChild(mk("b","",x[1]));c.appendChild(mk("small","",x[0]));st.appendChild(c);
  });
  var box=el("reqs");box.innerHTML="";
  if(!list.length){box.appendChild(mk("div","empty","No requests yet. Submit one from the form above."));return}
  list.forEach(function(r){
    var row=mk("div","req"),info=mk("div","mi");
    info.appendChild(mk("b","",r.name+(r.reg?" ("+r.reg+")":"")));
    info.appendChild(mk("small","",r.dept+" · "+r.year+" · "+r.subject));
    info.appendChild(mk("small","","Free: "+r.slots.join(", ")+" · "+r.style));
    info.appendChild(mk("small","",r.time));
    row.appendChild(info);
    row.appendChild(mk("span","badge "+r.status.toLowerCase(),r.status));
    if(r.status==="Pending"){
      var a=mk("button","btn ghost","Approve"),x=mk("button","btn ghost","Reject");
      a.type=x.type="button";
      a.onclick=function(){setStatus(r.id,"Approved")};
      x.onclick=function(){setStatus(r.id,"Rejected")};
      row.appendChild(a);row.appendChild(x);
    }
    box.appendChild(row);
  });
}

function initMgmt(){
  loadStore();
  el("submitDept").addEventListener("click",submitDept);
  if(!el("mfilter"))return;
  var s=el("mfilter");
  ["All"].concat(DEPTS).forEach(function(d){var o=document.createElement("option");o.value=d;o.textContent=d==="All"?"All departments":d;s.appendChild(o)});
  s.addEventListener("change",renderMgmt);
  el("clear").addEventListener("click",function(){store=[];saveStore();renderMgmt()});
  renderMgmt();
}

build();
initMgmt();

// Fade-in animation when cards scroll into view
(function(){
  if(!("IntersectionObserver" in window)||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))return;
  var els=document.querySelectorAll("section .card,.hero-grid>div,.hero-grid>img,.gallery figure");
  els.forEach(function(e){e.classList.add("reveal")});
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{threshold:.12});
  els.forEach(function(e){io.observe(e)});
})();

// ---- Touch effects ----
var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

// Ripple when a button or chip is pressed
document.addEventListener("pointerdown",function(e){
  var t=e.target.closest&&e.target.closest(".btn,.chip");
  if(!t||t.disabled||calm)return;
  var r=t.getBoundingClientRect(),size=Math.max(r.width,r.height);
  var s=document.createElement("span");s.className="ripple";
  s.style.width=s.style.height=size+"px";
  s.style.left=(e.clientX-r.left-size/2)+"px";s.style.top=(e.clientY-r.top-size/2)+"px";
  t.appendChild(s);setTimeout(function(){s.remove()},650);
});

// Confetti in the logo colours
function burst(target){
  if(calm)return;
  var r=target.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  var colours=["#F58634","#0B9BD8","#A6C23B","#A2399A"];
  for(var i=0;i<24;i++){
    var c=document.createElement("span");c.className="conf";
    c.style.left=cx+"px";c.style.top=cy+"px";
    c.style.background=colours[i%4];
    c.style.setProperty("--dx",(Math.random()*240-120)+"px");
    c.style.setProperty("--dy",(Math.random()*-170-20)+"px");
    document.body.appendChild(c);
    setTimeout((function(n){return function(){n.remove()}})(c),1000);
  }
}

// Scroll progress bar at the top
var bar=document.createElement("div");bar.className="progress";document.body.appendChild(bar);
window.addEventListener("scroll",function(){
  var m=document.documentElement.scrollHeight-window.innerHeight;
  bar.style.width=(m>0?window.scrollY/m*100:0)+"%";
},{passive:true});

// Photo tilts slightly when you move over it or touch it
var hi=document.querySelector(".himg");
if(hi&&!calm){
  hi.addEventListener("pointermove",function(e){
    var r=hi.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    hi.style.setProperty("--ry",(x*10)+"deg");hi.style.setProperty("--rx",(-y*8)+"deg");
  });
  ["pointerleave","pointerup"].forEach(function(n){hi.addEventListener(n,function(){hi.style.setProperty("--rx","0deg");hi.style.setProperty("--ry","0deg")})});
}

// Remove the red warning once the student fixes it
el("sname").addEventListener("input",function(){this.classList.remove("invalid")});
el("slots").addEventListener("click",function(){this.classList.remove("need")});
