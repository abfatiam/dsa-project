// ===== AUTH: REGISTER + LOGIN =====
function switchTab(mode){
  document.getElementById('tabLogin').classList.toggle('active',mode=='login');
  document.getElementById('tabRegister').classList.toggle('active',mode=='register');
  document.getElementById('loginForm').classList.toggle('hidden',mode!='login');
  document.getElementById('registerForm').classList.toggle('hidden',mode!='register');
  document.getElementById('authTitle').innerText=mode=='login'?'Welcome back.':'Create your account.';
  document.getElementById('authSub').innerText=mode=='login'?'Sign in to pick up where you left off.':'Join TaskMate in 30 seconds. Free forever.';
  document.getElementById('loginError').innerText="";
  document.getElementById('regError').innerText="";
  document.getElementById('regSuccess').innerText="";
}
function checkStrength(v){
  let w=v.length==0?0:v.length<4?25:v.length<6?55:v.length<8?80:100;
  document.getElementById('strengthBar').style.width=w+"%";
  document.getElementById('strengthText').innerText=w==0?"Use 4+ characters.":w<55?"Weak — thora lamba karo.":w<80?"Good password.":"Strong password! 🔒";
}
function getUsers(){ return JSON.parse(localStorage.getItem('users')||'[]'); }
function doRegister(){
  let name=document.getElementById('regName').value.trim();
  let email=document.getElementById('regEmail').value.trim().toLowerCase();
  let p1=document.getElementById('regPass').value;
  let p2=document.getElementById('regPass2').value;
  let err=document.getElementById('regError');
  if(!name||!email||!p1){err.innerText="Please fill all fields.";return;}
  if(!email.includes('@')){err.innerText="Please enter a valid email.";return;}
  if(p1.length<4){err.innerText="Password must be at least 4 characters.";return;}
  if(p1!==p2){err.innerText="Passwords do not match.";return;}
  let users=getUsers();
  if(users.find(u=>u.email==email)){err.innerText="This email is already registered. Please Login.";return;}
  users.push({name,email,pass:p1});
  localStorage.setItem('users',JSON.stringify(users));
  document.getElementById('regSuccess').innerText="✅ Account created! Now Login karo.";
  setTimeout(()=>switchTab('login'),800);
  document.getElementById('loginEmail').value=email;
}
function doLogin(){
  let email=document.getElementById('loginEmail').value.trim().toLowerCase();
  let pass=document.getElementById('loginPass').value;
  let err=document.getElementById('loginError');
  if(!email||!pass){err.innerText="Please enter email and password.";return;}
  let user=getUsers().find(u=>u.email==email);
  if(!user){err.innerText="No account found. Pehle Register karo.";return;}
  if(user.pass!==pass){err.innerText="Wrong password. Dobara try karo.";return;}
  localStorage.setItem('user',user.name);
  localStorage.setItem('userEmail',user.email);
  showApp();
}
function logout(){localStorage.removeItem('user');localStorage.removeItem('userEmail');location.reload();}
function showApp(){
  let u=localStorage.getItem('user');if(!u)return;
  document.getElementById('authPage').classList.add('hidden');
  document.getElementById('navbar').classList.remove('hidden');
  document.getElementById('appPage').classList.remove('hidden');
  document.getElementById('navUserName').innerText=u;
  document.getElementById('navAvatar').innerText=u.charAt(0).toUpperCase();
  document.body.style.overflow="auto";document.documentElement.style.overflow="auto";
  show();
}
function toggleDark(){document.body.classList.toggle('dark');}

// ===== TASKS + DSA =====
let tasks=JSON.parse(localStorage.getItem('tasks')||'[]');
let deletedStack=[];
let nextId=tasks.length?Math.max(...tasks.map(t=>t.id))+1:1;
if(tasks.length==0){
  tasks=[
    {id:1,name:"Complete DSA assignment",cat:"Study",priority:1,done:false},
    {id:2,name:"Prepare presentation slides",cat:"Work",priority:2,done:false},
    {id:3,name:"Go for a 20 min walk",cat:"Personal",priority:3,done:false}
  ];
  nextId=4;save();
}
function save(){localStorage.setItem('tasks',JSON.stringify(tasks));}
function show(arr){
  let list=arr||tasks;
  let done=tasks.filter(t=>t.done).length;
  document.getElementById('countBig').innerHTML=done+`<span>/${tasks.length}</span>`;
  document.getElementById('heroCount').innerText=done+"/"+tasks.length;
  document.getElementById('heroLabel').innerText=tasks.length?Math.round(done/tasks.length*100)+"% done — keep going":"tasks completed";
  document.getElementById('bar').style.width=tasks.length?(done/tasks.length*100)+"%":"0%";
  document.getElementById('progressText').innerText=tasks.length?Math.round(done/tasks.length*100)+"% completed":"No tasks yet";
  document.getElementById('leftCount').innerText=(tasks.length-done)+" tasks";
  document.getElementById('cAll').innerText=tasks.length;
  document.getElementById('cStudy').innerText=tasks.filter(t=>t.cat.toLowerCase()=='study').length;
  document.getElementById('cPersonal').innerText=tasks.filter(t=>t.cat.toLowerCase()=='personal').length;
  document.getElementById('cWork').innerText=tasks.filter(t=>t.cat.toLowerCase()=='work').length;
  if(list.length==0){
    document.getElementById('list').innerHTML=`<div class="empty"><b>All clear.</b><p>No tasks here. Add one and tick it off.</p></div>`;
    return;
  }
  document.getElementById('list').innerHTML=list.map(t=>{
    let b=t.priority==1?'<span class="tag tag-high">High</span>':t.priority==2?'<span class="tag tag-med">Medium</span>':'<span class="tag tag-low">Low</span>';
    return `<div class="task ${t.done?'done':''}"><input type="checkbox" class="chk" ${t.done?'checked':''} onchange="toggleDone(${t.id})"><div style="flex:1"><div class="tt">${t.name}</div><div class="tm">${b}<span class="tag tag-cat">${t.cat}</span></div></div><button class="x" onclick="doneTask(${t.id})">×</button></div>`
  }).join('');
}
function addTask(){
  let n=document.getElementById('task').value.trim();
  let c=document.getElementById('cat').value.trim()||"General";
  let p=document.getElementById('priority').value;
  if(!n){alert("Please write a task first.");return;}
  tasks.unshift({id:nextId++,name:n,cat:c,priority:Number(p),done:false});
  tasks.sort((a,b)=>a.priority-b.priority);
  document.getElementById('task').value="";document.getElementById('cat').value="";
  save();show();
}
function toggleDone(id){let t=tasks.find(x=>x.id==id);if(t){t.done=!t.done;save();show();}}
function doneTask(id){let i=tasks.findIndex(t=>t.id==id);if(i!=-1){deletedStack.push(tasks[i]);tasks.splice(i,1);save();show();}}
function undoTask(){let t=deletedStack.pop();if(t){tasks.unshift(t);save();show();}else alert("Nothing to undo");}
function sortTask(){tasks.sort((a,b)=>a.name.localeCompare(b.name));save();show();}
function searchTask(){
  let s=document.getElementById('search').value.trim().toLowerCase();
  if(!s){show();document.getElementById('status').innerText="";return;}
  let r=tasks.filter(t=>t.name.toLowerCase().includes(s)||t.cat.toLowerCase().includes(s));
  document.getElementById('status').innerText=r.length?r.length+" result(s) found":"No results found";
  show(r);
}
function filterCat(cat,el){
  document.querySelectorAll('.cat').forEach(x=>x.classList.remove('active'));
  if(el)el.classList.add('active');
  if(cat=='all')show();else show(tasks.filter(t=>t.cat.toLowerCase()==cat.toLowerCase()));
}
function showAll(){
  document.getElementById('search').value="";
  document.getElementById('status').innerText="";
  filterCat('all',document.querySelector('.cat'));
  show();
}
function clearAll(){if(confirm("Delete all tasks?")){tasks=[];save();show();}}
if(localStorage.getItem('user')) showApp(); else {document.getElementById('navbar').classList.add('hidden');}