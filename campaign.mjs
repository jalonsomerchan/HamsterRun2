import {readFileSync,writeFileSync,mkdirSync} from "node:fs"
import {item,validate} from "./src/engine/levels.ts"
import {worlds} from "./src/content/worlds/index.ts"
import {routes} from "./campaign/routes.mjs"
import {phrases,accents,counterpoint,finales} from "./campaign/phrases.mjs"
const previous=JSON.parse(readFileSync('campaign/legacy.json'))
const out=process.argv[2]||'campaign/build'
mkdirSync(out,{recursive:true})
const forks=['crown','burrow','steps']
const powers=['shield','multi','extra','magnet','glide','star']
function design({name,world,id,length:old,checks},route){
 const [seconds,...score]=route.split(' '),time=Number(seconds)
 const worldData=worlds[world],boss=score.at(-1).includes('3')
 const intensity=Math.min(1,(id-1)/64+(boss?.09:0))
 const total=Math.round(time*245*(1+[0,0,.006,.003,.012,.014,.002,.003][world]))
 const items=[],sections=[]
 const put=(...args)=>{const a=item(...args);items.push(a);return a}
 const food=(x,y=28)=>put(x,'nut',y)
 const stops=score.map((_,i)=>Math.round(i*total/(score.length+(boss?.31:0))))
 const gold=[0,Math.floor(score.length/2),score.length-1]
 let beat=0,enemy=0
 const passes=[0,0,0]
 for(const [i,part] of score.entries()){
  const start=stops[i],end=stops[i+1]??total
  const label=Array.from(part).map(key=>phrases[key][0]).find(name=>!sections.some(s=>s.name===name))??phrases[part[0]][0]
  sections.push({x:start,name:part[0]==='1'?'Duelo final':label,theme:part})
  const rhythm= Math.max(3,Math.min(9,Math.floor((end-start-1250)/(part.length*(590-103*intensity)))))
  const events=[]
  for(const [j,key] of Array.from(part).entries()){
   const phrase= /[123]/.test(key)?finales[world][Number(key)-1]:((i+j)%2?counterpoint[key]:phrases[key][1])
   const count= /[123]/.test(key)?(key==='1'?4:key==='2'?4:7):(boss&&i===score.length-1?Math.max(3,rhythm-1):rhythm)
   const slice=phrase.slice(0,count).split('')
   // Cambia el desarrollo de una frase repetida sin perder su entrada.
   if(j>0&&part.slice(0,j).includes(key))slice.push(...slice.splice(1,2))
   for(const [k,type] of slice.entries()){
    const weight=accents[type]*(1+(((beat*13+id*17+k*5)%17)-8)*.013)
    const control=!k&&(/[123]/.test(key)||j===0||j===Math.floor(part.length/2)||((end-start)>14100&&(j===part.length-1||j===1)))
    events.push({type,weight,phase:Number(key)-1,control,beat:beat++})
   }
  }
  // Reserve two adjacent beats for a continuous optional route.
  const slot = events.findIndex((e,j)=>j>events.length*(.15+((id+i)%4)*.1)&&!e.control&&!events[j+1]?.control&&j+2<events.length&&e.type!=='z'&&events[j+1]?.type!=='z')
  if(slot<0)throw Error('Ruta sin espacio '+id)
  const branch=gold.includes(i)
  const fork = id<=3?'steps':forks[(id+Math.max(0,gold.indexOf(i)))%3]
  events.splice(slot,2,{...events[slot],type:'branch',weight:2})
  const spans=events.map(({type,weight,control})=>({weight,min:({branch:960,n:640,z:645,e:493,d:440,k:490,j:485,s:452,l:460,u:460,p:454,m:429,b:429,h:420}[type]||344)+(control?420:0)}))
  const extra=(end-start-380-spans.reduce((a,b)=>a+b.min,0))/spans.reduce((a,b)=>a+b.weight,0)
  if(extra<0)throw Error('Exceso de eventos '+id+' '+i+' '+extra)
  let cursor=start+75

  for(const [j,{type,phase,beat:n,control}] of events.entries()){
   const span=spans[j]
   const w=Math.round(span.min+span.weight*extra)-(control?420:0)
   let x=Math.round(cursor)
   cursor+=span.min+span.weight*extra
   if(control){
    if(i||j)put(x,'check')
    food(x+75);food(x+145)
    if(i||j)put(x+235,Number.isFinite(phase)?'multi':powers[(id+j+i)%powers.length],30)
    else food(x+215)
    food(x+318)
    x+=420
   }
   const v=(id*7+n*11+i*5)%19
   const mid=x+Math.round(w*.46)
   const tier=77+v*2+Math.floor(intensity*13)
   const trail=(cx,cy,dx=61)=>{for(let a=-1;a<=1;a++)food(cx+a*dx,cy-41*a*a)}
   const shelf=(offset,y,width,kind='ledge')=>put(x+offset,kind,y,width)
   const top=(cx,y)=>{food(cx-60,y);put(cx,'secret',y);food(cx+60,y)}
   const reward=(cx,y)=>put(cx,'secret',y)
   const rival=()=>worldData.enemies[(enemy++ +id+i)%worldData.enemies.length]
   const block=xx=>put(xx,'block')
   const ground=(kind)=>{put(x+15,kind,0,w-55);food(x+80);food(mid);food(x+w-85)}
   const bridgeWidth=305+v*4+Math.round(70*intensity)
   const gap=(width)=>{const from=mid-Math.floor(width*.45);put(from,'gap',0,width);trail(mid,width>122?198:121,Math.floor(width*.56)+15)}
   const pattern={
   branch(){
     const gift=branch?'acorn':'secret'
     const high=144+v+Math.round(intensity*20)
     const goal=x+528+v
     if(fork==='burrow'){
       put(x+177,'under',0,366);food(x+198);food(x+274,-42)
       put(x+363,gift,-46);food(x+451,-44)
       shelf(130,92,170);shelf(335,121,220,id>9?'moving':'ledge');top(x+454,158)
     }else{
       shelf(104,72+v,145)
       shelf(266,high,340)
       block(x+232)
       food(x+131,99+v);food(x+265,high+21);food(x+386,high+33)
       put(goal,gift,high+32)
       if(fork==='crown'){
         shelf(627,high+51,210,id>10?'break':'ledge')
         top(x+729,high+83)
       }else{
         shelf(629,83+v,204,id>6?'moving':'ledge')
         top(x+731,114+v)
       }
     }
     food(x+54);food(x+409,26);food(x+645)
     if(id>4)block(x+739)
     for(let i=865;i<w-60;i+=105)food(x+i)
   },
   a(){shelf(70,74+v,Math.min(w-108,263+v*3));food(x+28);top(x+191,106+v);food(x+w-60)},
   o(){block(mid);trail(mid,122);food(x+34)},
   d(){block(mid-47);block(mid+47);trail(mid,185,86);food(x+35)},
   h(){shelf(45,tier,154+v);shelf(222,tier+66,w-252);food(x+105,tier+25);food(x+256,tier+99);reward(x+w-86,tier+99);if(id>2)block(x+158)},
   s(){put(x+73,'spring');shelf(164,184+v,w-195);top(x+276,218+v);food(x+39)},
   e(){put(mid,'enemy',0,40,rival());trail(mid,188,87);food(x+40)},
   m(){shelf(72,85+v,w-130,'moving');block(mid);trail(mid,138,84);put(x+w-96,'secret',191)},
   t(){put(mid-44,'tunnel',34,88+Math.round(intensity*28));food(mid-105);food(mid);food(mid+91)},
   u(){put(x+42,'under',0,340);put(x+208,'secret',-47);food(x+150,-45);food(x+267,-45);food(x+29)},
   g(){gap(64+Math.round(intensity*38)+v);food(x+30)},
   j(){gap(129+v+Math.round(43*intensity));food(x+44);food(x+w-55)},
   l(){put(x+91,'vine',119);shelf(190,166+v,w-217);top(x+300,198+v);food(x+68,92)},
   n(){put(x+98,'gap',0,bridgeWidth);shelf(140+Math.round(intensity*24),45+v+Math.round(9*intensity),bridgeWidth-42-Math.round(intensity*24),'moving');trail(x+194,140);food(x+348,93);food(x+432,74);food(x+47)},
   b(){shelf(54,tier,w-114,'break');block(mid);top(mid,tier+35);food(x+32)},
   p(){put(x+81,'wall');shelf(135,148+v,w-170);food(x+72,97);reward(x+254,181+v);food(x+335,181+v);block(x+238)},
   f(){ground('flow')},q(){ground('flow');block(mid);trail(mid,131)},
   r(){put(x+23,'slide',0,290);food(x+83,89);food(x+166,62);food(x+280)},
   v(){put(x+24,'ice',0,126);block(mid);trail(mid,132)},
   w(){put(x+23,'belt',0,128);put(mid-26,'tunnel',34,96);food(x+69);food(mid);food(mid+96)},
   x(){put(x+45,'magic',0,87);shelf(133,105,w-168,'moving');food(x+94,78);top(x+222,160)},
   y(){put(x+22,'tide',0,w-49);shelf(63,tier,211,'moving');trail(mid,152);food(x+32)},
   k(){gap(135+v);shelf(32,112+v,w-68,'break');top(mid,147+v)},
   z(){put(mid,'boss',0,90,phase).pass=passes[phase]++;trail(mid,219,94);food(x+45)}
   }
   pattern[type]()

   if(w>650)food(x+w-74)

  }
 }
 items.sort((a,b)=>a.x-b.x)
 const flags=items.filter(a=>a.k==='check')
 const legacy=Object.fromEntries(checks.map(cp=>[cp,flags.findLast(a=>a.x<=cp*total/old)?.x??flags[0].x]))
 return {id,name,world,length:total,time,difficulty:Math.min(5,1+Math.floor(intensity*5)),sections,legacy,items}
}
for(const old of previous){
 const level=design(old,routes[old.id-1])
 const errors=validate(level)
 if(errors.length)throw Error(old.id+' '+errors.join(', '))
 writeFileSync(out+'/'+old.id+'.json',JSON.stringify(level,null,1)+'\n')
}
