import { LocalNotifications } from '@capacitor/local-notifications';

const $ = (id) => document.getElementById(id);
const today = () => new Date().toLocaleDateString('en-CA');
const defaultState = { goals:{calories:2000,water:2000,steps:10000}, days:{}, weights:{} };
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
  {name:'Tea with milk and sugar (1 cup)',cal:70,p:2,c:10,f:2},
  {name:'Coffee with milk and sugar (1 cup)',cal:85,p:3,c:12,f:3},
  {name:'Poha (1 cup)',cal:180,p:4,c:32,f:4},
  {name:'Upma (1 cup)',cal:220,p:5,c:35,f:7},
  {name:'Pongal (1 cup)',cal:250,p:7,c:36,f:8},
  {name:'Poori (1 piece)',cal:130,p:3,c:18,f:8},
  {name:'Aloo paratha (1 medium)',cal:260,p:6,c:38,f:9},
  {name:'Roti (1 medium)',cal:100,p:3,c:18,f:2},
  {name:'Curd rice (1 cup)',cal:230,p:6,c:38,f:6},
  {name:'Lemon rice (1 cup)',cal:260,p:5,c:42,f:8},
  {name:'Vegetable pulao (1 cup)',cal:240,p:5,c:38,f:7},
  {name:'Chicken biryani (1 cup)',cal:350,p:18,c:42,f:12},
  {name:'Veg biryani (1 cup)',cal:280,p:6,c:45,f:8},
  {name:'Rasam (1 cup)',cal:55,p:2,c:8,f:1},
  {name:'Boiled potato (100 g)',cal:87,p:1.9,c:20,f:0.1},
  {name:'Orange (1 medium)',cal:62,p:1.2,c:15.4,f:0.2},
  {name:'Papaya (1 cup)',cal:55,p:0.9,c:14,f:0.2},
  {name:'Watermelon (1 cup)',cal:46,p:0.9,c:11.5,f:0.2},
  {name:'Almonds (10 pieces)',cal:70,p:2.6,c:2.6,f:6.1},
  {name:'Roasted chana (30 g)',cal:120,p:6,c:18,f:2},
  {name:'Sprouts salad (1 cup)',cal:100,p:7,c:16,f:1},
  {name:'Boiled chickpeas (1 cup)',cal:269,p:14.5,c:45,f:4.2},
  {name:'Rajma curry (1 cup)',cal:220,p:13,c:35,f:5},
  {name:'Palak paneer (1 cup)',cal:280,p:14,c:12,f:20},
  {name:'Biscuits, glucose (2 pieces)',cal:70,p:1,c:12,f:2},
  {name:'Samosa (1 medium)',cal:260,p:5,c:30,f:14},
  {name:'Idli sambar (2 idli + 1 cup)',cal:236,p:10,c:42,f:4},
  {name:'Masala dosa (1 medium)',cal:250,p:5,c:35,f:10},
  {name:'Egg bhurji (2 eggs)',cal:220,p:14,c:4,f:16}
];

function loadState(){
  try { return {...structuredClone(defaultState),...JSON.parse(localStorage.getItem('dailyfuel')||'{}')}; }
  catch { return structuredClone(defaultState); }
}
function save(){ localStorage.setItem('dailyfuel',JSON.stringify(state)); }
function dayData(){
  const date=$('dayPicker').value;
  if(!state.days[date]) state.days[date]={foods:[],exercises:[],water:0,steps:0};
  if(typeof state.days[date].steps !== 'number') state.days[date].steps=0;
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
  renderSteps();
  renderFood();
  $('weightLatest').textContent=state.weights[$('dayPicker').value]?`Recorded: ${state.weights[$('dayPicker').value]} kg`:'No weight recorded for this date.';
}
function renderSteps(){
  const d=dayData(), goal=Number(state.goals.steps)||10000, steps=Number(d.steps)||0;
  $('stepsTotal').textContent=fmt(steps);$('stepsGoalLabel').textContent=`Goal: ${fmt(goal)}`;
  $('stepsProgress').style.width=Math.min(100,steps/goal*100)+'%';
  $('stepsRemaining').textContent=steps>=goal?'Daily step goal reached!':`${fmt(goal-steps)} steps to go`;$('stepsPercent').textContent=Math.min(100,Math.round(steps/goal*100))+'%';
  $('stepWeek').innerHTML='';
  for(let i=6;i>=0;i--){const day=new Date();day.setDate(day.getDate()-i);const key=day.toLocaleDateString('en-CA');const count=Number(state.days[key]?.steps)||0;const wrap=document.createElement('div');wrap.className='week-day';const track=document.createElement('div');track.className='week-bar-track';const bar=document.createElement('div');bar.className='week-bar';bar.style.height=Math.min(100,count/goal*100)+'%';track.appendChild(bar);const label=document.createElement('b');label.textContent=day.toLocaleDateString('en',{weekday:'short'});wrap.append(track,label);$('stepWeek').appendChild(wrap);}
}
// Accelerometer-based step estimation. This works even when the phone lacks a
// dedicated step-counter sensor, but must remain open and is an estimate.
let motionActive=false;
let lastStepAt=0;
let motionBaseline=0;
let motionSamples=[];
let motionTimer=null;
function updateStepUI(){ renderSteps(); }
function onMotion(event){
  const a=event.accelerationIncludingGravity || event.acceleration;
  if(!a || a.x==null || a.y==null || a.z==null) return;
  const magnitude=Math.sqrt(a.x*a.x+a.y*a.y+a.z*a.z);
  motionSamples.push(magnitude);
  if(motionSamples.length>8) motionSamples.shift();
  const avg=motionSamples.reduce((x,y)=>x+y,0)/motionSamples.length;
  motionBaseline=motionBaseline ? motionBaseline*0.88+avg*0.12 : avg;
  const peak=magnitude-motionBaseline;
  const now=Date.now();
  if(peak>1.25 && now-lastStepAt>300){
    lastStepAt=now;
    const d=dayData();d.steps=(Number(d.steps)||0)+1;save();updateStepUI();
    if(d.steps >= (Number(state.goals.steps)||10000)) notifyStepGoalReached(d);
  }
}
async function startMotionTracking(){
  const status=$('stepStatus'),button=$('enableStepsBtn');
  if(!('DeviceMotionEvent' in window)){
    status.textContent='Motion sensor is not available in this phone browser. Use Add steps to enter your count manually.';
    return;
  }
  try{
    if(typeof DeviceMotionEvent.requestPermission==='function'){
      const permission=await DeviceMotionEvent.requestPermission();
      if(permission!=='granted'){status.textContent='Motion permission was not granted. You can still add steps manually.';return;}
    }
    window.addEventListener('devicemotion',onMotion);
    motionActive=true;button.disabled=true;button.textContent='Step tracking active';
    status.textContent='Motion tracking is active. Keep DailyFuel open and carry your phone while walking.';
    motionTimer=setInterval(()=>{if(motionActive)save();},10000);
  }catch(error){
    console.error('Motion tracking error:',error);
    status.textContent='Could not start motion tracking. Use Add steps or try again.';
  }
}
function stopMotionTracking(){
  if(motionActive) window.removeEventListener('devicemotion',onMotion);
  motionActive=false;
  if(motionTimer){clearInterval(motionTimer);motionTimer=null;}
  $('enableStepsBtn').disabled=false;$('enableStepsBtn').textContent='Start step tracking';
  $('stepStatus').textContent='Tracking stopped. Your steps are saved on this device.';
}
function addManualSteps(){
  const amount=Number(prompt('How many steps would you like to add? (Example: 1500)'));
  if(!Number.isInteger(amount)||amount<1||amount>100000)return;
  const d=dayData();d.steps=(Number(d.steps)||0)+amount;save();render();
  if(d.steps >= (Number(state.goals.steps)||10000)) notifyStepGoalReached(d);
}

let notificationsEnabled=false;
async function enableGoalNotifications(){
  const status=$('notificationStatus');
  const button=$('enableNotificationsBtn');
  try{
    const current=await LocalNotifications.checkPermissions();
    let permission=current.display;
    if(permission!=='granted'){
      const requested=await LocalNotifications.requestPermissions();
      permission=requested.display;
    }
    if(permission!=='granted'){
      status.textContent='Notifications are blocked. Allow them in Android Settings → Apps → DailyFuel → Notifications.';
      return;
    }
    try{
      await LocalNotifications.createChannel({id:'dailyfuel-goals',name:'DailyFuel goals',description:'Daily movement goal alerts',importance:4});
    }catch(channelError){console.log('Notification channel setup:',channelError);}
    notificationsEnabled=true;
    status.textContent='Goal notifications are enabled. DailyFuel will notify you when you reach your step goal.';
    button.textContent='Notifications enabled';
    button.disabled=true;
  }catch(error){
    console.error('Notification permission error:',error);
    status.textContent='Could not enable notifications. Please try again on your Android phone.';
  }
}
async function notifyStepGoalReached(d){
  if(d.stepGoalNotified || !notificationsEnabled)return;
  try{
    const permission=await LocalNotifications.checkPermissions();
    if(permission.display!=='granted')return;
    await LocalNotifications.schedule({notifications:[{
      id:1001,
      title:'DailyFuel: Step goal reached! 🎉',
      body:`Great work! You reached your ${fmt(state.goals.steps||10000)} estimated-step goal today.`,
      channelId:'dailyfuel-goals',
      schedule:{at:new Date(Date.now()+1000)}
    }]});
    d.stepGoalNotified=true;save();
  }catch(error){console.warn('Could not send step goal notification:',error);}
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
let onlineFoods=[];
async function searchOnlineFoods(){
  const q=$('onlineFoodQuery').value.trim(),box=$('onlineFoodResults');
  if(!q){box.textContent='Enter a food name first.';return;}
  box.textContent='Searching food database…';
  try{
    const url='https://world.openfoodfacts.org/cgi/search.pl?search_terms='+encodeURIComponent(q)+'&search_simple=1&action=process&json=1&page_size=12&fields=product_name,brands,nutriments,serving_size';
    const response=await fetch(url,{headers:{'Accept':'application/json'}});
    if(!response.ok)throw new Error('Food database unavailable');
    const data=await response.json();
    onlineFoods=(data.products||[]).map(product=>{
      const n=product.nutriments||{};
      const kcal=Number(n['energy-kcal_100g'] ?? n['energy-kcal_value'] ?? 0);
      const protein=Number(n.proteins_100g||0),carbs=Number(n.carbohydrates_100g||0),fat=Number(n.fat_100g||0);
      return {name:[product.product_name,product.brands].filter(Boolean).join(' — '),cal:kcal,p:protein,c:carbs,f:fat,serving:product.serving_size||'100 g'};
    }).filter(x=>x.name&&x.cal>0).slice(0,12);
    box.innerHTML='';
    if(!onlineFoods.length){box.textContent='No matching nutrition results. Try another spelling or use the food list.';return;}
    onlineFoods.forEach((food,index)=>{
      const button=document.createElement('button');button.type='button';button.className='secondary full online-food-result';
      button.textContent=`${food.name} · ${Math.round(food.cal)} kcal / 100 g`;
      button.onclick=()=>{
        $('onlineFoodSelected').value=String(index);
        $('onlineFoodInfo').textContent=`Selected: ${food.name}. Values are per 100 g; enter servings as 1 for 100 g.`;
      };
      box.appendChild(button);
    });
  }catch(error){console.error(error);box.textContent='Internet search failed. Check your connection and try again.';}
}
$('dayPicker').value=today();
$('dayPicker').addEventListener('change',render);
$('foodOpen').onclick=()=>{ $('mealSelect').value=selectedMeal;open('foodDialog'); };
$('exerciseOpen').onclick=()=>open('exerciseDialog');
$('settingsBtn').onclick=()=>open('settingsDialog');
$('enableStepsBtn').onclick=startMotionTracking;
$('stopStepsBtn').onclick=stopMotionTracking;
$('manualStepsBtn').onclick=addManualSteps;
$('enableNotificationsBtn').onclick=enableGoalNotifications;

$('editGoals').onclick=()=>{ $('calorieGoalInput').value=state.goals.calories;$('waterGoalInput').value=state.goals.water;$('stepGoalInput').value=state.goals.steps||10000;open('goalsDialog'); };
$('foodSelect').onchange=updateFoodFacts;
$('onlineFoodSearchBtn').onclick=searchOnlineFoods;
$('addOnlineFoodBtn').onclick=()=>{
  const food=onlineFoods[Number($('onlineFoodSelected').value)];
  if(!food){alert('Search online and select a food first.');return;}
  const servings=Number($('servingsInput').value);
  if(!Number.isFinite(servings)||servings<=0){alert('Enter a valid serving amount.');return;}
  dayData().foods.push({name:food.name+' (per 100 g)',meal:$('mealSelect').value,servings,cal:food.cal*servings,p:food.p*servings,c:food.c*servings,f:food.f*servings});
  save();close('foodDialog');render();$('onlineFoodInfo').textContent='';$('onlineFoodResults').innerHTML='';$('onlineFoodSelected').value='';
};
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
  e.preventDefault();const calories=Number($('calorieGoalInput').value),water=Number($('waterGoalInput').value),steps=Number($('stepGoalInput').value);
  if(calories<500||water<250||steps<500||steps>50000){alert('Please enter valid goals.');return;}
  state.goals={calories,water,steps};save();close('goalsDialog');render();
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
// Motion step tracking starts only after the user taps Start step tracking.
if('serviceWorker' in navigator && location.protocol!=='file:'){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.log('Offline setup unavailable:',err)));
}
