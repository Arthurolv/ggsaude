const defaultTimeZone="America/Sao_Paulo";
const calendars=new Map();

export function validateTimeZone(value) {
  if(typeof value!=="string"||!/^([A-Za-z_][A-Za-z_0-9+./-]{0,79})$/.test(value)){
    throw new Error("Informe um fuso horário válido.");
  }
  try {
    return new Intl.DateTimeFormat("en-CA",{timeZone:value}).resolvedOptions().timeZone;
  } catch {
    throw new Error("Informe um fuso horário válido.");
  }
}

export function dayKey(now,timeZone=defaultTimeZone) {
  if(!calendars.has(timeZone)){
    calendars.set(timeZone,new Intl.DateTimeFormat("en-CA",{
      timeZone:validateTimeZone(timeZone),year:"numeric",month:"2-digit",day:"2-digit"
    }));
  }
  return calendars.get(timeZone).format(now);
}

export function shift(day, amount) {
  const date=new Date(day+"T12:00:00Z");
  date.setUTCDate(date.getUTCDate()+amount);
  return date.toISOString().slice(0,10);
}

export function isoWeekday(day) {
  return (new Date(day+"T12:00:00Z").getUTCDay()+6)%7+1;
}

export const startWeek=day=>shift(day,1-isoWeekday(day));

const daysBetween=(first,last)=>{
  const days=[];
  for(let day=first;day<=last;day=shift(day,1)) days.push(day);
  return days;
};

const flameStages=[
  {id:"spark",name:"Ferro",threshold:0},
  {id:"warm",name:"Aquecida",threshold:3},
  {id:"blazing",name:"Incandescente",threshold:7},
  {id:"legendary",name:"Lendária",threshold:15},
  {id:"immortal",name:"Imortal",threshold:30}
];

export const flameStyles=[
  {id:"steel",name:"Aço da Guarda",threshold:0},
  {id:"copper",name:"Cobre da Forja",threshold:3},
  {id:"violet",name:"Runas Violetas",threshold:7},
  {id:"gold",name:"Ouro da Coroa",threshold:15},
  {id:"immortal",name:"Aço Imortal",threshold:30}
];

export const modalities=[
  {id:"strength",name:"Musculação"},
  {id:"cardio",name:"Cardio"},
  {id:"mobility",name:"Mobilidade"},
  {id:"functional",name:"Funcional"},
  {id:"sport",name:"Esporte"}
];

const activeSchedule=(state,day)=>state.schedule?.findLast(version=>version.from<=day);
const plannedDay=(state,day)=>Boolean(activeSchedule(state,day)?.days.includes(isoWeekday(day)));
const actualWorkout=workout=>Array.isArray(workout.exercises)&&workout.exercises.length>0;
const rpgWorkout=workout=>actualWorkout(workout)&&workout.rpgValid!==false;
const actualDays=records=>new Set(records.filter(actualWorkout).map(record=>record.day));

export function trainingCalendar(state,selectedDay,period="week",today=selectedDay) {
  const monthly=period==="month";
  const first=monthly?selectedDay.slice(0,7)+"-01":startWeek(selectedDay);
  const last=monthly?endOfMonth(first):shift(first,6);
  const counts=new Map();
  for(const workout of state.workouts) {
    if(actualWorkout(workout))counts.set(workout.day,(counts.get(workout.day)??0)+1);
  }
  return {days:daysBetween(first,last).map(day=>{
    const planned=plannedDay(state,day);
    const workouts=counts.get(day)??0;
    const status=workouts?"done":planned
      ? day<today?"missed":day===today?"pending":"planned"
      : activeSchedule(state,day)?"rest":"unscheduled";
    return {day,status,workouts,planned};
  })};
}

const endOfMonth=month=>new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(5,7)),0)).toISOString().slice(0,10);

export function trainingStatus(state,today) {
  const recordable=state.scheduleStartedAt===undefined?state.workouts:state.workouts.filter(workout=>workout.at>=state.scheduleStartedAt);
  const completed=actualDays(recordable.filter(rpgWorkout));
  const days=activeSchedule(state,today)?.days??[];
  const nextVersion=state.schedule?.find(version=>version.from>today);
  const first=state.schedule?.[0]?.from;
  let current=0,best=0,reset=null,runStart=null,runEnd=null;
  const runs=[];
  if(first) {
    for(let day=first;day<=today;day=shift(day,1)) {
      if(!plannedDay(state,day))continue;
      if(completed.has(day)){
        if(current===0)runStart=day;
        runEnd=day;
        current++;
        best=Math.max(best,current);
      } else if(day<today&&current>0){
        runs.push({start:runStart,end:runEnd,count:current});
        current=0;
        reset=day;
      }
    }
  }
  const recent=daysBetween(shift(today,-6),today).map(day=>{
    const planned=plannedDay(state,day);
    const status=planned
      ? completed.has(day)?"done":day===today?"planned":"missed"
      : !first||day<first?"unscheduled":"rest";
    return {day,planned,status};
  });
  return {current,best,stage:flameStages.findLast(style=>style.threshold<=current),
    next:flameStages.find(style=>style.threshold>current)??null,reset,days,recent,runs:runs.reverse(),
    pendingDays:nextVersion?.days??null,pendingFrom:nextVersion?.from??null,
    plannedToday:days.includes(isoWeekday(today))};
}

export const challengeLengths=[7,14,30];
const challengeThemes={7:"Faísca",14:"Ritmo",30:"Equilíbrio"};
const challengeXP={7:140,14:260,30:450};

const inPeriod=(date,from,through)=>date>=from&&date<=through;
const countIn=(days,from,through)=>[...days].filter(day=>inPeriod(day,from,through)).length;
const dayCount=count=>count===1?"1 dia":count+" dias";
const hasNewRecord=(state,at)=>Number.isFinite(state.progressionStartedAt)&&at>=state.progressionStartedAt;
const exerciseKey=name=>name.normalize("NFKC").trim().toLocaleLowerCase("pt-BR");
const workoutMeasures=["load","reps","seconds"];

function workoutProgress(workouts,state) {
  const known=new Map(),seenModes=new Set();
  const records=new Set(),loads=new Set(),newExercises=new Set(),newModes=new Set();
  const completed=workouts.filter(actualWorkout).sort((a,b)=>a.at-b.at);
  for(const workout of completed){
    const {day,modality}=workout;
    const eligible=rpgWorkout(workout)&&hasNewRecord(state,workout.at);
    const sessionRecords=new Map();
    for(const exercise of workout.exercises){
      if(typeof exercise.name!=="string"||!exercise.name.trim())continue;
      const key=exerciseKey(exercise.name);
      const before=known.get(key),best=sessionRecords.get(key)??{};
      if(eligible) {
        if(!before&&known.size)newExercises.add(day);
        if(before&&workoutMeasures.some(metric=>Number.isFinite(before[metric])&&Number.isFinite(exercise[metric])&&exercise[metric]>before[metric])){
          records.add(day);
        }
        if(before?.load>0&&exercise.load>0)loads.add(day);
      }
      for(const metric of workoutMeasures) {
        if(Number.isFinite(exercise[metric]))best[metric]=Math.max(best[metric]??0,exercise[metric]);
      }
      sessionRecords.set(key,best);
    }
    for(const [key,values] of sessionRecords){
      const best=known.get(key)??{};
      for(const metric of workoutMeasures) {
        if(Number.isFinite(values[metric]))best[metric]=Math.max(best[metric]??0,values[metric]);
      }
      known.set(key,best);
    }
    if(modalities.some(mode=>mode.id===modality)){
      if(eligible&&seenModes.size&&!seenModes.has(modality))newModes.add(day);
      seenModes.add(modality);
    }
  }
  return {records,loads,newExercises,newModes,known:known.size,modes:seenModes.size};
}

export function questList(state,today) {
  const monday=startWeek(today),sunday=shift(monday,6);
  const month=today.slice(0,7)+"-01";
  const monthEnd=endOfMonth(month);
  const history=new Set(state.history.map(entry=>entry.key));
  const rollout=Number.isFinite(state.progressionStartedAt)?dayKey(state.progressionStartedAt,state.timeZone):today;
  const scopeStart=rollout>today?today:rollout;
  const weekDays=daysBetween(monday,sunday);
  const eligibleWeekDays=weekDays.filter(day=>day>=scopeStart).length;
  const monthDays=daysBetween(month,monthEnd);
  const eligibleMonthDays=monthDays.filter(day=>day>=scopeStart).length;
  const validWorkouts=state.workouts.filter(workout=>rpgWorkout(workout)&&hasNewRecord(state,workout.at));
  const food=state.food.filter(entry=>hasNewRecord(state,entry.at));
  const hydration=new Set(state.hydration??[]);
  const rests=state.rest.filter(entry=>hasNewRecord(state,entry.at));
  const worked=actualDays(validWorkouts);
  const workoutDates=actualDays(state.workouts);
  const plannedDates=weekDays.filter(day=>plannedDay(state,day));
  const scheduledWorkouts=actualDays(validWorkouts.filter(workout=>state.scheduleStartedAt===undefined||workout.at>=state.scheduleStartedAt));
  const completedDates=plannedDates.filter(day=>day<=today&&scheduledWorkouts.has(day));
  const weeklyRest=rests.filter(entry=>inPeriod(entry.day,monday,today)&&activeSchedule(state,entry.day)&&!plannedDay(state,entry.day)&&!workoutDates.has(entry.day));
  const weekday=isoWeekday(today);
  const active=activeSchedule(state,today);
  const monthlyWorkouts=validWorkouts.filter(workout=>inPeriod(workout.day,month,today));
  const movement=workoutProgress(state.workouts,state);
  const completedRoutines=monthlyWorkouts.filter(workout=>workout.routineComplete);
  const monthRoutines=new Set(completedRoutines.map(workout=>workout.routineTitle));
  const monthRoutineDays=new Set(completedRoutines.map(workout=>workout.day));
  const foodDays=new Set(food.map(entry=>entry.day));
  const nutrientDays=new Set(food.filter(entry=>["protein","carbs","fat"].some(key=>Number.isFinite(entry[key]))).map(entry=>entry.day));
  const monthActivity=new Set([...worked,...foodDays,...hydration,...rests.map(entry=>entry.day)]);
  const groupTargets=new Set(plannedDates.flatMap(day=>state.routines?.[isoWeekday(day)]?.groups??[]));
  const groupsDone=new Set(validWorkouts.filter(workout=>workout.routineComplete&&completedDates.includes(workout.day)).flatMap(workout=>workout.routineGroups??[]));
  const rows=[];
  function add(id,period,category,name,description,value,total,xp,difficulty,icon,tone,title,deadline) {
    const key="quest/"+id+"@"+period;
    const done=history.has(key);
    const monthly=category==="long"||id==="load-log"||id==="different-routines";
    const endDay=deadline??(category==="daily"?today:monthly?monthEnd:sunday);
    rows.push({key,category,name,description,value:done?total:Math.min(value,total),total,xp,difficulty,icon,tone,title,endDay,
      status:done?"done":endDay<today?"expired":value>0?"progress":"available"});
  }

  const seriesLogged=workout=>workout.exercises.some(exercise=>exercise.series?.length);
  const seriesToday=validWorkouts.some(workout=>workout.day===today&&seriesLogged(workout));
  if(seriesToday||state.session?.routine||Object.values(state.routines??{}).some(routine=>routine.exercises.length)){
    add("series-log",today,"daily","Diário de séries","Finalize uma sessão após registrar individualmente as séries de pelo menos um exercício.",Number(seriesToday),1,25,"Fácil","check","purple");
  }
  if(active?.days.includes(weekday)){
    add("training-day",today,"daily","Treino do dia","Conclua um treino com pelo menos 5 min ativos no dia previsto na sua agenda.",Number(scheduledWorkouts.has(today)),1,35,"Fácil","dumbbell","blue");
    const finishedPlan=validWorkouts.some(workout=>workout.day===today&&workout.routineComplete);
    if(state.routines?.[weekday]||state.session?.routine||finishedPlan) {
      add("routine-day",today,"daily","Ficha completa","Registre todos os exercícios de uma ficha na mesma sessão.",Number(finishedPlan),1,45,"Médio","check","purple");
    }
  }
  add("water",today,"daily","Hidratação consciente","Faça um check-in de hidratação no dia, seguindo suas necessidades.",Number(hydration.has(today)),1,15,"Fácil","drop","blue");
  if(plannedDates.length){
    add("training-week",monday,"boss","Guardião da Semana","Enfrente o chefe concluindo um treino em cada dia previsto na sua agenda.",completedDates.length,plannedDates.length,45+plannedDates.length*10,plannedDates.length>=4?"Difícil":"Médio","shield","orange");
    if(plannedDates.length>=4){
      add("regularity",monday,"weekly","Três dias de ritmo","Registre treinos em três dias previstos da semana.",completedDates.length,3,75,"Médio","bolt","purple");
    }
  }
  if(groupTargets.size){
    const coverage=[...groupsDone].filter(group=>groupTargets.has(group)).length;
    add("group-coverage",monday,"weekly","Cobertura da ficha","Trabalhe os grupos previstos concluindo os exercícios das fichas.",coverage,groupTargets.size,100,"Difícil","dumbbell","purple");
  }
  if(movement.known){
    add("personal-record",monday,"evolution","Uma marca a mais","Supere um recorde registrado de carga, repetições ou duração, quando fizer sentido testar.",countIn(movement.records,monday,today),1,80,"Difícil","trophy","orange");
    add("novel-exercise",monday,"explore","Movimento novo","Registre um exercício que ainda não aparece no seu histórico.",countIn(movement.newExercises,monday,today),1,55,"Médio","target","purple");
  }
  if(movement.loads.size||state.workouts.some(workout=>workout.exercises?.some(exercise=>exercise.load>0))) {
    const goal=Math.min(3,eligibleMonthDays);
    add("load-log",month,"evolution","Cargas acompanhadas","Em "+dayCount(goal)+", registre a carga de exercícios que você já fez.",countIn(movement.loads,month,today),goal,30+goal*25,goal===3?"Difícil":"Médio","chart","blue");
  }
  if(Number.isFinite(state.profile.target)&&state.profile.target>0){
    const goal=Math.min(2,eligibleWeekDays);
    add("nutrition-target",monday,"food","Meta acompanhada","Registre refeições em "+dayCount(goal)+" com uma meta definida para acompanhar seu progresso.",countIn(foodDays,monday,today),goal,25*goal,goal===1?"Fácil":"Médio","apple","green");
  }
  const nutrientGoal=Math.min(3,eligibleWeekDays);
  add("nutrient-log",monday,"food","Nutrição com contexto","Em "+dayCount(nutrientGoal)+", registre uma refeição com algum macronutriente informado.",countIn(nutrientDays,monday,today),nutrientGoal,10+20*nutrientGoal,nutrientGoal===1?"Fácil":"Médio","apple","green");
  if(movement.modes){
    add("novel-modality",monday,"explore","Nova modalidade","Conclua uma sessão de uma modalidade que ainda não aparece entre seus treinos classificados.",countIn(movement.newModes,monday,today),1,60,"Médio","dumbbell","blue");
  }
  if(eligibleMonthDays>=2&&(Object.keys(state.routines??{}).length>=2||monthRoutines.size>=2)) {
    add("different-routines",month,"explore","Rotas diferentes","Conclua duas fichas diferentes em dias distintos durante o mês.",Math.min(monthRoutines.size,monthRoutineDays.size),2,110,"Difícil","target","purple");
  }
  const plannedRestPossible=weeklyRest.length||weekDays.some(day=>day>=today&&activeSchedule(state,day)&&!plannedDay(state,day));
  if(plannedDates.length&&plannedRestPossible){
    add("planned-rest",monday,"recovery","Pausa planejada","Registre descanso em um dia livre da sua agenda de treino.",weeklyRest.length,1,40,"Fácil","moon","blue");
    add("balance",monday,"recovery","Semana em equilíbrio","Faça um treino previsto e registre recuperação em um dia livre.",Number(completedDates.length>0)+Number(weeklyRest.length>0),2,75,"Médio","moon","purple");
  }
  const monthlyGoal=Math.min(10,eligibleMonthDays);
  add("monthly-log",month,"long","Diário do mês","Em "+dayCount(monthlyGoal)+" do mês, registre alimentação, hidratação, recuperação ou um treino.",countIn(monthActivity,month,today),monthlyGoal,16*monthlyGoal,monthlyGoal<4?"Fácil":monthlyGoal<7?"Médio":"Difícil","chart","orange");
  const monthPlanned=monthDays.filter(day=>plannedDay(state,day));
  if(monthPlanned.length>=4){
    add("monthly-training",month,"long","Temporada de regularidade","Conclua treinos em quatro dias previstos no mês.",monthPlanned.filter(day=>day<=today&&scheduledWorkouts.has(day)).length,4,180,"Difícil","bolt","purple");
  }

  for(const challenge of state.challenges??[]){
    const end=shift(challenge.from,challenge.duration-1);
    const id="balance-"+challenge.duration;
    const duration=challenge.duration;
    const checkIns=new Set([...validWorkouts,...food,...rests].filter(entry=>entry.at>=challenge.startedAt).map(entry=>entry.day));
    for(const day of hydration)if(day>challenge.from||!challenge.hydratedAtStart)checkIns.add(day);
    const goal=Math.ceil(duration*4/7);
    add(id,challenge.from,"special","Desafio "+challengeThemes[duration]+" · "+duration+" dias",
      "Faça "+goal+" dias de check-ins até "+end.slice(8)+"/"+end.slice(5,7)+". Alimentação, treinos, hidratação e descanso contam.",
      countIn(checkIns,challenge.from,today<end?today:end),goal,challengeXP[duration],
      duration===7?"Médio":duration===14?"Difícil":"Épico","bolt","orange","Estratégia "+challengeThemes[duration],end);
  }
  return rows;
}
