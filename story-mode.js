/* 루피 스토리 모드 — 자유 인생과 분리된 엔진. */
const LuffyStory = (function storyEngine(){
"use strict";
const chapters=["후샤 마을","쉘즈타운","오렌지 마을","시롭 마을","바라티에","코코야시 마을","로그타운"];
const n=(id,chapter,title,body,extra={})=>({id,chapter,title,body,...extra});
const rest=(id,chapter)=>n(id,chapter,"잠시 쉬어 가는 항해","다음 여정까지 여유가 생겼다.",{rest:true});
const fight=(foe,level,win,extra={})=>({foe,level,win,...extra});
const story=[
n("departure",0,"바다로 나서는 날","샹크스에게 받은 밀짚모자를 눌러 썼다. 이제 나의 해적단을 만들 차례다."),
n("coast",0,"후샤 마을 앞바다","마을 앞을 지키듯 떠오른 바다의 주인이 작은 배를 향해 달려든다.",{battle:fight("해왕류",18,"고무 주먹으로 바다의 주인을 쫓아냈다.")}),
n("barrel",0,"통 속의 항해","거센 물살에 배를 잃고 통에 몸을 숨겼다. 알비다의 배에 통이 실렸다.",{choices:[{label:"통에서 뛰어나온다",effect:{happiness:2}},{label:"주변 상황부터 살핀다",effect:{knowledge:2}}]}),
n("coby",0,"코비의 꿈","알비다를 두려워하는 코비가 해군이 되고 싶다는 꿈을 털어놓았다."),
n("alvida",0,"알비다와의 대결","코비의 꿈을 비웃는 알비다가 철퇴를 들어 올린다.",{battle:fight("알비다",21,"알비다를 쓰러뜨리고 코비와 함께 떠났다.")}),
rest("rest_0",0),
n("zoro_meet",1,"십자가에 묶인 검사","해군 기지에 묶인 조로를 발견했다. 조로는 어린아이를 지키다 이곳에 갇혔다."),
n("swords",1,"검을 되찾아라","헤르메포의 방에 조로의 검이 있다. 검을 가져와 조로가 싸울 수 있도록 돕는다."),
n("morgan",1,"모건 대령","모건 대령의 해군이 앞을 가로막았다. 조로와 함께 싸울 때다.",{battle:fight("모건",27,"모건이 쓰러지고 기지의 해군들이 자유를 되찾았다.")}),
n("join_zoro",1,"첫 번째 동료","조로는 세계 최고의 검사가 되겠다는 꿈을 품고 당신의 동료가 되었다.",{join:"조로",ship:"작은 배"}),
n("coby_farewell",1,"코비와의 작별","코비가 해군에 들어갈 수 있도록 작별한다. 각자의 꿈을 향해 나아갈 시간이다."),
rest("rest_1",1),
n("nami_meet",2,"도둑 고양이 나미","오렌지 마을에서 해적의 보물을 훔쳐 달아나는 나미와 만났다."),
n("buggy_cage",2,"버기 해적단의 함정","버기에게 붙잡혔다. 나미와 조로가 움직일 틈을 만들어 주고 우리는 탈출한다."),
n("chouchou",2,"슈슈의 보물","가게를 지키던 강아지 슈슈가 모지를 막아섰다. 가게는 불타지만 남은 사료만큼은 되찾을 수 있다.",{choices:[{label:"사료를 되찾아 슈슈에게 건넨다",effect:{bond:3,happiness:2}},{label:"부상당한 주민들을 함께 돕는다",effect:{health:-2,bond:2,knowledge:2}}]}),
n("buggy",2,"동강동강 열매의 버기","칼로 베어도 몸이 다시 붙는 버기를 상대해야 한다.",{battle:fight("버기",34,"나미의 도움으로 버기의 몸을 묶고 멀리 날려 버렸다.")}),
n("nami_temp",2,"임시 항해사","나미가 항해를 돕기로 했다. 아직 그녀의 진짜 사정은 알 수 없다.",{join:"나미",flag:"namiTemporary"}),
rest("rest_2",2),rest("rest_3",2),
n("usopp",3,"거짓말쟁이 우솝","시롭 마을의 우솝이 해적이 온다고 소리친다. 아무도 그의 말을 믿지 않는다."),
n("kuro_plan",3,"집사 크라하들의 비밀","카야의 집사 크라하들이 사실은 캡틴 크로라는 것을 알게 됐다. 새벽에 해적들이 마을을 습격한다."),
n("protect_slope",3,"해안의 언덕","우솝과 함께 해적들을 마을 입구에서 막아선다."),
n("kuro",3,"백계의 크로","빠르게 움직이는 크로가 모두를 공격한다. 더 이상 주민을 다치게 할 수 없다.",{battle:fight("캡틴 크로",39,"크로를 쓰러뜨려 카야와 마을을 지켰다.")}),
n("merry",3,"고잉 메리호","카야가 고잉 메리호를 선물했다. 우솝도 바다의 용감한 전사가 되기 위해 배에 올랐다.",{join:"우솝",ship:"고잉 메리호"}),
rest("rest_4",3),rest("rest_5",3),
n("baratie",4,"해상 레스토랑 바라티에","바다 한가운데 있는 레스토랑에서 요리사 상디를 만났다. 그는 배고픈 긴에게 음식을 내어 준다."),
n("krieg_arrives",4,"돈 크리크의 함대","도움을 받은 돈 크리크가 오히려 바라티에를 빼앗으려 한다."),
n("mihawk",4,"세계 최고의 검사","미호크와 조로가 맞붙는다. 조로는 크게 다치지만 다시는 패배하지 않겠다는 맹세를 한다.",{effect:{bond:4}}),
n("nami_leaves",4,"나미가 떠나다","나미가 고잉 메리호를 몰고 떠났다. 조로와 우솝 일행이 뒤쫓아 간다.",{away:["나미","조로","우솝"],ship:"바라티에"}),
n("krieg",4,"돈 크리크와 결전","무기와 갑옷을 앞세운 돈 크리크가 바라티에를 공격한다.",{battle:fight("돈 크리크",45,"마지막까지 버틴 끝에 크리크를 쓰러뜨렸다.")}),
n("sanji",4,"올 블루를 향해","제프와의 작별을 마친 상디가 동료로 합류한다. 함께 나미를 찾으러 간다.",{join:"상디",ship:"작은 배"}),
rest("rest_6",4),
n("cocoyashi",5,"코코야시 마을","조로와 우솝을 다시 만났다. 나미가 아론에게 지배당하는 마을을 구하기 위해 돈을 모아 왔다는 사실을 알게 된다.",{returning:["조로","우솝"],ship:"고잉 메리호"}),
n("hat",5,"밀짚모자를 맡기다","나미가 무너져 도움을 요청한다. 당신은 소중한 모자를 나미에게 맡기고 아론 파크로 향한다."),
n("arlong_crew",5,"아론 파크","조로, 상디, 우솝과 함께 어인 해적단을 막아선다."),
n("arlong",5,"아론과의 결전","아론이 나미에게 해도를 그리게 했던 방에서 마지막 승부가 벌어진다.",{battle:fight("아론",54,"아론과 해도실을 무너뜨렸다. 마을이 해방됐다.")}),
n("nami_joins",5,"항해사 나미","나미가 마을 사람들에게 작별을 고하고 정식 동료로 합류한다.",{returning:["나미"],clear:"namiTemporary",effect:{bounty:30000000,bond:4}}),
rest("rest_7",5),rest("rest_8",5),
n("loguetown",6,"시작과 끝의 마을","해적왕이 처형된 로그타운에 도착했다. 다음 바다를 앞두고 필요한 준비를 한다."),
n("scaffold",6,"처형대의 번개","버기에게 붙잡혀 처형대에 올랐지만 번개가 떨어지며 위기를 벗어났다."),
n("smoker",6,"스모커의 추격","연기를 사용하는 스모커를 주먹으로 막기는 어려웠다. 드래곤이 나타나 탈출할 틈이 생겼다."),
n("dreams",6,"다섯 개의 꿈","루피, 조로, 나미, 우솝, 상디가 배 위에서 각자의 꿈을 다짐한다."),
rest("rest_9",6),
n("end",6,"위대한 항로로","리버스 마운틴을 향해 출항한다. 이스트 블루에서의 첫 모험은 끝났지만 해적왕의 꿈은 이제부터다.")
];
const general=[
{id:"long",title:"긴 항해",body:"물과 식량을 아끼며 항해하다가 마침내 육지가 보였다.",options:[{label:"항해를 돕는다",effect:{knowledge:2,health:-1}},{label:"갑판에서 휴식한다",effect:{health:4}}]},
{id:"feast",title:"선상 연회",body:"큰일을 무사히 넘긴 밤, 동료들과 갑판에서 연회를 열었다.",crew:1,options:[{label:"모두와 연회를 즐긴다",effect:{happiness:4,bond:3}},{label:"식량을 남겨 두고 일찍 쉰다",effect:{health:5}}]},
{id:"storm",title:"폭풍 속의 항해",body:"갑작스러운 폭풍으로 돛이 흔들린다. 배가 안전하도록 도와야 한다.",crew:1,options:[{label:"밧줄을 붙들고 돕는다",effect:{knowledge:3,health:-3,bond:2}},{label:"항해사의 지시에 따른다",effect:{knowledge:1,health:-1,bond:1}}]},
{id:"training",title:"무투 수련",body:"갑판에서 주먹을 휘두르며 체력을 단련할 기회다.",options:[{label:"무투술을 단련한다",effect:{combat:3,health:-3}},{label:"가볍게 몸을 푼다",effect:{combat:1,health:2}}]},
{id:"fruit",title:"열매 능력 수련",body:"고무고무 열매의 힘을 더 정확하게 사용하는 연습을 한다.",options:[{label:"늘어나는 팔의 조준을 연습한다",effect:{fruitMastery:2,combat:1}},{label:"고무 몸의 움직임을 익힌다",effect:{fruitMastery:1,health:2}}]},
{id:"treasure",title:"떠다니는 보물",body:"나무 상자가 파도를 타고 떠내려왔다. 배에서 밧줄을 던질 수 있다.",options:[{label:"고무 팔로 건져 올린다",effect:{money:18000,fruitMastery:1}},{label:"무리하지 않고 지나간다",effect:{health:2}}]},
{id:"fishing",title:"낚시할 시간",body:"갑판에 낚싯대를 드리운다. 배 아래 물고기 떼가 지나간다.",options:[{label:"물고기를 낚아 나누어 먹는다",effect:{health:6,happiness:2}},{label:"동료와 이야기를 나눈다",crew:1,effect:{bond:3,happiness:2}}]},
{id:"zoro",title:"조로와 갑판 수련",body:"조로가 갑판에서 묵묵히 검술을 단련하고 있다.",requires:"조로",options:[{label:"함께 체력 훈련을 한다",effect:{combat:3,bond:2,health:-2}},{label:"각자의 꿈을 이야기한다",effect:{bond:4,happiness:1}}]},
{id:"nami",title:"나미의 항해 수업",body:"나미가 해도와 바람을 읽는 법을 설명해 준다.",requires:"나미",options:[{label:"끝까지 들어 본다",effect:{knowledge:4,bond:2}},{label:"갑판에서 쉬며 기다린다",effect:{health:4}}]},
{id:"usopp",title:"우솝의 이야기",body:"우솝이 자신이 겪었다는 엄청난 모험담을 늘어놓는다.",requires:"우솝",options:[{label:"신나게 맞장구친다",effect:{happiness:4,bond:2}},{label:"다음 모험을 이야기한다",effect:{bond:3}}]},
{id:"sanji",title:"상디의 식사",body:"상디가 남은 재료로 따뜻한 식사를 차렸다.",requires:"상디",options:[{label:"맛있게 먹는다",effect:{health:8,happiness:2}},{label:"동료들의 몫을 먼저 챙긴다",effect:{health:4,bond:3}}]},
{id:"sea",title:"해왕류 출현",body:"먼 바다에서 해왕류가 모습을 드러냈다. 배 위에서 대응해야 한다.",options:[{label:"고무 주먹으로 접근을 막는다",effect:{combat:2,health:-5}},{label:"안전하게 거리를 벌린다",effect:{knowledge:2,health:-1}}]}
];
const limits={health:100,happiness:100,combat:100,knowledge:100,fruitMastery:40,bond:100,money:1e9,bounty:1e9};
const crewNames=["조로","나미","우솝","상디"];
const fresh=()=>({version:1,index:0,health:85,happiness:65,combat:30,knowledge:8,fruitMastery:8,bond:0,money:0,bounty:0,crew:[],away:[],ship:"작은 배",flags:{},seen:[],pending:null,attempts:0,history:[],completed:false});
const clamp=(v,max)=>Math.max(0,Math.min(max,v));
function eligible(s){return general.filter(g=>(!g.requires||active(s).includes(g.requires))&&(!g.crew||active(s).length>=g.crew));}
const active=s=>s.crew.filter(c=>!s.away.includes(c));
function options(s,g){return g.options.filter(o=>!o.crew||active(s).length>=o.crew);}
function roll(s,rng=Math.random){if(!story[s.index]?.rest||s.pending)return;const pool=eligible(s).filter(g=>!s.seen.includes(g.id));const all=pool.length?pool:eligible(s);if(!all.length)throw Error("No general events");s.pending=all[Math.min(all.length-1,Math.floor(rng()*all.length))].id;}
function effects(s,e={}){for(const [k,v] of Object.entries(e))if(k in limits)s[k]=clamp(s[k]+v,limits[k]);s.health=Math.max(1,s.health);}
function odds(s){const b=story[s.index]?.battle;if(!b)return null;return clamp((s.combat+s.fruitMastery*.65+s.bond*.15)*(.9+.1*s.health/100)-b.level+62,95)/100;}
function chance(s){return Math.max(.35,Math.min(.95,odds(s)||0));}
function record(s,line){s.history.push(line);if(s.history.length>80)s.history.shift();}
function advance(s,choice=0,rng=Math.random){
if(s.completed)return false;
const scene=story[s.index];if(!scene)return false;
if(scene.rest){roll(s,rng);const g=general.find(g=>g.id===s.pending);const o=options(s,g)[choice];if(!o)return false;effects(s,o.effect);s.seen.push(g.id);s.pending=null;record(s,g.title+" — "+o.label);}
else if(scene.battle){
if(choice!==0)return false;
const win=s.attempts>=2||rng()<chance(s);
if(!win){s.attempts++;effects(s,{health:-8,combat:2,fruitMastery:1});record(s,scene.battle.foe+"에게 밀렸다. 자세를 고쳐 다시 도전한다.");s.health=Math.max(25,s.health);return true;}
effects(s,{health:-4,combat:2,fruitMastery:1,happiness:2});record(s,scene.battle.win);s.attempts=0;
}else{const o=scene.choices?.[choice];if(scene.choices&&!o||!scene.choices&&choice!==0)return false;if(o)effects(s,o.effect);effects(s,scene.effect);record(s,scene.title+(o?" — "+o.label:""));}
if(scene.join&&!s.crew.includes(scene.join))s.crew.push(scene.join);
if(scene.away)s.away=[...new Set([...s.away,...scene.away])];
if(scene.returning)s.away=s.away.filter(c=>!scene.returning.includes(c));
if(scene.ship)s.ship=scene.ship;
if(scene.flag)s.flags[scene.flag]=true;
if(scene.clear)delete s.flags[scene.clear];
s.index++;if(s.index===story.length)s.completed=true;else roll(s,rng);
return true;
}
function restore(raw){try{const s=JSON.parse(raw);if(!s||s.version!==1||!Number.isInteger(s.index)||s.index<0||s.index>story.length||s.completed!==(s.index===story.length)||!Object.keys(limits).every(k=>typeof s[k]==="number"&&Number.isFinite(s[k])&&s[k]>=0&&s[k]<=limits[k])||s.health<1||!Array.isArray(s.crew)||!Array.isArray(s.away)||!s.crew.every(c=>crewNames.includes(c))||new Set(s.crew).size!==s.crew.length||!s.away.every(c=>s.crew.includes(c))||!Array.isArray(s.seen)||!s.seen.every(id=>general.some(g=>g.id===id))||!Array.isArray(s.history)||!s.history.every(h=>typeof h==="string")||!s.flags||typeof s.flags!=="object"||typeof s.ship!=="string"||!Number.isInteger(s.attempts)||s.attempts<0||s.attempts>2||s.attempts>0&&!story[s.index]?.battle||s.pending!==null&&(!story[s.index]?.rest||!eligible(s).some(g=>g.id===s.pending)))return null;return s;}catch{return null;}}
return {chapters,story,general,fresh,eligible,active,options,roll,chance,advance,restore};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = LuffyStory;
if (typeof document !== 'undefined') (function storyUI(E){
"use strict";
const KEY="haejeoklife.story.luffy.eastblue.v1", $=id=>document.getElementById(id);
let storageError=false;
function load(){try{return E.restore(localStorage.getItem(KEY));}catch{storageError=true;return null;}}
let s=load()||E.fresh();
function save(){try{localStorage.setItem(KEY,JSON.stringify(s));}catch{storageError=true;}}
function put(id,v){$(id).textContent=String(v);}
function button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",fn);return b;}
function draw(){E.roll(s);save();const node=E.story[s.index];const chapter=node?.chapter??E.chapters.length-1;put("chapter",s.completed?"이스트 블루 완주":E.chapters[chapter]);put("progressText",`${s.index} / ${E.story.length} 장면 완료`);$("progress").max=E.story.length;$("progress").value=s.index;put("crew",E.active(s).join(" · ")||"아직 동료 없음");put("away",s.away.length?"일시 이탈: "+s.away.join(" · "):"");put("ship",s.ship);put("health",s.health);put("combat",s.combat);put("mastery",s.fruitMastery+" / 40");put("bond",s.bond);put("happiness",s.happiness);put("knowledge",s.knowledge);put("money",s.money.toLocaleString("ko-KR")+" 베리");put("bounty",s.bounty.toLocaleString("ko-KR")+" 베리");put("saveStatus",storageError?"브라우저 저장을 사용할 수 없습니다.":"스토리 전용 자동 저장 · 자유 인생과 별도");const choiceBox=$("choices");choiceBox.replaceChildren();const art=$("art");art.replaceChildren();const log=$("log");log.replaceChildren();for(const line of s.history.slice(-8).reverse()){const li=document.createElement("li");li.textContent=line;log.append(li);}const sd=globalThis.CanonSD;if(sd){for(const name of ["루피",...(node?.battle?[node.battle.foe]:E.active(s).slice(0,2))]){const id=sd.resolve(name);if(id){const canvas=sd.copy(id);if(canvas)art.append(canvas);}}}if(s.completed){put("kind","1차 스토리 완료");put("title","이스트 블루의 끝");put("body","동료들과 함께 위대한 항로로 향한다. 다음 사가는 아직 구현되지 않았다. 자유 인생과 별도의 기록이 보존된다.");return;}let opts;if(node.rest){const g=E.general.find(g=>g.id===s.pending);put("kind","일반 사건 · 항해 및 휴식");put("title",g.title);put("body",g.body);opts=E.options(s,g).map(o=>o.label);}else{put("kind",node.battle?"원작 전투":"원작 스토리");put("title",node.title);put("body",node.body+(node.battle?`\n${s.attempts>=2?"동료들의 도움으로 마지막 기회를 얻었다.":`예상 승률 ${Math.round(E.chance(s)*100)}%`}${s.attempts?" · 재도전 "+s.attempts+"회":""}`:""));opts=node.battle?["고무고무 피스톨로 맞선다"]:node.choices?node.choices.map(o=>o.label):["다음 장면"]; }opts.forEach((label,i)=>choiceBox.append(button(label,()=>{if(E.advance(s,i)){draw();$("title").focus({preventScroll:true});}})));}
$("reset").addEventListener("click",()=>{if(confirm("스토리 모드 기록만 초기화할까요? 자유 인생에는 영향이 없습니다.")){s=E.fresh();draw();}});
draw();
})(LuffyStory);
