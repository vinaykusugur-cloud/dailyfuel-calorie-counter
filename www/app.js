const $ = (id) => document.getElementById(id);
const today = () => new Date().toLocaleDateString('en-CA');
const defaultState = { goals:{calories:2000,water:2000}, days:{}, weights:{} };
let state = loadState();
let selectedMeal = 'Breakfast';

const foodDB = [
  {name:'Cooked rice (1 bowl, ~150 g)',cal:195,p:4,c:43,f:0.4},
  {name:'Boiled egg (1 large)',cal:78,p:6.3,c:0.6,f:5.3},
  {name:'Whole egg omelette (1 egg, little oil)',cal:110,p:7,c:1,f:8},
  {name:'Plain dosa (1 medium)',cal:130,p:3,c:22,f:3},
  {name:'Idli (1 piece)',cal:58,p:2,c:12,f:0.4},
  {name:'Chapati (1 medium)',cal:110,p:3.5,c:18,f:2.5},
  {name:'Sambar (1 cup)',cal:120,p:6,c:18,f:3},
  {name:'Curd (100 g)',cal:70,p:3.5,c:5,f:3},
  {name:'Banana (1 medium)',cal:105,p:1.3,c:27,f:0.4},
  {name:'Apple (1 medium)',cal:95,p:0.5,c:25,f:0.3},
  {name:'Milk, toned (200 ml)',cal:120,p:6.5,c:9.5,f:6},
  {name:'Peanuts (30 g)',cal:170,p:7,c:5,f:14},
  {name:'Paneer (100 g)',cal:265,p:18,c:3,f:20},
  {name:'Cooked dal (1 cup)',cal:180,p:12,c:30,f:2},
  {name:'Vegetable curry (1 cup)',cal:140,p:3,c:15,f:8},
  {name:'Tea with milk and sugar (1 cup)',cal:70,p:2,c:10,f:2}
];

function loadState(){
  try { return {...structuredClone(defaultState),...JSON.parse(localStorage.getItem('dailyfuel')||'{}')}; }
  catch { return structuredClone(defaultState); }
}
function save(){ localStorage.setItem('dailyfuel',JSON.stringify(state)); }
function dayData(){
  const date=$('dayPicker').value;
  if(!state.days[date]) state.days[date]={foods:[],exercises:[],water:0};
  return state.days[date];
}
function fmt(n){return Math.round(n).toLocaleString('en-IN');}
function totals(){
  const d=dayData();
  return d.foods.reduce((a,x)=>({cal:a.cal+x.cal,p:a.p+x.p,c:a.c+x.c,f:a.f+x.f}),{cal:0,p:0,c:0,f:0});
}
function render(){
  const d=dayData(),t=totals(),g=state.goals;
  $('caloriesTotal').innerHTML=`${fmt(t.cal)} <small>kcal</small>`;
  $('goalText').textContent=`Goal: ${fmt(g.calories)} kcal`;
  $('remainingText').textContent=t.cal<=g.calories?`${fmt(g.calories-t.cal)} left`:`${fmt(t.cal-g.calories)} over goal`;
  $('calorieProgress').style.width=Math.min(100,t.cal/g.calories*100)+'%';
  $('proteinTotal').textContent=fmt(t.p)+' g';$('carbsTotal').textContent=fmt(t.c)+' g';$('fatTotal').textContent=fmt(t.f)+' g';
  $('proteinBar').style.width=Math.min(100,t.p/100*100)+'%';
  $('carbsBar').style.width=Math.min(100,t.c/250*100)+'%';
  $('fatBar').style.width=Math.min(100,t.f/70*100)+'%';
  $('waterTotal').textContent=fmt(d.water);$('waterGoalText').textContent=fmt(g.water);
  $('waterProgress').style.width=Math.min(100,d.water/g.water*100)+'%';
  const burned=d.exercises.reduce((s,x)=>s+x.cal,0);$('exerciseTotal').textContent=fmt(burned);
  $('exerciseNote').textContent=`${fmt(burned)} kcal exercise logged separately; not subtracted from food total.`;
  $('goalCaloriesDisplay').textContent=fmt(g.calories)+' kcal';$('goalWaterDisplay').textContent=fmt(g.water)+' ml';
  renderFood();
  $('weightLatest').textContent=state.weights[$('dayPicker').value]?`Recorded: ${state.weights[$('dayPicker').value]} kg`:'No weight recorded for this date.';
}
function renderFood(){
  const d=dayData(),box=$('foodList');
  box.innerHTML='';
  const entries=d.foods.map((x,i)=>({...x,index:i})).filter(x=>x.meal===selectedMeal);
  if(!entries.length){box.innerHTML='<p class="empty">No food in this meal yet. Add something you ate.</p>';return;}
  entries.forEach(x=>{
    const row=document.createElement('div');row.className='food-entry';
    const left=document.createElement('div');const name=document.createElement('div');name.className='entry-name';name.textContent=x.name;
    const sub=document.createElement('div');sub.className='entry-sub';sub.textContent=`${x.servings} serving(s) · P ${fmt(x.p)}g · C ${fmt(x.c)}g · F ${fmt(x.f)}g`;
    left.append(name,sub);
    const right=document.createElement('div');right.className='entry-right';right.textContent=`${fmt(x.cal)} kcal`;
    const del=document.createElement('button');del.className='remove-entry';del.textContent='Remove';del.onclick=()=>{d.foods.splice(x.index,1);save();render();};
    right.appendChild(del);row.append(left,right);box.appendChild(row);
  });
}
function open(id){$(id).showModal();}
function close(id){$(id).close();}
function initFoodPicker(){
  $('foodSelect').innerHTML='';
  foodDB.forEach((f,i)=>{const o=document.createElement('option');o.value=i;o.textContent=f.name;$('foodSelect').appendChild(o);});
  updateFoodFacts();
}
function updateFoodFacts(){
  const f=foodDB[Number($('foodSelect').value)]||foodDB[0];
  $('foodFacts').textContent=`Per serving: ${f.cal} kcal · Protein ${f.p} g · Carbs ${f.c} g · Fat ${f.f} g`;
}
$('dayPicker').value=today();
$('dayPicker').addEventListener('change',render);
$('foodOpen').onclick=()=>{ $('mealSelect').value=selectedMeal;open('foodDialog'); };
$('exerciseOpen').onclick=()=>open('exerciseDialog');
$('settingsBtn').onclick=()=>open('settingsDialog');
$('editGoals').onclick=()=>{ $('calorieGoalInput').value=state.goals.calories;$('waterGoalInput').value=state.goals.water;open('goalsDialog'); };
$('foodSelect').onchange=updateFoodFacts;
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>close(b.dataset.close));
document.querySelectorAll('.meal-tab').forEach(b=>b.onclick=()=>{selectedMeal=b.dataset.meal;document.querySelectorAll('.meal-tab').forEach(x=>x.classList.toggle('active',x===b));renderFood();});
document.querySelectorAll('[data-water]').forEach(b=>b.onclick=()=>{dayData().water+=Number(b.dataset.water);save();render();});
$('waterReset').onclick=()=>{dayData().water=0;save();render();};
$('foodForm').onsubmit=(e)=>{
  e.preventDefault();const f=foodDB[Number($('foodSelect').value)],n=Number($('servingsInput').value);
  if(!f||!Number.isFinite(n)||n<=0){alert('Enter a valid serving amount.');return;}
  dayData().foods.push({name:f.name,meal:$('mealSelect').value,servings:n,cal:f.cal*n,p:f.p*n,c:f.c*n,f:f.f*n});
  save();close('foodDialog');render();
};
$('exerciseForm').onsubmit=(e)=>{
  e.preventDefault();const name=$('exerciseName').value.trim(),cal=Number($('exerciseCalories').value);
  if(!name||!Number.isFinite(cal)||cal<=0){alert('Enter a valid activity and calorie estimate.');return;}
  dayData().exercises.push({name,cal});save();close('exerciseDialog');$('exerciseForm').reset();render();
};
$('goalsForm').onsubmit=(e)=>{
  e.preventDefault();const calories=Number($('calorieGoalInput').value),water=Number($('waterGoalInput').value);
  if(calories<500||water<250){alert('Please enter valid goals.');return;}
  state.goals={calories,water};save();close('goalsDialog');render();
};
$('weightForm').onsubmit=(e)=>{
  e.preventDefault();const w=Number($('weightInput').value);
  if(w<20||w>350){alert('Enter a weight between 20 and 350 kg.');return;}
  state.weights[$('dayPicker').value]=w;save();$('weightInput').value='';render();
};
$('exportBtn').onclick=()=>{
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='dailyfuel-backup.json';a.click();URL.revokeObjectURL(url);
};
$('deleteAllBtn').onclick=()=>{
  if(confirm('This permanently deletes all DailyFuel entries saved in this browser. Continue?')){
    localStorage.removeItem('dailyfuel');state=structuredClone(defaultState);save();close('settingsDialog');render();
  }
};
initFoodPicker();render();
if('serviceWorker' in navigator && location.protocol!=='file:'){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.log('Offline setup unavailable:',err)));
}
