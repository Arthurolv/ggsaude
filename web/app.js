import {appearanceOptions, characterOf, cosmeticById, cosmetics, defaultAppearance, defaultEquipment, nextCosmetic, slots, unlockedCosmetics} from "./wardrobe.js";
import {drawAvatar, drawItem} from "./sprite.js";
import {generateProgram, programOptions} from "./program.js";
import {challengeLengths, flameStyles, modalities, questList, trainingCalendar, trainingStatus} from "./progression.js";
import {drawFlame} from "./flame.js";
import {exerciseById, exerciseByName, groupNames} from "./exercises.js";
import {forgeItem, shopItems, walletBalance} from "./forge.js";
import {applyAction, badges, dayKey, demoPlayer, duration, goalByLevel, levelInfo, meals, missionList, shift, startWeek} from "./game.js";

const paths = {
  pulse:'<path d="M2 12h5l3-7 4 14 3-7h5"/>',
  home:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
  apple:'<path d="M12 8c-1.5-2-4-2.5-6-1.2C2 9 3 16 6 20c2 2 4 0 6 0s4 2 6 0c3-4 4-11 0-13.2-2-1.3-4.5-.8-6 1.2Zm0-2c0-2 1.5-4 4-4M10 3l2 3"/>',
  dumbbell:'<path d="m6 6-2 2 12 12 2-2M8 4 6 6l12 12 2-2M3 14l11-11m-4 18 11-11M12 5l7 7M5 12l7 7"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  trophy:'<path d="M8 21h8m-4-4v4M7 4h10v7a5 5 0 0 1-10 0zm0 2H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4"/>',
  drop:'<path d="M12 2c3 5 7 8 7 13a7 7 0 0 1-14 0c0-5 4-8 7-13z"/><path d="M8 16a4 4 0 0 0 3 3"/>',
  sword:'<path d="M13 3h8v8l-8 8-8-8 8-8zM7 16l-4 4m1-8 8 8M14 10l5-5"/>',
  book:'<path d="M3 4h7a2 2 0 0 1 2 2v15a3 3 0 0 0-3-3H3zM21 4h-7a2 2 0 0 0-2 2m0 15a3 3 0 0 1 3-3h6V4M6 8h3m-3 4h3m6-4h3m-3 4h3"/>',
  anvil:'<path d="M2 5h7v4h13l-4 4h-5v3l4 3H7l4-3v-3H8L2 8z"/>',
  coin:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10m3-8h-4a1.5 1.5 0 1 0 0 3h2a1.5 1.5 0 1 1 0 3H9"/>',
  shirt:'<path d="m8 3-5 3-1 5 4 1 1-3v12h10V9l1 3 4-1-1-5-5-3M8 3a4 4 0 0 0 8 0"/>',
  gift:'<path d="M3 8h18v4H3zm2 4h14v9H5zM12 8v13m0-13C6 8 5 6 6 4s5-1 6 4Zm0 0c6 0 7-2 6-4s-5-1-6 4Z"/>',
  user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10m-8 13h4"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  play:'<path d="m8 5 12 7-12 7z"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8L21 9h-8z"/>',
  flame:'<path d="M12 22a8 8 0 0 0 8-8c0-3-2-6-4-8 0 3-1 4-2 4 0-4-2-6-4-8 0 4-2 6-4 8-1 1-2 3-2 5a8 8 0 0 0 8 7Z"/><path d="M12 22c-4-2-3-5 0-8 0 3 5 5 0 8Z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/><path d="M17 3v5m-2.5-2.5h5"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  chart:'<path d="M4 4v16h17M8 15v-3m5 3V8m5 7V5"/>',
  foot:'<path d="M6 17c0-4 3-3 3-9s7-7 8-2c1 3-1 7-3 9l-3 4c-2 3-5 1-5-2Z"/>',
  shield:'<path d="m12 22 6-5 2-5V5l-8-3-8 3v7l2 5z"/><path d="m8 12 3 3 5-6"/>',
  gem:'<path d="m3 9 4-5h10l4 5-9 12zM3 9h18M9 9l3 12 3-12"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m9 3-1 3-3 1-2 4 2 2v4l4 3 3-1 3 1 4-3v-4l2-2-2-4-3-1-1-3z"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  chevron:'<path d="m9 18 6-6-6-6"/>'
};
const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[key]||paths.bolt}</svg>`;
const pages = {
  inicio:["Visão geral","home"], alimentacao:["Alimentação","apple"], treinos:["Treinos","dumbbell"],
  armario:["Inventário","shirt"], forja:["Forja","anvil"], evolucao:["Evolução","sword"], missoes:["Livro de missões","book"], conquistas:["Conquistas","trophy"], recompensas:["Recompensas","gift"], perfil:["Meu perfil","user"]
};
const tones = {green:"var(--accent)",purple:"var(--purple)",blue:"var(--blue)",orange:"var(--orange)"};
const main=document.querySelector("main"), dialog=document.querySelector("dialog");
const fmt=new Intl.NumberFormat("pt-BR",{maximumFractionDigits:1});
const nf=value=>fmt.format(value);
const timeDate=at=>new Intl.DateTimeFormat("pt-BR",{timeZone:state.timeZone??"America/Sao_Paulo",dateStyle:"short"}).format(at);
const esc=value=>String(value??"").replace(/[&<>"']/g, char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const btn=(label,key,command,cls="")=>`<button type="button" class="btn ${cls}" data-action="${command}">${key?icon(key):""}${label}</button>`;
const go=(label,key,page,cls="")=>`<a class="btn ${cls}" href="#${page}">${key?icon(key):""}${label}</a>`;
const tile=(key,tone)=>`<span class="tile" style="--tone:${tones[tone]}">${icon(key)}</span>`;
const progress=(value,total,label,tone="green")=>`<div class="progress" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${Math.min(value,total)}" style="--tone:${tones[tone]}"><span style="--p:${Math.max(0,Math.min(100,value/total*100))}%"></span></div>`;
const empty=label=>`<p class="empty">${label}</p>`;
const heading=(title,subtitle,actions="")=>`<div class="page-head"><div class="heading-copy"><h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:""}</div>${actions?`<div class="actions">${actions}</div>`:""}</div>`;
const panelTitle=(title,sub="")=>`<div><h2 class="panel-title">${title}</h2>${sub?`<p class="panel-sub">${sub}</p>`:""}</div>`;
const clock=seconds=>[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(x=>String(x).padStart(2,"0")).join(":");
function avatar(value) {
  if(value!=="retrato") return esc(value);
  const initials=state.profile.name.trim().split(/\s+/).slice(0,2).map(word=>Array.from(word)[0]).join("");
  return esc(initials.toLocaleUpperCase("pt-BR"));
}
let demo=true, ready=false, account=null, legacyReady=false, busy=false, period=7, chartMetric="kcal", gearFilter="all", routineDay=null, trainingView="routine", programDraft=null, calendarDay=null, calendarPeriod="week", exerciseMetric="", missionCategory="all", questFilter="all", showHistory="all", unread=false, toastTimer;
let today=dayKey(Date.now()), state=demoPlayer(Date.now());
let page=pages[location.hash.slice(1)]?location.hash.slice(1):"inicio";

const dateLabel=at=>new Intl.DateTimeFormat("pt-BR",{weekday:"long",day:"numeric",month:"long",timeZone:state.timeZone??"America/Sao_Paulo"}).format(at);

function nav() {
  const groups=[["Diário",["inicio","alimentacao","treinos"]],["Guilda",["evolucao","missoes","armario","forja","conquistas","recompensas"]],["Conta",["perfil"]]];
  document.querySelector("#nav").innerHTML=groups.map(([label, links])=>`<div class="nav-group"><p class="nav-label">${label}</p>${links.map(key=>`<a href="#${key}" class="nav-item ${page===key?"active":""}" ${page===key?'aria-current="page"':""}>${icon(pages[key][1])}${pages[key][0]}</a>`).join("")}</div>`).join("");
  document.querySelector("#breadcrumb").textContent=account?pages[page][0]:"Demonstração";

  const topActions=document.querySelector(".top-actions");
  const accountMode=String(Boolean(account));
  if(topActions.dataset.accountMode!==accountMode) {
    topActions.dataset.accountMode=accountMode;
    topActions.innerHTML=account
      ? `<button type="button" class="icon-button bell" aria-label="Notificações" data-page="recompensas">${icon("bell")}<i id="bell-dot" hidden></i></button><button type="button" id="top-profile" class="avatar small" data-page="perfil" aria-label="Meu perfil"></button>`
      : accountButtons();
  }
  const sideProfile=document.querySelector("#side-profile");
  sideProfile.setAttribute("aria-label",account?"Meu perfil":"Perfil de demonstração");
  if(account && !demo) {
    const player=levelInfo(state.xp);
    const frame=state.profile.frame==="Aura de ferro"?"iron-frame":"";
    sideProfile.innerHTML=`<span class="avatar ${frame}" aria-hidden="true">${avatar(state.profile.avatar)}</span><span class="side-profile-copy"><strong>${esc(state.profile.name)}</strong><small>Nível ${player.level} · ${player.rank}</small></span>`;
    const topProfile=document.querySelector("#top-profile");
    topProfile.innerHTML=avatar(state.profile.avatar);
    topProfile.classList.toggle("iron-frame",Boolean(frame));
  } else {
    sideProfile.innerHTML=account
      ? `${icon("user")}<span class="side-profile-copy"><strong>Minha conta</strong></span>`
      : `${icon("user")}<span class="side-profile-copy"><strong>${esc(state.profile.name)}</strong><small>Perfil de demonstração</small></span>`;
    const topProfile=document.querySelector("#top-profile");
    if(topProfile) topProfile.innerHTML=icon("user");
  }
  const bellDot=document.querySelector("#bell-dot");
  if(bellDot) bellDot.hidden=!unread;
}
function stat(label,key,tone,value,unit,caption,bar="") {
  return `<article class="stat"><div class="stat-top">${tile(key,tone)}${label}</div><p class="stat-value">${value} <span>${unit}</span></p><small>${caption}</small>${bar}</article>`;
}
const sum=(arr,key)=>arr.reduce((total,item)=>total+(item[key]??0),0);
function dayStats(day) {
  const food=state.food.filter(entry=>entry.day===day);
  const workouts=state.workouts.filter(entry=>entry.day===day);
  return {kcal:sum(food,"kcal"),mins:Math.round(sum(workouts,"active")/60),sessions:workouts.length,estimated:food.some(entry=>entry.estimated),logged:food.length>0};
}
function missionRow(m) {
  const done=state.history.some(event=>event.key===m.key);
  return `<div class="mission ${done?"complete":""}">${tile(done?"check":m.icon,m.tone)}<div class="mission-content"><strong>${m.name}</strong><small>${done?"Concluída":m.description} · ${m.value}/${m.total}</small>${!done&&m.total>1?progress(m.value,m.total,m.name,m.tone):""}</div><span class="reward">+${m.xp} XP</span></div>`;
}

function chart() {
  const days=Array.from({length:period},(_,i)=>shift(today,i-period+1));
  const samples=days.map(dayStats);
  const minutes=chartMetric==="mins";
  const values=samples.map(sample=>sample[chartMetric]);
  const step=minutes?20:1000;
  const max=Math.max(step,Math.ceil(Math.max(...values)/step)*step);
  const ticks=[max,max*.75,max*.5,max*.25,0];
  const weekdays=new Intl.DateTimeFormat("pt-BR",{weekday:"short",timeZone:"UTC"});
  const dayLabels=days.map(day=>period===7?weekdays.format(new Date(day+"T12:00:00Z")).replace(".",""):day.slice(8));
  const dateText=day=>day.slice(8)+"/"+day.slice(5,7);
  const displayValue=(sample,i)=>minutes?nf(values[i])+" min":sample.logged?(sample.estimated?"≈ ":"")+nf(values[i])+" kcal":"Sem registro";

  return `<section class="panel activity-panel" aria-labelledby="activity-heading">
    <div class="spread chart-head"><h2 class="panel-title" id="activity-heading">Atividade</h2><div class="tabs" role="group" aria-label="Período">${[7,30].map(days=>`<button type="button" data-period="${days}" aria-pressed="${period===days}">${days} dias</button>`).join("")}</div></div>
    <div class="chart-selectors spread"><div class="tabs metric-tabs" role="group" aria-label="Métrica"><button type="button" data-metric="kcal" aria-pressed="${!minutes}">Calorias</button><button type="button" data-metric="mins" aria-pressed="${minutes}">Treino</button></div><span class="chart-unit">${minutes?"Minutos ativos":"Calorias (kcal)"}</span></div>
    <div class="plot" aria-hidden="true"><div class="axis">${ticks.map(tick=>`<span>${nf(tick)}</span>`).join("")}</div><div class="chart-content" style="--days:${period}">
      <div class="graph">${samples.map((sample,i)=>`<div class="chart-day ${i===period-1?"current":""}" title="${dateText(days[i])} · ${displayValue(sample,i)}"><i class="bar" style="--p:${values[i]/max*100}%"></i></div>`).join("")}${(minutes?values.every(value=>value===0):!samples.some(sample=>sample.logged))?`<p class="empty-chart">${minutes?"Nenhum minuto ativo no período":"Nenhum alimento registrado no período"}</p>`:""}</div>
      <div class="chart-labels">${dayLabels.map((label,i)=>`<span class="${i===period-1?"current":""}">${period===7||i%5===0||i===period-1?label:""}</span>`).join("")}</div>
    </div></div>
    <details class="chart-table"><summary>Ver dados do gráfico</summary><table><thead><tr><th scope="col">Data</th><th scope="col">${minutes?"Tempo de treino":"Calorias"}</th></tr></thead><tbody>${samples.map((sample,i)=>`<tr><td>${dateText(days[i])}</td><td>${displayValue(sample,i)}</td></tr>`).join("")}</tbody></table></details>
  </section>`;
}

function badgeCard(badge,compact=false) {
  const at=state.unlocked[badge.id];
  const status=at?(compact?"Desbloqueada":"Desbloqueada em "+timeDate(at)):"Bloqueada";
  return `<article class="badge ${at?"":"locked"}" style="--tone:${tones[badge.tone]}">${tile(at?badge.icon:"lock",badge.tone)}<div class="badge-copy"><strong>${badge.name}</strong><small class="rarity">${badge.rarity}</small>${compact?"":`<small>${badge.condition}</small>`}<small class="badge-state">${status}</small></div></article>`;
}

function avatarStage(creator=false) {
  const label=creator?"Prévia da aparência do personagem":"Personagem com os itens equipados";
  return `<div class="avatar-stage"><canvas ${creator?"data-creator-avatar":"data-avatar"} role="img" aria-label="${label}"></canvas><span class="stage-shadow" aria-hidden="true"></span></div>`;
}
const itemArt=item=>`<canvas data-item="${item.id}" aria-hidden="true"></canvas>`;

function character(player) {
  const next=nextCosmetic(player.level);
  const needed=next?Array.from({length:next.level-1},(_,i)=>goalByLevel(i+1)).reduce((a,b)=>a+b,0)-state.xp:0;
  const rank=state.profile.title===player.rank?player.rank:player.rank+" · "+state.profile.title;
  return `<section class="game-banner" aria-labelledby="character-heading">
    ${avatarStage()}
    <div class="game-status">
      <h2 id="character-heading">${esc(state.profile.name)}</h2><p class="game-rank">${esc(rank)}</p>
      <div class="spread xp-count"><strong>Nível ${player.level}</strong><span>${nf(player.xp)} / ${nf(player.goal)} XP</span></div>
      ${progress(player.xp,player.goal,"Experiência do nível","orange")}
      <div class="actions">${go("Abrir inventário","shirt","armario","primary")}${go("Histórico de XP","","recompensas","text-link")}</div>
    </div>
    <div class="next-loot">${next?`<span class="loot-label">Próximo desbloqueio</span>${itemArt(next)}<strong>${next.name}</strong><small>Nível ${next.level} · faltam ${nf(needed)} XP</small>`:`${icon("check")}<strong>Coleção completa</strong><small>Todos os itens foram desbloqueados.</small>`}</div>
  </section>`;
}
function swordDisplay(stage,preview={}) {
  const steel=preview.sword??forgeItem(state.forgeEquipped?.sword)?.style??state.flameStyle??"steel";
  const aura=preview.aura??forgeItem(state.forgeEquipped?.aura)?.style??"";
  return `<div class="flame-display" data-stage="${stage.id}" data-aura="${aura}"><canvas data-flame data-stage="${stage.id}" data-style="${steel}" aria-hidden="true"></canvas><span class="forge-effects" aria-hidden="true"></span></div>`;
}
function streakCard(status) {
  const next=status.next;
  const reset=status.reset&&status.current===0;
  return `<section class="panel streak-panel" aria-labelledby="streak-title">
    <div class="spread"><h2 id="streak-title" class="panel-title">Sequência de treinos</h2>${page==="evolucao"?"":go("Ver evolução","","evolucao","text-link")}</div>
    <div class="streak-summary">${swordDisplay(status.stage)}
      <dl class="streak-values"><div><dt>Atual</dt><dd>${status.current}</dd></div><div><dt>Recorde</dt><dd>${status.best}</dd></div></dl>
    </div>
    ${status.days.length?`<div class="spread streak-next"><strong>${status.stage.name}</strong><span>${next?"Próxima: "+next.name+" ("+next.threshold+" treinos)":"Evolução máxima"}</span></div>
      ${next?progress(status.current,next.threshold,"Até "+next.name,"orange"):""}
      ${reset?`<p class="streak-loss">Seu recorde continua valendo. O próximo treino planejado começa uma nova sequência.</p>`:""}`:
      `<p class="panel-sub">Escolha seus dias. O descanso mantém a sequência.</p>${btn("Escolher dias","","schedule","primary")}`}
  </section>`;
}
function progressionPage() {
  const status=trainingStatus(state,today);
  const daysText=days=>days.map(day=>weekdays[day-1][0]).join(", ");
  const styles=flameStyles.filter(item=>item.threshold<=status.best);
  return heading("Evolução","Acompanhe sua espada, seu recorde e seu histórico de treino.",btn("Editar dias de treino","","schedule","primary"))+`
    <div class="progression-layout">
      ${streakCard(status)}
      <section class="panel">
        ${panelTitle("Dias planejados",status.days.length?daysText(status.days):"Escolha os dias que quer acompanhar.")}
        ${status.pendingDays?`<p class="hint">A partir de ${status.pendingFrom.slice(8)}/${status.pendingFrom.slice(5,7)}: ${daysText(status.pendingDays)}</p>`:""}
        <p class="hint">Registre um exercício e pelo menos cinco minutos ativos no dia planejado. Um dia planejado sem treino válido encerra a sequência à meia-noite.</p>
        <ul class="streak-dates">${status.recent.map(({day,status:result})=>`<li data-status="${result}"><time datetime="${day}">${day.slice(8)}/${day.slice(5,7)}</time><small>${calendarLabels[result]}</small></li>`).join("")}</ul>
        <div class="actions">${btn("Abrir calendário","","open-calendar")}</div>
      </section>
      <section class="panel">
        ${panelTitle("Visuais da espada")}
        <ul class="flame-styles">${flameStyles.map(item=>`<li><span>${item.name}</span><small>${item.threshold<=status.best?"Desbloqueado":"Recorde de "+item.threshold+" treinos"}</small></li>`).join("")}</ul>
        <form data-form="flame-style">${select("Visual de sequência","style",styles.map(item=>[item.id,item.name]),state.flameStyle??"steel")}${submit("Equipar visual")}</form>
        ${state.forgeEquipped?.sword?`<p class="hint">${forgeItem(state.forgeEquipped.sword)?.name??"Uma lâmina da Forja"} está equipada.</p>`:""}
        <div class="actions">${go("Visitar a Forja","anvil","forja","text-link")}</div>
      </section>
      <section class="panel">
        ${panelTitle("Sequências anteriores")}
        ${status.runs.length?`<div class="rows">${status.runs.map(run=>`<div class="row"><div class="row-content"><strong>${run.count} ${run.count===1?"treino":"treinos"}</strong><small>${run.start.split("-").reverse().join("/")} a ${run.end.split("-").reverse().join("/")}</small></div></div>`).join("")}</div>`:empty("As sequências anteriores vão aparecer aqui após serem encerradas.")}
      </section>
    </div>`+trainingMetrics();
}
function scheduleForm() {
  const status=trainingStatus(state,today);
  const chosen=status.pendingDays??status.days;
  modal("Dias de treino",`<form data-form="schedule">
    <fieldset class="program-days"><legend>Quando você pretende treinar?</legend>${dayChoices(chosen)}</fieldset>
    <p class="hint">${status.days.length?"As alterações passam a valer amanhã.":"A primeira seleção vale a partir de hoje."} Dias livres preservam a sequência. Seu calendário usa o fuso ${esc(state.timeZone??"America/Sao_Paulo")}.</p>
    <p class="routine-edit-error" data-routine-error role="alert"></p>
    ${submit("Salvar dias")}
  </form>`);
}
function trainingMetrics() {
  const workouts=state.workouts;
  const weekly=workouts.filter(workout=>workout.day>=startWeek(today)&&workout.day<=today).length;
  const monthly=workouts.filter(workout=>workout.day.startsWith(today.slice(0,7))&&workout.day<=today).length;
  const planned=trainingCalendar(state,today,"week",today).days.filter(item=>item.planned&&item.day<=today);
  const completed=planned.filter(item=>item.workouts>0).length;
  const exerciseNames=[...new Set(workouts.flatMap(workout=>workout.exercises.map(exercise=>exercise.name)))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
  const selected=exerciseNames.includes(exerciseMetric)?exerciseMetric:exerciseNames[0];
  const rows=workouts.flatMap(workout=>workout.exercises.filter(exercise=>exercise.name===selected).map(exercise=>({workout,exercise})));
  const records=["load","reps"].map(key=>rows.reduce((max,{exercise})=>exercise[key]==null?max:Math.max(max??0,exercise[key]),null));
  const measurements=state.measurements??[];
  return `<section class="panel below training-journal">
    ${panelTitle("Histórico de atividade","Consulte suas sessões e os valores que você registrou.")}
    <div class="training-metrics">${stat("Total","dumbbell","orange",workouts.length,"sessões","Histórico completo")}
      ${stat("Esta semana","clock","green",weekly,"sessões","Desde segunda-feira")}
      ${stat("Este mês","clock","blue",monthly,"sessões","Mês atual")}
      ${stat("Plano semanal","check","purple",completed+"/"+planned.length,"dias","Dias previstos até hoje")}</div>
    <div class="layout"><div>
      <h3>Cargas e repetições</h3>
      ${selected?`${select("Exercício","exerciseMetric",exerciseNames.map(name=>[name,name]),selected)}
        <p class="hint">${[records[0]!=null?"Maior carga · "+nf(records[0])+" kg":"",records[1]!=null?"Mais repetições · "+records[1]:""].filter(Boolean).join(" · ")||"Sem recordes de carga ou repetições."}</p>
        <div class="rows">${rows.slice(0,12).map(({workout,exercise})=>`<div class="row"><div class="row-content"><strong>${timeDate(workout.at)}</strong><small>${exerciseText(exercise)}</small></div></div>`).join("")}</div>`:empty("Registre uma sessão para acompanhar seu desempenho.")}
      <div class="actions below">${go("Histórico de alimentação","apple","alimentacao","text-link")}</div>
    </div><div>
      <h3>Medidas pessoais</h3>
      <form data-form="measure">
        <p class="hint">Preencha uma ou ambas. Você pode atualizar as medidas do dia.</p>
        <div class="field-grid">${input("Peso (kg)","weight",'type="number" min="20" max="500" step=".1"')}${input("Cintura (cm)","waist",'type="number" min="20" max="400" step=".1"')}</div>
        <p class="routine-edit-error" data-routine-error role="alert"></p>${submit("Salvar medidas")}
      </form>
      <div class="rows">${measurements.length?measurements.slice(0,12).map(entry=>`<div class="row"><div class="row-content"><strong>${entry.day.split("-").reverse().join("/")}</strong><small>${[entry.weight!=null?nf(entry.weight)+" kg":"",entry.waist!=null?nf(entry.waist)+" cm de cintura":""].filter(Boolean).join(" · ")}</small></div></div>`).join(""):empty("Nenhuma medida registrada.")}</div>
    </div></div>
  </section>`;
}
function dashboard() {
  const player=levelInfo(state.xp), stats=dayStats(today);
  const weekStart=startWeek(today);
  const weekSessions=state.workouts.filter(workout=>workout.day>=weekStart&&workout.day<=today).length;
  const streak=trainingStatus(state,today);
  const target=state.profile.target, daily=missionList(state,today), earned=Object.keys(state.unlocked).length;
  const date=dateLabel(new Date());
  const subtitle=date.charAt(0).toLocaleUpperCase("pt-BR")+date.slice(1);
  const controls=btn("Registrar refeição","plus","food","primary")+btn(state.session?"Abrir sessão":"Iniciar treino","play","open-session");
  return heading("Seu diário",subtitle,controls)+character(player)+`
    <div class="dashboard-grid">
      <div class="diary-column">
        <section class="daily-summary" aria-labelledby="daily-heading">
          <h2 class="panel-title" id="daily-heading">Hoje</h2>
          <div class="stats stats-three">
            ${stat("Calorias","flame","green",(stats.estimated?"≈ ":"")+nf(stats.kcal),"kcal",target?"Meta de "+nf(target)+" kcal":"Sem meta definida",target?progress(stats.kcal,target,"Meta de calorias"):"")}
            ${stat("Treino ativo","clock","blue",stats.mins,"min",stats.sessions?nf(stats.sessions)+(stats.sessions===1?" sessão":" sessões"):"Sem sessões registradas")}
            ${stat("Treinos na semana","dumbbell","orange",weekSessions,weekSessions===1?"sessão":"sessões","Desde segunda-feira")}
          </div>
        </section>
        ${chart()}
      </div>
      <div class="progress-column">
        ${streakCard(streak)}
        <section class="panel missions-panel"><div class="spread">${panelTitle("Missões de hoje")}${go("Ver todas","","missoes","text-link")}</div><div class="mission-list">${daily.map(missionRow).join("")}</div></section>
        <section class="achievements-panel dashboard-badges"><div class="spread">${panelTitle("Conquistas",nf(earned)+" de "+nf(badges.length)+" desbloqueadas")}${go("Ver coleção","","conquistas","text-link")}</div><div class="badge-strip">${badges.slice(0,3).map(badge=>badgeCard(badge,true)).join("")}</div></section>
      </div>
    </div>`;
}
function foodPage() {
  const stats=dayStats(today), diary=state.food.filter(item=>showHistory==="all"||item.day===today);
  const todays=state.food.filter(item=>item.day===today);
  const macros=[["Proteínas","protein","blue"],["Carboidratos","carbs","purple"],["Gorduras","fat","orange"]].map(([label,key,tone])=>{
    const known=todays.filter(x=>x[key]!==null&&x[key]!==undefined);
    return stat(label,"apple",tone,known.length?(known.some(x=>x.estimated)?"≈ ":"")+nf(sum(known,key)):"—","g",known.length<todays.length?"Total parcial":known.length?"Informado hoje":"Sem dados hoje");
  }).join("");
  return heading("Alimentação","Acompanhe as refeições e os nutrientes que você registra.",btn("Registrar refeição","plus","food","primary"))+
  `<div class="stats">${stat("Calorias hoje","flame","green",(stats.estimated?"≈ ":"")+nf(stats.kcal),"kcal",state.profile.target?"Meta de "+nf(state.profile.target)+" kcal":"Defina sua meta no perfil")}${macros}</div>
   <section class="panel"><div class="spread">${panelTitle("Diário alimentar")}<div class="tabs"><button data-history="today" aria-pressed="${showHistory==="today"}">Hoje</button><button data-history="all" aria-pressed="${showHistory==="all"}">Histórico</button></div></div>
   <div class="rows">${diary.length?diary.map(x=>`<div class="row">${tile("apple","green")}<div class="row-content"><strong>${esc(x.name)}</strong><small>${x.meal} · ${nf(x.quantity)} ${x.unit} · ${timeDate(x.at)} · ${x.estimated?"Valores aproximados":"Valores informados"}</small></div><span class="reward">${x.estimated?"≈ ":""}${nf(x.kcal)} kcal</span></div>`).join(""):empty("Nenhum alimento registrado neste período.")}</div></section>`;
}
function exerciseText(exercise) {
  const volume=exercise.series?.length
    ? [exercise.sets+(exercise.sets===1?" série":" séries"),exercise.reps!=null?"até "+exercise.reps+" reps":""].filter(Boolean).join(" · ")
    : exercise.sets!=null&&exercise.reps!=null?exercise.sets+" × "+exercise.reps:"";
  return [volume,exercise.load!=null?nf(exercise.load)+" kg":"",exercise.seconds!=null?clock(exercise.seconds):""].filter(Boolean).join(" · ");
}
const weekdays=[
  ["Seg","Segunda-feira"],["Ter","Terça-feira"],["Qua","Quarta-feira"],["Qui","Quinta-feira"],
  ["Sex","Sexta-feira"],["Sáb","Sábado"],["Dom","Domingo"]
];
const weekdayOf=date=>new Date(date+"T12:00:00Z").getUTCDay()||7;
const selectedRoutineDay=()=>routineDay??weekdayOf(today);
const exerciseCount=count=>count+" "+(count===1?"exercício":"exercícios");
const routineVolume=exercise=>exercise.sets!=null?`<small>${exercise.sets} × ${esc(exercise.repLabel??exercise.reps)}${exercise.restSeconds?" · "+exercise.restSeconds+" s de descanso":""}</small>`:"";

function catalogExercise(exercise) {
  return exerciseById(exercise.id)??exerciseByName(exercise.name);
}
const allowedMedia=path=>typeof path==="string"&&/^\/media\/[a-z0-9][a-z0-9-]*\.(webp|jpe?g|png|gif)$/.test(path);
const exerciseImages=entry=>(entry?.media?.images??[]).filter(image=>allowedMedia(image.path));
function exerciseThumb(exercise) {
  const entry=catalogExercise(exercise);
  const image=exerciseImages(entry)[0];
  const art=image?`<img src="${esc(image.path)}" alt="" loading="lazy" decoding="async" width="96" height="72">`:`<span class="exercise-placeholder" aria-hidden="true">${icon("book")}</span>`;
  return entry
    ?`<button type="button" class="exercise-media" data-action="exercise-guide" data-exercise-id="${esc(entry.id)}" aria-label="Ver ${image?"demonstração":"instruções"} de ${esc(exercise.name)}">${art}</button>`
    :`<span class="exercise-media is-missing" role="img" aria-label="Imagem indisponível para ${esc(exercise.name)}">${art}</span>`;
}
function showExerciseGuide(id) {
  const entry=exerciseById(id);
  if(!entry) return;
  const images=exerciseImages(entry);
  const video=entry.media?.video;
  const hasVideo=typeof video?.path==="string"&&/^\/media\/[a-z0-9-]+\.mp4$/.test(video.path);
  const attribution=media=>`${esc(media.author)} · <a href="${esc(media.source)}" target="_blank" rel="noopener noreferrer">Fonte</a> · <a href="${esc(media.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(media.license)}</a>${media.changes?" · "+esc(media.changes):""}${media.notice?" · "+esc(media.notice):""}`;
  const muscleNames=(entry.groupNames??entry.groups??[]).map(group=>groupNames[group]??group);
  modal(esc(entry.name),`<article class="exercise-manual">
    <div class="exercise-frames">${images.length?images.map((picture,i)=>`<figure>
      <span class="exercise-media exercise-media-large"><img src="${esc(picture.path)}" alt="${esc(picture.alt??entry.name)}" width="480" height="360" decoding="async"></span>
      <figcaption><small>${esc(picture.alt??("Posição "+(i+1)))} · ${attribution(picture)}</small></figcaption>
    </figure>`).join(""):`<p class="exercise-media is-missing">Demonstração visual indisponível</p>`}</div>
    ${hasVideo?`<figure class="exercise-video"><video controls playsinline muted preload="none" src="${esc(video.path)}" poster="${esc(images[0]?.path)}" width="${video.width}" height="${video.height}" aria-label="${esc(video.alt)}"></video>
      <figcaption><small>${attribution(video)}</small></figcaption></figure>`:""}
    <p>${esc(entry.description??entry.cue)}</p>
    <dl class="exercise-facts"><div><dt>Equipamento</dt><dd>${esc(entry.equipmentLabel)}</dd></div>
      <div><dt>Músculos</dt><dd>${esc(muscleNames.join(", ")||"Atividade geral")}</dd></div>
      <div><dt>Nível</dt><dd>${esc(entry.difficultyLabel??entry.difficulty)}</dd></div></dl>
    ${entry.steps?.length?`<h3>Como executar</h3><ol>${entry.steps.map(step=>`<li>${esc(step)}</li>`).join("")}</ol>`:""}
    ${entry.mistakes?.length?`<h3>Erros comuns</h3><ul>${entry.mistakes.map(tip=>`<li>${esc(tip)}</li>`).join("")}</ul>`:""}
    ${entry.safety?`<p class="hint">${esc(entry.safety)}</p>`:""}
  </article>`, {routine:true});
}
function exerciseDetails(exercise,index,day) {
  if(!exercise.cue && !exercise.alternatives?.length) return "";
  return `<details class="routine-exercise-details"><summary>Orientações e alternativas</summary>
    ${exercise.cue?`<p>${esc(exercise.cue)}</p>`:""}
    ${exercise.alternatives?.length?`<form class="actions" data-form="program-alternative">
      <input type="hidden" name="day" value="${day}"><input type="hidden" name="index" value="${index}">
      ${select("Alternativa","name",exercise.alternatives.map(item=>[item.name,item.name]))}
      <button class="btn" type="submit">Substituir</button>
    </form>`:""}
  </details>`;
}
function dayChoices(selected) {
  return `<div class="schedule-days">${weekdays.map(([short,label],i)=>`<label><input type="checkbox" name="days" value="${i+1}" ${selected.includes(i+1)?"checked":""}><span aria-hidden="true">${short}</span><span class="sr-only">${label}</span></label>`).join("")}</div>`;
}
const valuesOf=(form,name)=>new FormData(form).getAll(name);
const chosenDays=form=>valuesOf(form,"days").map(Number);

function optionChecks(label,name,choices,selected=[]) {
  return `<fieldset class="choice-list"><legend>${label}</legend>${Object.entries(choices).map(([id,text])=>`<label><input type="checkbox" name="${name}" value="${id}" ${selected.includes(id)?"checked":""}>${esc(text)}</label>`).join("")}</fieldset>`;
}
function programFields() {
  const prefs=programDraft?.config??state.trainingPreferences??{};
  const scheduled=trainingStatus(state,today);
  const days=prefs.days??scheduled.pendingDays??scheduled.days;
  const choices=group=>[["","Selecionar"],...Object.entries(programOptions[group])];
  return `<form class="program-config" data-form="program-preview">
    <p class="hint">Monte uma ficha para adultos sem restrição clínica. Use os filtros para excluir movimentos e escolha uma carga que permita executar a série com controle.</p>
    <div class="field-grid">
      ${select("Objetivo","goal",choices("goals"),prefs.goal)}
      ${select("Experiência","level",choices("levels"),prefs.level)}
      ${select("Equipamentos","equipment",choices("equipment"),prefs.equipment)}
      ${select("Tempo por sessão","minutes",[["","Selecionar"],...[20,30,45,60,75].map(n=>[String(n),n+" min"])],String(prefs.minutes??""))}
    </div>
    <fieldset class="program-days"><legend>Dias disponíveis</legend>${dayChoices(days)}<p class="hint" data-day-count aria-live="polite">${days.length} dia(s) selecionado(s)</p></fieldset>
    <details class="program-preferences" ${prefs.groups?.length||prefs.limits?.length||prefs.avoid||prefs.prefer||prefs.availableEquipment?"open":""}>
      <summary>Equipamentos, prioridades e movimentos a evitar</summary>
      ${optionChecks("Grupos que quer priorizar","groups",programOptions.groups,prefs.groups)}
      ${optionChecks("Movimentos a excluir","limits",programOptions.limits,prefs.limits)}
      ${programOptions.availableEquipment?`<label class="check-field"><input type="checkbox" name="filterEquipment" ${prefs.availableEquipment?"checked":""}> Limitar aos equipamentos selecionados abaixo</label>
        ${optionChecks("Equipamentos disponíveis","availableEquipment",programOptions.availableEquipment,prefs.availableEquipment)}`:""}
      <div class="field-grid">
        ${input("Exercícios preferidos (opcional)","prefer",`maxlength="160" value="${esc(prefs.prefer)}" placeholder="Separe por vírgulas"`)}
        ${input("Exercícios a evitar (opcional)","avoid",`maxlength="160" value="${esc(prefs.avoid)}" placeholder="Separe por vírgulas"`)}
      </div>
    </details>
    <p class="routine-edit-error" data-program-error role="alert"></p>
    ${submit("Gerar ficha")}
  </form>`;
}

function programPreview({config,plan}) {
  const overlap=config.days.some(day=>state.routines?.[day]);
  const startDay=weekdayOf(today);
  return `<section class="panel program-preview" id="program-preview" tabindex="-1" aria-labelledby="program-title">
    <h2 class="panel-title" id="program-title">Sua ficha · ${esc(plan.split)}</h2>
    ${plan.notes?.length?`<ul class="program-notes">${plan.notes.map(note=>`<li>${esc(note)}</li>`).join("")}</ul>`:""}
    ${plan.days.map(({day,title,goal,groups,minutes,exercises},i)=>`<details class="program-session" ${day===startDay||i===0?"open":""}>
      <summary><strong>${weekdays[day-1][0]} · ${esc(title)}</strong><span>${minutes?"≈ "+minutes+" min":"Descanso"}</span></summary>
      <p class="panel-sub">${esc(goal)}${groups.length?" · "+esc(groups.join(", ")):""}</p>
      ${exercises.length?`<ol class="program-exercises">${exercises.map(exercise=>`<li><div class="exercise-row">
        ${exerciseThumb(exercise)}<div class="exercise-row-content"><div class="spread"><strong>${esc(exercise.name)}</strong><small>${exercise.sets} × ${esc(exercise.reps)}${exercise.restSeconds?" · "+exercise.restSeconds+" s de descanso":""}</small></div>
        <small>${esc(catalogExercise(exercise)?.equipmentLabel)}</small><p>${esc(exercise.cue)}</p>
        ${exercise.alternatives?.length?`<small>Alternativas: ${esc(exercise.alternatives.map(item=>item.name).join(", "))}</small>`:""}
      </div></div></li>`).join("")}</ol>${!state.session?`<button class="btn" type="submit" form="save-program" name="startDay" value="${day}">Salvar e iniciar este treino</button>`:""}`:""}
    </details>`).join("")}
    <form id="save-program" data-form="program-save" class="program-save">
      ${overlap?'<label class="check-field"><input type="checkbox" name="replace" required> Substituir os treinos já salvos nos dias desta ficha</label>':""}
      <label class="check-field"><input type="checkbox" name="syncSchedule" ${trainingStatus(state,today).days.length?"":"checked"}> Usar os dias de treino da ficha na sequência da espada</label>
      <p class="routine-edit-error" data-routine-error role="alert"></p>
      ${submit("Salvar ficha semanal")}
    </form>
  </section>`;
}

function trainingProgram() {
  return `<section class="panel program-panel" id="training-program">
    ${panelTitle("Sugestões personalizadas")}
    ${programDraft?`<details><summary>Editar preferências da ficha</summary>${programFields()}</details>`:programFields()}
    <p class="hint">Referências de treino <a href="https://pubmed.ncbi.nlm.nih.gov/41843416/" target="_blank" rel="noopener noreferrer">ACSM</a> e <a href="https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842" target="_blank" rel="noopener noreferrer">Mayo Clinic</a></p>
  </section>${programDraft?programPreview(programDraft):""}`;
}

function routinePanel() {
  const currentDay=weekdayOf(today);
  const selected=selectedRoutineDay();
  const routines=state.routines??{};
  const plan=routines[selected];
  const days=weekdays.map(([short,label],i)=>{
    const day=i+1;
    const count=routines[day]?.exercises.length;
    const status=count?exerciseCount(count):count===0?"Recuperação":"Livre";
    return `<button type="button" class="routine-day" data-routine-day="${day}" aria-label="${label}, ${status}" aria-pressed="${day===selected}" ${day===currentDay?'aria-current="date"':""}><span class="routine-day-short">${short}</span><span class="routine-day-status">${status}</span></button>`;
  }).join("");
  const selectedName=weekdays[selected-1][1];
  return `<section class="panel routine-panel" aria-labelledby="routine-heading">
    <div class="spread routine-head"><h2 class="panel-title" id="routine-heading">Rotina semanal</h2><time datetime="${today}">Hoje é ${weekdays[currentDay-1][1].toLocaleLowerCase("pt-BR")}</time></div>
    <div class="routine-week" role="group" aria-label="Dias da semana">${days}</div>
    <div class="routine-plan">
      ${plan ? `<div class="spread"><div><p class="panel-sub">${selectedName}</p><h3>${esc(plan.title)}</h3>${plan.goal?`<p class="panel-sub">${esc(plan.goal)}${plan.groups?.length?" · "+esc(plan.groups.join(", ")):""}${plan.minutes?" · ≈ "+plan.minutes+" min":""}</p>`:""}</div><div class="actions">${state.session||!plan.exercises.length?"":btn("Iniciar este treino","play","routine-start","primary")}${btn("Editar treino","","routine-edit")}${btn("Remover","","routine-remove","text-link")}</div></div>
      ${plan.exercises.length?`<ol class="routine-exercises">${plan.exercises.map((exercise,i)=>`<li><div class="exercise-row">${exerciseThumb(exercise)}<div class="exercise-row-content"><div class="spread"><span>${esc(exercise.name)}</span>${routineVolume(exercise)}</div>${exerciseDetails(exercise,i,selected)}</div></div></li>`).join("")}</ol>`:""}` :
      `<div class="spread routine-empty"><div><h3>${selectedName}</h3><p>Nenhum treino planejado.</p></div><div class="actions">${btn("Montar treino","plus","routine-edit","primary")}${btn("Usar sugestão","","routine-suggest")}</div></div>`}
    </div>
  </section>`;
}

function sessionPlan(session) {
  if(!session?.routine) return "";
  const planned=session.routine.exercises;
  const logs=new Map(session.exercises.map(exercise=>[exercise.planIndex,exercise]));
  const done=planned.filter((exercise,i)=>logs.has(i)&&(logs.get(i).sets??1)>=(exercise.sets??1)).length;
  return `<section class="session-plan" aria-label="Exercícios planejados">
    <div class="spread"><h3>${esc(session.routine.title)}</h3><span>${done}/${planned.length} exercícios concluídos</span></div>
    <ol class="routine-exercises">${planned.map((exercise,i)=>{
      const record=logs.get(i), sets=record?.sets??(record?1:0), target=exercise.sets??1;
      return `<li><div class="exercise-row">${exerciseThumb(exercise)}<div class="exercise-row-content">
        <div class="spread"><strong>${esc(exercise.name)}</strong>${routineVolume(exercise)}</div>
        <p class="details ${sets>=target?"routine-completed":""}">${sets} de ${target} ${target===1?"série registrada":"séries registradas"}</p>
        ${seriesList(record,i)}
        ${!record||record.series?.length<100?`<button type="button" class="btn" data-action="log-planned-set" data-plan-index="${i}" aria-label="Registrar série de ${esc(exercise.name)}">${sets>=target?"Adicionar série extra":"Registrar série"}</button>`:""}
        ${!record&&exercise.alternatives?.length?`<details class="routine-exercise-details"><summary>Alternativas</summary><form class="actions" data-form="session-alternative">
          <input name="index" type="hidden" value="${i}">${select("Alternativa","name",exercise.alternatives.map(item=>[item.name,item.name]))}
          <button class="btn" type="submit">Substituir exercício</button></form></details>`:""}
      </div></div></li>`;
    }).join("")}</ol>
  </section>`;
}

function seriesList(exercise,planIndex) {
  if(!exercise?.series?.length) return "";
  return `<ol class="set-list">${exercise.series.map((set,index)=>`<li><span>Série ${index+1} · ${[set.reps!=null?set.reps+" reps":"",set.load!=null?nf(set.load)+" kg":"",set.seconds!=null?clock(set.seconds):""].filter(Boolean).join(" · ")}</span>
    ${planIndex===undefined?"":`<button type="button" class="btn plain" data-action="remove-planned-set" data-plan-index="${planIndex}" data-set-id="${esc(set.id)}" aria-label="Remover série ${index+1} de ${esc(exercise.name)}">Remover</button>`}</li>`).join("")}</ol>`;
}

const calendarLabels={done:"Concluído",pending:"Previsto hoje",missed:"Perdido",planned:"Planejado",rest:"Descanso",unscheduled:"Sem agenda"};
const shortDate=day=>day.slice(8)+"/"+day.slice(5,7);
const utcDate=day=>new Date(day+"T12:00:00Z");
function calendarView() {
  const selected=calendarDay??today;
  const {days}=trainingCalendar(state,selected,calendarPeriod,today);
  const month=calendarPeriod==="month", first=days[0].day, last=days.at(-1).day;
  const title=month?new Intl.DateTimeFormat("pt-BR",{month:"long",year:"numeric",timeZone:"UTC"}).format(utcDate(first)):
    shortDate(first)+" a "+shortDate(last)+" de "+last.slice(0,4);
  const selectedDay=days.find(item=>item.day===selected);
  const sessions=state.workouts.filter(workout=>workout.day===selected);
  return `<section class="panel training-calendar" aria-labelledby="calendar-heading">
    <div class="spread"><h2 class="panel-title" id="calendar-heading">Calendário de treinos</h2>
      <div class="tabs" role="group" aria-label="Período"><button type="button" data-calendar-period="week" aria-pressed="${!month}">Semana</button><button type="button" data-calendar-period="month" aria-pressed="${month}">Mês</button></div>
    </div>
    <div class="spread calendar-controls"><button type="button" class="btn" data-calendar-shift="-1" aria-label="${month?"Mês anterior":"Semana anterior"}">←</button>
      <strong>${title}</strong><button type="button" class="btn" data-calendar-shift="1" aria-label="${month?"Próximo mês":"Próxima semana"}">→</button></div>
    <div class="calendar-grid">
      ${weekdays.map(([label,name])=>`<span class="calendar-weekday" title="${name}">${label}</span>`).join("")}
      ${Array.from({length:weekdayOf(first)-1},()=>'<span aria-hidden="true"></span>').join("")}
      ${days.map(({day,status})=>`<button type="button" class="calendar-day" data-calendar-day="${day}" data-status="${status}" ${day===today?'aria-current="date"':""} aria-pressed="${day===selected}" aria-label="${day.split("-").reverse().join("/")} · ${calendarLabels[status]}"><strong>${Number(day.slice(8))}</strong><small>${calendarLabels[status]}</small></button>`).join("")}
    </div>
    <ul class="calendar-legend" aria-label="Legenda">${Object.entries(calendarLabels).map(([key,label])=>`<li data-status="${key}">${label}</li>`).join("")}</ul>
    <div class="calendar-detail"><h3>${shortDate(selected)} · ${calendarLabels[selectedDay.status]}</h3>
      ${sessions.length?`<ul>${sessions.map(workout=>`<li>${esc(workout.routineTitle??"Treino avulso")} · ${exerciseCount(workout.exercises.length)} · ${clock(workout.active)} ativo</li>`).join("")}</ul>`:empty("Nenhuma sessão registrada para o dia.")}
      ${btn("Editar dias de treino","","schedule")}
    </div>
  </section>`;
}

function workoutPage() {
  const s=state.session, records=new Map();
  for(const w of state.workouts) for(const e of w.exercises) {
    const key=e.name.toLocaleLowerCase("pt-BR");
    const prev=records.get(key)??{name:e.name,load:null,reps:null,seconds:null};
    for(const metric of ["load","reps","seconds"]) if(e[metric]!=null && (prev[metric]===null||e[metric]>prev[metric])) prev[metric]=e[metric];
    records.set(key,prev);
  }
  const tabs=`<div class="spread training-bar"><div class="tabs training-tabs" role="group" aria-label="Aba de treinos">
    <button data-training-tab="routine" aria-pressed="${trainingView==="routine"}">Minha ficha</button><button data-training-tab="program" aria-pressed="${trainingView==="program"}">Sugestões personalizadas</button><button data-training-tab="calendar" aria-pressed="${trainingView==="calendar"}">Calendário</button>
  </div>${go("Sequência","sword","evolucao","text-link")}</div>`;
  const header=heading("Treinos","Planeje a semana e registre suas sessões.",
    s&&trainingView!=="routine"?btn("Voltar à sessão","clock","open-session","primary"):"")+tabs;
  if(trainingView==="program") return header+trainingProgram();
  if(trainingView==="calendar") return header+calendarView();
  const extraExercises=s?.exercises.filter(exercise=>exercise.planIndex===undefined)??[];
  return header+routinePanel()+`
  <div class="layout"><section class="panel" id="workout-session" tabindex="-1">${panelTitle("Sessão de treino",s?(s.running?"Em andamento":"Em descanso"):"Pronto para começar")}
    <div class="timer" id="timer">00:00:00</div><p class="details" id="times">Treino ativo 00:00:00 · Descanso 00:00:00</p>
    ${s?.restUntil?'<p class="rest-countdown" id="rest-countdown"></p>':""}
    <div class="actions">${s?btn(s.running?"Pausar":"Retomar",s.running?"clock":"play",s.running?"pause":"resume","primary")+btn("Adicionar exercício","plus","exercise")+btn("Finalizar","check","finish")+btn("Descartar","","discard","plain"):btn(state.routines?.[selectedRoutineDay()]?"Iniciar treino avulso":"Iniciar treino","play","start","primary")}</div>
    ${sessionPlan(s)}
    ${extraExercises.length?`<div class="rows">${extraExercises.map(x=>`<div class="row">${exerciseThumb(x)}<div class="row-content"><strong>${esc(x.name)}</strong><small>${exerciseText(x)}</small></div></div>`).join("")}</div>`:""}
    <p class="hint">A sessão vale XP com pelo menos 5 minutos de treino ativo e um exercício registrado. Use a pausa para contar o descanso.</p>
  </section><section class="panel">${panelTitle("Recordes pessoais")}<div class="rows">${records.size?[...records.values()].map(x=>`<div class="row"><div class="row-content"><strong>${esc(x.name)}</strong><small>${[x.load!==null?"Maior carga "+nf(x.load)+" kg":"",x.reps!==null?"Mais repetições "+x.reps:"",x.seconds!==null?"Maior duração "+clock(x.seconds):""].filter(Boolean).join(" · ")}</small></div></div>`).join(""):empty("Seus recordes aparecem após a primeira sessão.")}</div></section></div>
  <section class="panel below">${panelTitle("Histórico de treinos","As estimativas excluem o gasto em repouso.")}<div class="rows">${state.workouts.length?state.workouts.map(w=>`<details class="training-record"><summary>${timeDate(w.at)}${w.routineTitle?" · "+esc(w.routineTitle):""} · ${exerciseCount(w.exercises.length)} · ${clock(w.active+w.rest)} total</summary><p class="details">Ativo ${clock(w.active)} · Descanso ${clock(w.rest)}</p>${w.energy?`<p class="details">Gasto ativo estimado ≈ ${w.energy[0]}–${w.energy[1]} kcal. A faixa reflete a variação de intensidade e o gasto individual pode ficar fora dela.</p>`:""}<ul>${w.exercises.map(e=>`<li>${esc(e.name)} · ${exerciseText(e)}${seriesList(e)}</li>`).join("")}</ul></details>`).join(""):empty("Nenhuma sessão concluída.")}</div></section>`;
}
const questCategories={
  all:"Todas as categorias",daily:"Diárias",weekly:"Semanais",boss:"Chefe semanal",evolution:"Evolução",food:"Alimentação",explore:"Exploração",special:"Especiais",recovery:"Recuperação",long:"Longa duração"
};
const questStatuses={available:"Disponível",progress:"Em andamento",done:"Concluída",expired:"Expirada"};
function missionStatus(m) {
  if(m.status) return m.status;
  if(state.history.some(item=>item.key===m.key)) return "done";
  return m.value>0?"progress":"available";
}
function missionQuest(m) {
  const status=missionStatus(m);
  return `<article class="quest-row ${m.category==="boss"?"boss-feature":""}" data-status="${status}" data-difficulty="${m.difficulty}">
    ${tile(status==="done"?"check":m.icon,m.tone)}
    <div class="quest-content"><h3>${m.name}</h3><p>${m.description}</p>
      ${progress(m.value,m.total,m.name,m.tone)}
      <div class="spread"><small>${questCategories[m.category]} · ${m.value}/${m.total} · ${questStatuses[status]}${m.endDay?" · até "+shortDate(m.endDay):""}</small>${m.title?`<small>Título · ${m.title}</small>`:""}</div>
    </div>
    <div class="quest-reward"><strong>+${m.xp} XP</strong><small class="quest-difficulty">${m.difficulty}</small></div>
  </article>`;
}
function challengeControls(missions) {
  const active=(state.challenges??[]).find(entry=>shift(entry.from,entry.duration-1)>=today);
  if(!active) return challengeLengths.map(duration=>`<button type="button" class="btn" data-action="challenge-enroll" data-duration="${duration}">Iniciar desafio de ${duration} dias</button>`).join("");
  const mission=missions.find(m=>m.key==="quest/balance-"+active.duration+"@"+active.from);
  const end=shift(active.from,active.duration-1);
  return `<span class="challenge-state">${active.duration} dias · ${mission?.status==="done"?"Concluído":"Ativo"} · até ${end.slice(8)}/${end.slice(5,7)}</span>`;
}
function missionsPage() {
  const legacy=[...missionList(state,today).map(m=>({...m,category:m.icon==="moon"?"recovery":m.icon==="apple"?"food":"daily",difficulty:"Fácil"})),
    ...missionList(state,today,true).map(m=>({...m,category:"weekly",difficulty:"Médio"}))];
  const all=[...legacy,...questList(state,today)].sort((a,b)=>Number(b.category==="boss")-Number(a.category==="boss"));
  const filtered=all.filter(m=>(missionCategory==="all"||m.category===missionCategory)&&(questFilter==="all"||missionStatus(m)===questFilter));
  const loggedWater=state.hydration?.includes(today);
  return heading("Livro de missões","Ganhe XP com objetivos de treino, alimentação e recuperação.",
    (loggedWater?'<span class="challenge-state">Hidratação registrada</span>':btn("Registrar hidratação","drop","hydrate"))+
    btn("Registrar recuperação","moon","rest","primary"))+`
  <section class="panel">
    <div class="spread quest-filters">
      <div class="tabs quest-status" role="group" aria-label="Estado da missão">${[["all","Todas"],["available","Disponíveis"],["progress","Em andamento"],["done","Concluídas"],["expired","Expiradas"]].map(([key,label])=>`<button type="button" data-quest-filter="${key}" aria-pressed="${key===questFilter}">${label}</button>`).join("")}</div>
      ${select("Categoria","questCategory",Object.entries(questCategories),missionCategory)}
    </div>
    ${missionCategory==="special"||missionCategory==="all"?`<details class="quest-challenges" ${missionCategory==="special"?"open":""}>
      <summary>Desafios de 7, 14 e 30 dias</summary>
      <p class="hint">Alimentação, treino ou recuperação registrados podem contar no desafio.</p>
      <div class="actions">${challengeControls(all)}</div>
    </details>`:""}
    <div class="quest-list">${filtered.length?filtered.map(missionQuest).join(""):empty("Nenhuma missão para estes filtros.")}</div>
  </section>`;
}
function achievementsPage() {
  return heading("Conquistas",`${Object.keys(state.unlocked).length} de ${badges.length} medalhas desbloqueadas.`)+`<div class="badge-grid">${badges.map(badge=>badgeCard(badge)).join("")}</div>`;
}
function rewardsPage() {
  return heading("Recompensas","Equipe cosméticos no perfil e consulte a origem do seu XP.",go("Personalizar perfil","user","perfil","primary"))+`<div class="layout">
  <section class="panel">${panelTitle("Histórico de XP")}<div class="rows">${state.history.length?state.history.map(x=>`<div class="row">${tile("bolt","green")}<div class="row-content"><strong>${esc(x.label)}</strong><small>${timeDate(x.at)}</small></div><span class="reward">+${x.xp} XP</span></div>`).join(""):empty("As recompensas em XP vão aparecer aqui.")}</div></section>
  <section class="panel">${panelTitle("Coleção de cosméticos")}<div class="rows">${state.titles.map(x=>`<div class="row">${tile("shield","purple")}<div class="row-content"><strong>${esc(x)}</strong><small>Título ${state.profile.title===x?"equipado":"disponível"}</small></div></div>`).join("")}</div><p class="hint">Avatares desbloqueados</p><div class="actions">${state.avatars.map(x=>`<span class="avatar" title="${x==="retrato"?"Iniciais":esc(x)}">${avatar(x)}</span>`).join("")}</div><p class="hint">Moldura Aura de ferro · ${state.unlocked["iron-week"]?"Desbloqueada":"Complete Semana de Ferro"}</p></section></div>`;
}
const input=(label,name,attributes="")=>`<label class="field">${label}<input name="${name}" ${attributes}></label>`;
const select=(label,name,options,current="")=>`<label class="field">${label}<select name="${name}">${options.map(([value,text])=>`<option value="${esc(value)}" ${value===current?"selected":""}>${esc(text)}</option>`).join("")}</select></label>`;
const submit=label=>`<div class="form-actions"><button class="btn primary" type="submit">${label}</button></div>`;
function accountButtons() {
  return btn("Entrar","","login","plain")+btn("Criar conta","","signup","primary");
}
const appearanceLabels={skin:"Tom de pele",hair:"Cabelo",hairColor:"Cor do cabelo"};
function appearanceFields(appearance) {
  return Object.entries(appearanceOptions).map(([key,options])=>
    select(appearanceLabels[key],key,options.map(({id,name})=>[id,name]),appearance[key])
  ).join("");
}

function gearCard(item,level,equipment) {
  const equipped=equipment[item.slot]===item.id;
  const locked=level<item.level;
  const isDefault=defaultEquipment[item.slot]===item.id;
  const action=equipped&&!isDefault?"Remover":"Equipar";
  const status=locked?"Nível "+item.level:equipped?"Equipado":"Disponível";
  const rarity={Comum:"common",Rara:"rare","Épica":"epic","Lendária":"legendary"}[item.rarity];
  return `<article class="gear-card ${equipped?"equipped":locked?"locked":""}" data-cosmetic="${item.id}">
    <div class="gear-art">${itemArt(item)}</div>
    <div class="gear-meta"><span data-rarity="${rarity}">${item.rarity}</span><span>${status}</span></div>
    <h3 class="gear-name">${item.name}</h3>
    ${item.description?`<p class="hint">${item.description}</p>`:""}
    ${locked||equipped&&isDefault?`<span class="gear-state">${locked?"Desbloqueie ao subir de nível":"Item inicial"}</span>`:`<button type="button" class="btn gear-button" data-action="gear" data-slot="${item.slot}" data-gear="${equipped?"":item.id}" aria-label="${action} ${item.name}">${action}</button>`}
  </article>`;
}

function wardrobePage() {
  const player=levelInfo(state.xp);
  const {appearance,equipment}=characterOf(state.profile);
  const count=unlockedCosmetics(player.level).length;
  const visible=gearFilter==="all"?cosmetics:cosmetics.filter(item=>item.slot===gearFilter);
  const filters=[["all","Todos"],...Object.entries(slots)];
  return heading("Inventário","Equipe os itens que você desbloqueia com XP.",go("Visitar a Forja","anvil","forja"))+`
    <div class="wardrobe-layout">
      <section class="avatar-console panel">
        ${panelTitle(esc(state.profile.name),"Nível "+player.level+" · "+player.rank)}
        ${avatarStage()}
        <dl class="equipment-list">${Object.entries(slots).map(([slot,label])=>`<div><dt>${label}</dt><dd>${cosmeticById(equipment[slot])?.name??"Vazio"}</dd></div>`).join("")}</dl>
        <details class="appearance-editor"><summary>Editar aparência</summary>
          <form data-form="appearance" data-appearance-form><div class="field-grid">${appearanceFields(appearance)}</div>${submit("Salvar aparência")}</form>
        </details>
      </section>
      <section class="inventory-panel" aria-labelledby="inventory-heading">
        <div class="spread inventory-head"><h2 class="panel-title" id="inventory-heading">Coleção</h2><span class="inventory-count">${count} de ${cosmetics.length} itens</span></div>
        <div class="tabs inventory-filters" role="group" aria-label="Filtrar coleção">${filters.map(([id,label])=>`<button type="button" data-gear-filter="${id}" aria-pressed="${gearFilter===id}">${label}</button>`).join("")}</div>
        <div class="gear-grid">${visible.map(item=>gearCard(item,player.level,equipment)).join("")}</div>
      </section>
    </div>`;
}

function forgePage() {
  const balance=walletBalance(state), {stage}=trainingStatus(state,today);
  return heading("Forja","Use as moedas da guilda para personalizar sua espada.",go("Ver inventário","shirt","armario"))+`<div class="forge-layout">
    <section class="panel forge-wallet">
      ${panelTitle("Bolsa da guilda")}
      <p class="wallet-balance">${icon("coin")} <strong>${nf(balance)}</strong> moedas</p>
      <p class="hint">As recompensas de XP também rendem moedas virtuais.</p>
      ${swordDisplay(stage)}
      <h3>Transações recentes</h3>
      ${state.coinHistory?.length?`<ul class="forge-ledger">${state.coinHistory.slice(0,12).map(entry=>`<li><div><strong>${esc(entry.label)}</strong><small>${timeDate(entry.at)}</small></div><span>${entry.amount>0?"+":""}${nf(entry.amount)}</span></li>`).join("")}</ul>`:empty("Nenhuma transação registrada.")}
    </section>
    <section aria-labelledby="forge-catalog">
      <h2 class="panel-title" id="forge-catalog">Oficina da espada</h2>
      <div class="gear-grid">${shopItems.map(item=>{
        const owned=state.forgeOwned?.includes(item.id), equipped=state.forgeEquipped?.[item.slot]===item.id, affordable=balance>=item.cost;
        const action=owned?(equipped?"Retirar":"Equipar"):affordable?`Comprar por ${item.cost} moedas`:`${item.cost} moedas necessárias`;
        const preview=item.slot==="sword"?{sword:item.style,aura:""}:{sword:"steel",aura:item.style};
        return `<article class="gear-card ${equipped?"equipped":""}" data-forge-item="${item.id}">
          <div class="gear-art">${swordDisplay(stage,preview)}</div>
          <div class="gear-meta"><span data-rarity="${item.rarity==="Rara"?"rare":"epic"}">${item.rarity}</span><span>${equipped?"Equipado":owned?"Na coleção":item.slot==="sword"?"Lâmina":"Aura"}</span></div>
          <h3 class="gear-name">${item.name}</h3><p class="hint">${item.description}</p>
          <button type="button" class="btn gear-button" data-action="${owned?"forge-equip":"forge-buy"}" data-item="${equipped?"":item.id}" data-slot="${item.slot}" aria-label="${action} · ${item.name}" ${!owned&&!affordable?"disabled":""}>${action}</button>
        </article>`;
      }).join("")}</div>
    </section>
  </div>`;
}

function onboarding() {
  const importOption=legacyReady
    ? btn("Vincular diário do ChatGPT","","link")
    : '<a class="btn" href="/signin-with-chatgpt?return_to=/%23perfil" target="_top">Conectar diário anterior</a>';
  const standalone=document.documentElement.hasAttribute("data-standalone");
  return heading("Criar personagem","Escolha a aparência inicial. Você pode mudá-la no inventário.")+`
    <div class="creator-layout">
      <section class="avatar-console panel" aria-label="Prévia do personagem">${avatarStage(true)}</section>
      <section class="creator-form panel">
        ${panelTitle("Aparência inicial")}
        <form data-form="enroll" data-appearance-form>
          ${input("Nome do jogador","name",'required maxlength="40" autocomplete="nickname"')}
          <div class="field-grid">${appearanceFields(defaultAppearance)}</div>
          ${submit("Criar personagem")}
        </form>
      </section>
    </div>
    ${standalone?`<section class="panel below profile-form">${panelTitle("Conta")}<div class="actions">${btn("Sair da conta","","logout","plain")}</div></section>`:`<section class="panel below profile-form">${panelTitle("Já tinha um diário?")}
      <p class="hint">Se você usava a GGsaude com o ChatGPT, confirme o acesso à conta anterior para continuar do mesmo ponto.</p>
      <div class="actions">${importOption}${btn("Sair da conta","","logout","plain")}</div>
    </section>`}`;
}
function profilePage() {
  const p=state.profile;
  return heading("Meu perfil","Personalize seu título, ícone de perfil e meta alimentar.",go("Editar personagem","shirt","armario"))+`<section class="panel profile-form">${panelTitle("Personagem")}
    <div class="row below"><span class="avatar ${p.frame==="Aura de ferro"?"iron-frame":""}">${avatar(p.avatar)}</span><div class="row-content"><strong>${esc(p.name)}</strong><small>Nível ${levelInfo(state.xp).level} · ${levelInfo(state.xp).rank} · ${nf(state.xp)} XP acumulados</small></div></div>
    <form data-form="profile" class="below"><div class="field-grid">
    ${input("Nome do jogador","name",`required maxlength="40" value="${esc(p.name)}"`)}
    ${input("Meta diária em kcal (opcional)","target",`type="number" step="1" min="1" max="9999" value="${p.target??""}"`)}
    ${select("Ícone de perfil","avatar",state.avatars.map(x=>[x,x==="retrato"?"Iniciais do nome":x]),p.avatar)}
    ${select("Título","title",state.titles.map(x=>[x,x]),p.title)}
    ${select("Moldura","frame",["Padrão",...(state.unlocked["iron-week"]?["Aura de ferro"]:[])].map(x=>[x,x]),p.frame??"Padrão")}</div>${submit("Salvar perfil")}</form>
    </section><section class="panel below profile-form">${panelTitle("Conta")}<p class="hint">${demo?"Crie uma conta para salvar seu próprio diário.":esc(account.email)}</p>
    <div class="actions">${demo?accountButtons():btn("Sair da conta","","logout")}</div></section>`;
}


const views={inicio:dashboard,alimentacao:foodPage,treinos:workoutPage,armario:wardrobePage,forja:forgePage,evolucao:progressionPage,missoes:missionsPage,conquistas:achievementsPage,recompensas:rewardsPage,perfil:profilePage};
function render() {
  today=dayKey(Date.now(),state.timeZone);
  nav();
  main.innerHTML=account && demo ? onboarding() : views[page]();
  paintSprites(main);
  tick();
}
function appearanceFrom(form) {
  const values=new FormData(form);
  return Object.fromEntries(Object.keys(appearanceOptions).map(key=>[key,values.get(key)]));
}
function paintSprites(container) {
  const character=characterOf(state.profile);
  container.querySelectorAll("canvas[data-avatar]").forEach(canvas=>drawAvatar(canvas,character));
  container.querySelectorAll("canvas[data-creator-avatar]").forEach(canvas=>drawAvatar(canvas,{
    appearance:defaultAppearance,equipment:defaultEquipment
  }));
  container.querySelectorAll("canvas[data-item]").forEach(canvas=>drawItem(canvas,cosmeticById(canvas.dataset.item)));
  container.querySelectorAll("canvas[data-flame]").forEach(canvas=>drawFlame(canvas,{stage:canvas.dataset.stage,style:canvas.dataset.style}));
}
function tick() {
  const timer=document.querySelector("#timer");
  if(!timer||!state.session) return;
  const {active,rest}=duration(state.session,Date.now());
  timer.textContent=clock(active+rest);
  document.querySelector("#times").textContent=`Treino ativo ${clock(active)} · Descanso ${clock(rest)}`;
  const countdown=document.querySelector("#rest-countdown");
  if(countdown) {
    const remaining=Math.max(0,Math.ceil((state.session.restUntil-Date.now())/1000));
    countdown.textContent=remaining?`Descanso recomendado · ${clock(remaining)}`:"Descanso concluído. Retome quando estiver pronto.";
  }
}
function notice(message, level=false) {
  const toast=document.querySelector("#toast");
  toast.className=level?"level":"";
  toast.textContent=message;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.textContent="",6900);
}
function modal(title,body,{routine=false}={}) {
  dialog.classList.toggle("routine-dialog",routine);
  dialog.innerHTML=`<div class="spread dialog-head"><h2 class="panel-title" id="dialog-title">${title}</h2><button type="button" aria-label="Fechar" class="icon-button" data-action="close">${icon("close")}</button></div>${body}`;
  paintSprites(dialog);
  if(!dialog.open) dialog.showModal();
  dialog.querySelector("form input:not([type=hidden],[readonly]), .recovery-code input")?.focus();
}
function foodForm() {
  modal("Registrar refeição",`<form data-form="food"><p class="hint">Use o rótulo ou sua referência. Informe os valores para a quantidade que você consumiu.</p><div class="field-grid">
    ${input("Alimento","name",'required maxlength="90" autocomplete="off"')}
    ${select("Refeição","meal",meals.map(x=>[x,x]))}
    ${input("Quantidade consumida","quantity",'type="number" required min=".1" max="9999" step=".1"')}
    ${select("Unidade","unit",[["g","Gramas"],["mL","Mililitros"],["porção","Porções"]])}
    ${input("Calorias da quantidade (kcal)","kcal",'type="number" required min="0" max="5000" step=".1"')}
    ${input("Proteínas (g, opcional)","protein",'type="number" min="0" max="600" step=".1"')}
    ${input("Carboidratos (g, opcional)","carbs",'type="number" min="0" max="1250" step=".1"')}
    ${input("Gorduras (g, opcional)","fat",'type="number" min="0" max="550" step=".1"')}
    </div><label class="check-field"><input type="checkbox" name="estimated" checked> Valores aproximados</label>${submit("Salvar refeição")}</form>`);
}
function routineEditRow(exercise={}) {
  return `<div class="routine-edit-row">
    ${input("Exercício","exerciseName",`required maxlength="75" value="${esc(exercise.name)}"`)}
    ${input("Séries","sets",`type="number" min="1" max="100" value="${exercise.reps==null?"":exercise.sets}"`)}
    ${input("Repetições","reps",`type="number" min="1" max="1000" value="${exercise.reps??""}"`)}
    <button type="button" class="icon-button" data-action="routine-row-remove" aria-label="Remover exercício">${icon("close")}</button>
  </div>`;
}
function updateRoutineEditor(form) {
  const rows=[...form.querySelectorAll(".routine-edit-row")];
  rows.forEach((row,i)=>{
    const remove=row.querySelector("[data-action=routine-row-remove]");
    remove.disabled=rows.length===1;
    remove.setAttribute("aria-label","Remover exercício "+(i+1));
  });
  form.querySelector("[data-action=routine-row-add]").disabled=rows.length>=12;
}
function routineEditor() {
  const day=selectedRoutineDay();
  const plan=state.routines?.[day];
  modal((plan?"Editar treino de ":"Montar treino de ")+weekdays[day-1][1].toLocaleLowerCase("pt-BR"),`<form class="routine-edit-form" data-form="routine-save">
    <input type="hidden" name="day" value="${day}">
    ${input("Nome do treino","title",`required maxlength="60" value="${esc(plan?.title)}" placeholder="Ex.: costas e bíceps"`)}
    <p class="hint">Séries e repetições são opcionais. Se informar uma delas, preencha as duas.</p>
    <div class="routine-edit-list">${(plan?.exercises??[{}]).map(routineEditRow).join("")}</div>
    <p class="routine-edit-error" data-routine-error role="alert"></p>
    <div class="actions routine-edit-actions">${btn("Adicionar exercício","plus","routine-row-add")}<button type="submit" class="btn primary">Salvar treino</button></div>
  </form>`,{routine:true});
  updateRoutineEditor(dialog.querySelector("form"));
}
function removeRoutine() {
  const day=selectedRoutineDay();
  const routine=state.routines?.[day];
  if(!routine) return;
  modal("Remover treino?",`<form data-form="routine-delete"><input type="hidden" name="day" value="${day}">
    <p class="hint">${esc(routine.title)} será retirado da rotina de ${weekdays[day-1][1].toLocaleLowerCase("pt-BR")}.</p>
    ${submit("Remover treino")}
  </form>`);
}
function exerciseForm() {
  modal("Adicionar exercício",`<form data-form="exercise"><p class="hint">Preencha séries e repetições ou informe a duração do exercício. A carga é opcional.</p><div class="field-grid">
    ${input("Exercício","name",'required maxlength="75"')}
    ${input("Séries","sets",'type="number" min="1" max="100"')}
    ${input("Repetições por série","reps",'type="number" min="1" max="1000"')}
    ${input("Carga (kg)","load",'type="number" min="0" max="2000" step=".1"')}
    ${input("Duração (segundos)","seconds",'type="number" min="1" max="21600"')}
    </div>${submit("Adicionar à sessão")}</form>`);
}
function plannedSetForm(planIndex) {
  const session=state.session;
  const exercise=session?.routine?.exercises[planIndex];
  if(!exercise) return;
  const sets=session.exercises.find(item=>item.planIndex===planIndex)?.series??[];
  const last=sets.at(-1);
  const suggestedSeconds=exercise.seconds?Math.ceil(exercise.seconds/(exercise.sets??1)):"";
  modal("Registrar série",`<form data-form="log-set">
    <p class="hint">${esc(exercise.name)} · Série ${sets.length+1}. Registre o que você fez.</p>
    <input type="hidden" name="planIndex" value="${planIndex}"><div class="field-grid">
    ${input("Repetições","reps",`type="number" min="1" max="1000" value="${last?.reps??exercise.reps??""}"`)}
    ${input("Carga (kg, opcional)","load",`type="number" min="0" max="2000" step=".1" value="${last?.load??""}"`)}
    ${input("Duração (segundos)","seconds",`type="number" min="1" max="21600" value="${last?.seconds??suggestedSeconds}"`)}
    </div>${exercise.restSeconds?`<label class="check-field"><input type="checkbox" name="startRest" ${session.running?"checked":""}> Iniciar descanso recomendado de ${exercise.restSeconds} s</label>`:""}
    <p class="routine-edit-error" data-routine-error role="alert"></p>
    ${submit("Salvar série")}</form>`);
}
function finishForm() {
  if (!state.session?.exercises.length) {
    notice("Adicione pelo menos um exercício antes de finalizar.");
    return;
  }
  modal("Finalizar treino",`<form data-form="finish"><p class="hint">Para estimar o gasto ativo, informe peso e o tipo de sessão. A faixa cobre a variação de intensidade da categoria.</p><div class="field-grid">
    ${input("Peso corporal (kg, opcional)","weight",'type="number" min="30" max="400" step=".1"')}
    ${select("Modalidade (opcional)","modality",[["","Selecionar"],...modalities.map(({id,name})=>[id,name])])}
    ${select("Tipo da sessão","intensity",[["","Sem estimativa"],["strength","Musculação"],["circuit","Circuito com peso corporal"]])}
    </div><p class="hint">Referência <a href="https://pacompendium.com/conditioning-exercise/" target="_blank" rel="noopener noreferrer">Compêndio de Atividades Físicas</a></p>${submit("Salvar treino")}</form>`);
}
const emailField = () => input("E-mail","email",'type="email" required maxlength="254" autocomplete="username"');
function accountModal(kind) {
  if(kind==="login") {
    modal("Entrar na GGsaude",`<form class="account-form" data-account-form="login">
      ${emailField()}${input("Senha","password",'type="password" required maxlength="256" autocomplete="current-password"')}
      ${submit("Entrar")}</form><div class="actions below">${btn("Criar conta","","signup","plain")}${btn("Usar código de recuperação","","recover","plain")}</div>`);
  } else if(kind==="signup") {
    modal("Criar conta",`<form class="account-form" data-account-form="signup">
      ${emailField()}${input("Senha","password",'type="password" required minlength="15" maxlength="256" autocomplete="new-password" aria-describedby="password-hint"')}
      <p class="hint" id="password-hint">Use uma senha de pelo menos 15 caracteres. Ao criar a conta, você receberá um código para recuperar seu acesso.</p>
      ${submit("Criar conta")}</form><div class="actions below">${btn("Já tenho uma conta","","login","plain")}</div>`);
  } else {
    modal("Recuperar acesso",`<form class="account-form" data-account-form="recover">
      ${emailField()}${input("Código de recuperação","recoveryCode",'required maxlength="100" autocomplete="off" spellcheck="false"')}
      ${input("Nova senha","password",'type="password" required minlength="15" maxlength="256" autocomplete="new-password" aria-describedby="new-password-hint"')}
      <p class="hint" id="new-password-hint">Use o código que você guardou e escolha uma senha de pelo menos 15 caracteres.</p>${submit("Redefinir senha")}</form>
      <div class="actions below">${btn("Voltar ao login","","login","plain")}</div>`);
  }
}
function showRecoveryCode(code, next) {
  modal("Guarde seu código de recuperação",`<p class="hint">Copie este código e guarde-o em um local seguro. Ele aparece uma única vez e permite recuperar o acesso se você esquecer a senha.</p>
    <label class="field recovery-code">Código de recuperação<input type="text" readonly spellcheck="false" autocomplete="off" value="${esc(code)}"></label>
    <div class="actions below">${btn(next==="login"?"Ir para o login":"Continuar","",next,"primary")}</div>`);
}
async function load({quiet=true}={}) {
  try {
    const result=await fetch("/api/player",{cache:"no-store"});
    if(!result.ok) throw new Error("Não foi possível carregar seu diário.");
    const data=await result.json();
    const previousEmail=account?.email;
    const wasSignedIn=account!==null;
    account=data.auth?{email:data.email}:null;
    if(previousEmail!==account?.email) {
      programDraft=null;
      trainingView="routine";
      routineDay=null;
      calendarDay=null;
      exerciseMetric="";
    }
    legacyReady=data.legacyReady===true;
    if(data.player) {
      state=data.player;
      demo=false;
    } else if(wasSignedIn || account) {
      state=demoPlayer(Date.now());
      demo=true;
    }
    render();
  } catch(error) {
    if(!quiet) throw error;
  } finally {
    ready=true;
  }
}
async function accountAction(kind, data, source) {
  if(busy) return;
  const trigger=source?.querySelector?.('button[type="submit"]')??source;
  const status=dialog.open ? (dialog.querySelector("[data-auth-error]") ?? document.createElement("p")) : null;
  if(status && !status.isConnected) {
    status.dataset.authError="";
    status.className="hint account-error";
    status.setAttribute("role","alert");
    dialog.querySelector("form")?.append(status);
  }
  if(status) status.textContent="";
  busy=true;
  if(trigger) trigger.disabled=true;
  try {
    const result=await fetch("/api/account/"+kind,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
    const response=await result.json();
    if(!result.ok) throw new Error(response.error||"Não foi possível acessar a conta.");
    await load({quiet:false});
    if(response.recoveryCode) {
      showRecoveryCode(response.recoveryCode,kind==="recover"?"login":"close");
    } else if(dialog.open) {
      dialog.close();
    }
    if(kind==="logout") {
      unread=false;
      location.hash="#inicio";
      notice("Você saiu da sua conta.");
    } else if(kind==="link") {
      location.hash="#inicio";
      notice("Seu diário anterior foi vinculado.");
    } else if(kind==="login") {
      location.hash="#inicio";
      notice("Você entrou na GGsaude.");
    }
  } catch(error) {
    if(status?.isConnected) status.textContent=error.message;
    else notice(error.message);
  } finally {
    busy=false;
    if(trigger) trigger.disabled=false;
  }
}
async function mutate(kind, payload={}, source) {
  if(busy) return;
  if(!ready && kind==="enroll") return;
  const before=state, action={...payload,type:kind,id:crypto.randomUUID()};
  const routineError=source?.querySelector("[data-routine-error]");
  if(routineError) routineError.textContent="";
  busy=true;
  const trigger=source?.querySelector?.('button[type="submit"]')??(source?.matches?.("button")?source:null);
  if(trigger) trigger.disabled=true;
  try {
    if(demo&&kind!=="enroll") {
      state=applyAction(state,action);
    } else {
      const result=await fetch("/api/player",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(action)});
      const data=await result.json();
      if(!result.ok) throw new Error(data.error||"Não foi possível salvar.");
      state=data.player;
      if(kind==="enroll") {demo=false; location.hash="#inicio";}
    }
    if(kind==="program-save") {
      programDraft=null;
      trainingView="routine";
      routineDay=payload.startDay??(payload.config.days.includes(weekdayOf(today))?weekdayOf(today):payload.config.days[0]);
    }
    const gained=state.xp-before.xp;
    const previousLevel=levelInfo(before.xp).level;
    const currentLevel=levelInfo(state.xp).level;
    const raised=currentLevel>previousLevel;
    const newItems=raised?unlockedCosmetics(currentLevel).filter(item=>item.level>previousLevel):[];
    const newMission=state.history.find(x=>x.label.startsWith("Missão")&&!before.history.some(old=>old.key===x.key));
    const newBadge=badges.find(x=>state.unlocked[x.id]&&!before.unlocked[x.id]);
    const currentDay=dayKey(Date.now(),state.timeZone);
    const flame=kind==="finish"?trainingStatus(state,currentDay).stage:null;
    const evolved=flame&&flame.threshold>trainingStatus(before,currentDay).stage.threshold;
    if(gained>0||newBadge) unread=true;
    if(dialog.open) dialog.close();
    render();
    if(kind==="enroll") {
      notice("Personagem criado. Seu diário está pronto.");
      scheduleForm();
    }
    else if(newItems.length) showUnlock(currentLevel,newItems);
    else if(evolved) notice("Sua espada evoluiu para "+flame.name+"!"+(gained>0?" +"+gained+" XP":""),true);
    else if(raised) notice(`Você subiu para o nível ${levelInfo(state.xp).level}! +${gained} XP${newMission?" · "+newMission.label:""}`,true);
    else if(newMission||newBadge||gained>0) notice([gained>0?"+"+gained+" XP":"",newMission?.label,newBadge?.name].filter(Boolean).join(" · "));
    else notice(({equip:payload.item?"Item equipado":"Equipamento atualizado",appearance:"Aparência atualizada",food:"Refeição registrada",start:"Cronômetro iniciado",pause:"Descanso iniciado",resume:"Treino retomado",finish:"Sessão salva",exercise:"Exercício adicionado",discard:"Sessão descartada",rest:"Recuperação registrada",profile:"Perfil atualizado","routine-save":"Treino salvo na rotina","routine-delete":"Treino removido da rotina","program-save":payload.startDay?"Ficha salva e treino iniciado":"Ficha semanal salva","program-alternative":"Exercício substituído","session-alternative":"Exercício substituído","log-set":"Série registrada","remove-set":"Série removida","schedule":"Dias de treino salvos",hydrate:"Hidratação registrada","flame-style":"Visual da espada equipado","challenge-enroll":"Desafio iniciado","forge-buy":"Item adicionado à coleção","forge-equip":payload.item?"Item equipado":"Item retirado","measure":"Medidas registradas"})[kind]||"Registro salvo");
    if((kind==="start" && payload.day!==undefined) || (kind==="program-save" && payload.startDay)) {
      main.querySelector("#workout-session")?.focus();
    } else if(kind==="program-save" || kind==="program-alternative" || kind==="routine-save" || kind==="routine-delete") {
      main.querySelector('[data-routine-day="'+selectedRoutineDay()+'"]')?.focus();
    } else if(["log-set","remove-set","session-alternative"].includes(kind)) {
      main.querySelector('[data-action="log-planned-set"][data-plan-index="'+(payload.planIndex??payload.index)+'"]')?.focus();
    } else if(kind==="appearance") {
      const editor=main.querySelector(".appearance-editor");
      if(editor) {
        editor.open=true;
        editor.querySelector("summary").focus();
      }
    } else if(kind==="equip" && source?.closest("[data-cosmetic]")) {
      const item=source.closest("[data-cosmetic]").dataset.cosmetic;
      main.querySelector('[data-cosmetic="'+item+'"] button')?.focus();
    } else if(kind.startsWith("forge-") && source?.closest("[data-forge-item]")) {
      const item=source.closest("[data-forge-item]").dataset.forgeItem;
      main.querySelector('[data-forge-item="'+item+'"] button')?.focus();
    }
  } catch(error) {
    const message=error.message || "Não foi possível salvar.";
    if(routineError?.isConnected) routineError.textContent=message;
    else notice(message);
  }
  finally {busy=false; if(trigger) trigger.disabled=false;}
}
function showUnlock(level,items) {
  const cards=items.map(item=>`<div class="unlock-item">${itemArt(item)}<div><strong>${item.name}</strong><small>${item.rarity}</small></div></div>`).join("");
  modal("Nível "+level+" alcançado",`<div class="unlock-items">${cards}</div><div class="actions">${btn("Ver no inventário","shirt","open-wardrobe","primary")}${btn("Continuar","","close","plain")}</div>`);
}
function closeMenu() {
  document.querySelector(".sidebar").classList.remove("open");
  document.querySelector("#nav-scrim").hidden=true;
  document.querySelector("#menu").setAttribute("aria-expanded","false");
}
document.addEventListener("click",event=>{
  const element=event.target.closest("button,a");
  if(!element) return;
  if(element.id==="menu") {
    const open=document.querySelector(".sidebar").classList.toggle("open");
    element.setAttribute("aria-expanded",String(open));
    document.querySelector("#nav-scrim").hidden=!open;
    if(open) document.querySelector(".nav-item[aria-current=\"page\"]")?.focus();
  } else if(element.id==="nav-scrim") {
    closeMenu();
    document.querySelector("#menu").focus();
  } else if(element.dataset.page) {
    if(element.dataset.page==="recompensas"){unread=false;nav();}
    location.hash=element.dataset.page;
  } else if(element.dataset.period) {
    period=Number(element.dataset.period);render();
    main.querySelector('[data-period="'+period+'"]')?.focus();
  } else if(element.dataset.metric) {
    chartMetric=element.dataset.metric;render();
    main.querySelector('[data-metric="'+chartMetric+'"]')?.focus();
  } else if(element.dataset.gearFilter) {
    gearFilter=element.dataset.gearFilter;render();
    main.querySelector('[data-gear-filter="'+gearFilter+'"]')?.focus();
  } else if(element.dataset.trainingTab) {
    trainingView=element.dataset.trainingTab;
    render();
    main.querySelector('[data-training-tab="'+trainingView+'"]')?.focus();
  } else if(element.dataset.routineDay) {
    routineDay=Number(element.dataset.routineDay);
    render();
    main.querySelector('[data-routine-day="'+routineDay+'"]')?.focus();
  } else if(element.dataset.calendarPeriod || element.dataset.calendarDay || element.dataset.calendarShift) {
    if(element.dataset.calendarPeriod) calendarPeriod=element.dataset.calendarPeriod;
    if(element.dataset.calendarDay) calendarDay=element.dataset.calendarDay;
    const direction=Number(element.dataset.calendarShift);
    if(direction) {
      const day=calendarDay??today;
      if(calendarPeriod==="month") {
        const date=utcDate(day.slice(0,7)+"-01");
        date.setUTCMonth(date.getUTCMonth()+direction);
        calendarDay=date.toISOString().slice(0,10);
      } else calendarDay=shift(day,7*direction);
    }
    const selector=["calendar-period","calendar-day","calendar-shift"].find(key=>element.hasAttribute("data-"+key));
    render();
    main.querySelector('[data-'+selector+'="'+element.getAttribute("data-"+selector)+'"]')?.focus();
  } else if(element.dataset.questFilter) {
    questFilter=element.dataset.questFilter;
    render();
    main.querySelector('[data-quest-filter="'+questFilter+'"]')?.focus();
  } else if(element.dataset.history) {
    showHistory=element.dataset.history;render();
    main.querySelector('[data-history="'+showHistory+'"]')?.focus();
  } else if(element.dataset.action) {
    const command=element.dataset.action;
    if(command==="food") foodForm();
    else if(command==="exercise-guide") showExerciseGuide(element.dataset.exerciseId);
    else if(command==="exercise") exerciseForm();
    else if(command==="log-planned-set") plannedSetForm(Number(element.dataset.planIndex));
    else if(command==="remove-planned-set") mutate("remove-set",{planIndex:Number(element.dataset.planIndex),setId:element.dataset.setId},element);
    else if(command==="forge-buy") mutate(command,{item:element.dataset.item},element);
    else if(command==="forge-equip") mutate(command,{item:element.dataset.item,slot:element.dataset.slot},element);
    else if(command==="routine-edit") routineEditor();
    else if(command==="schedule") scheduleForm();
    else if(command==="open-calendar") {
      trainingView="calendar";
      location.hash="#treinos";
    }
    else if(command==="open-session") {
      trainingView="routine";
      if(page==="treinos") {
        render();
        const session=document.querySelector("#workout-session");
        session?.focus();
        session?.scrollIntoView({block:"start"});
      } else location.hash="#treinos";
    }
    else if(command==="challenge-enroll") mutate(command,{duration:Number(element.dataset.duration)},element);
    else if(command==="routine-suggest") {
      trainingView="program";
      render();
      main.querySelector('#training-program select')?.focus();
    }
    else if(command==="routine-start") mutate("start",{day:selectedRoutineDay()},element);
    else if(command==="routine-remove") removeRoutine();
    else if(command==="routine-row-add") {
      const form=element.form;
      const list=form.querySelector(".routine-edit-list");
      if(list.children.length>=12) return;
      list.insertAdjacentHTML("beforeend",routineEditRow());
      updateRoutineEditor(form);
      list.lastElementChild.querySelector("input").focus();
    } else if(command==="routine-row-remove") {
      const form=element.form;
      const row=element.closest(".routine-edit-row");
      const neighbor=row.nextElementSibling??row.previousElementSibling;
      if(!neighbor) return;
      row.remove();
      updateRoutineEditor(form);
      neighbor.querySelector("input").focus();
    }
    else if(command==="finish") finishForm();
    else if(["login","signup","recover"].includes(command)) accountModal(command);
    else if(command==="link" || command==="logout") accountAction(command,{},element);
    else if(command==="gear") mutate("equip",{slot:element.dataset.slot,item:element.dataset.gear},element);
    else if(command==="open-wardrobe") {
      dialog.close();
      gearFilter="all";
      if(page==="armario") render();
      else location.hash="#armario";
    }
    else if(command==="close") dialog.close();
    else if(command==="discard") modal("Descartar sessão?",'<form data-form="discard"><p class="hint">Os exercícios desta sessão serão removidos.</p>'+submit("Descartar sessão")+"</form>");
    else mutate(command,{},element);
  } else if(element.matches(".nav-item,.brand")) {
    closeMenu();
  }
});
document.addEventListener("submit",event=>{
  const form=event.target;
  const kind=form.dataset.form;
  const accountKind=form.dataset.accountForm;
  if(!kind && !accountKind) return;
  event.preventDefault();
  const data=Object.fromEntries(new FormData(form));
  if(accountKind) {
    accountAction(accountKind,data,form);
    return;
  }
  if(kind==="program-preview") {
    const config={goal:data.goal,level:data.level,equipment:data.equipment,minutes:Number(data.minutes),days:chosenDays(form),groups:valuesOf(form,"groups"),limits:valuesOf(form,"limits"),prefer:data.prefer.trim(),avoid:data.avoid.trim(),
      ...(data.filterEquipment==="on"?{availableEquipment:valuesOf(form,"availableEquipment")}:{})};
    try {
      programDraft={config,plan:generateProgram(config)};
      render();
      main.querySelector("#program-preview")?.focus();
    } catch(error) { form.querySelector("[data-program-error]").textContent=error.message; }
    return;
  }
  if(kind==="program-save" && programDraft) {
    const startDay=Number(event.submitter?.value);
    mutate(kind,{config:programDraft.config,syncSchedule:data.syncSchedule==="on",replace:data.replace==="on",...(startDay?{startDay}:{})},form);
    return;
  }
  if(kind==="program-alternative" || kind==="session-alternative") {
    mutate(kind,{...(data.day?{day:Number(data.day)}:{}),index:Number(data.index),name:data.name},form);
    return;
  }
  if(kind==="routine-save") {
    const exercises=[...form.querySelectorAll(".routine-edit-row")].map(row=>{
      const field=name=>row.querySelector('[name="'+name+'"]').value;
      return {name:field("exerciseName"),sets:field("sets")?Number(field("sets")):null,reps:field("reps")?Number(field("reps")):null};
    });
    mutate(kind,{day:Number(data.day),title:data.title,exercises},form);
    return;
  }
  if(kind==="enroll") data.timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  if(kind==="schedule") data.days=chosenDays(form);
  if(kind==="routine-delete") data.day=Number(data.day);
  if(kind==="log-set") {
    data.planIndex=Number(data.planIndex);
    data.startRest=data.startRest==="on";
  }
  if(kind==="food") data.estimated=data.estimated==="on";
  if(form.matches("[data-appearance-form]")) {
    data.appearance=appearanceFrom(form);
    Object.keys(appearanceOptions).forEach(key=>delete data[key]);
  }
  mutate(kind,data,form);
});
document.addEventListener("error",event=>{
  const image=event.target;
  if(!(image instanceof HTMLImageElement)||!image.closest(".exercise-media")) return;
  const frame=image.closest(".exercise-media");
  frame.classList.add("is-missing");
  image.replaceWith(document.createTextNode("Imagem indisponível"));
},true);
document.addEventListener("change",event=>{
  const program=event.target.closest(".program-config");
  if(program&&event.target.name==="days") {
    program.querySelector("[data-day-count]").textContent=chosenDays(program).length+" dia(s) selecionado(s)";
  }
  if(program&&event.target.name==="availableEquipment") program.elements.filterEquipment.checked=true;
  if(event.target.name==="questCategory") {
    missionCategory=event.target.value;
    render();
    main.querySelector('select[name="questCategory"]')?.focus();
    return;
  }
  if(event.target.name==="exerciseMetric") {
    exerciseMetric=event.target.value;
    render();
    main.querySelector('select[name="exerciseMetric"]')?.focus();
    return;
  }
  const form=event.target.closest("[data-appearance-form]");
  if(!form || !Object.hasOwn(appearanceOptions,event.target.name)) return;
  const creator=form.dataset.form==="enroll";
  const canvas=main.querySelector(creator?"canvas[data-creator-avatar]":"canvas[data-avatar]");
  if(canvas) drawAvatar(canvas,{
    appearance:appearanceFrom(form),
    equipment:creator?defaultEquipment:characterOf(state.profile).equipment
  });
});
document.addEventListener("keydown",event=>{
  if(event.key!=="Escape" || dialog.open || !document.querySelector(".sidebar").classList.contains("open")) return;
  closeMenu();
  document.querySelector("#menu").focus();
});
window.addEventListener("hashchange",()=>{
  if(location.hash==="#content") return;
  page=pages[location.hash.slice(1)]?location.hash.slice(1):"inicio";
  if(page==="recompensas") unread=false;
  closeMenu(); render(); main.focus(); window.scrollTo(0,0);
});
document.querySelectorAll("[data-icon]").forEach(node=>node.innerHTML=icon(node.dataset.icon));
render();
load();
setInterval(()=>{
  if(dayKey(Date.now(),state.timeZone)!==today && !dialog.open && !main.contains(document.activeElement)) render();
  else tick();
},1000);
