import {expect,test} from 'vitest'
import {levelCount} from './content/worlds'
import {checkpointFor,loadLevel,validate} from './engine/levels'
import {traverse} from './engine/campaignPilot'
import {create} from './engine/sim'
import {step} from './engine/config'

test('Cada trazado es único y cada sección tiene un control válido',async()=>{
 const profiles=new Set<string>()
 for(let i=1;i<=levelCount;i++){
   const l=await loadLevel(i)
   const profile=l.items.filter(a=>!['nut','secret','check'].includes(a.k)).map(a=>a.k).join()
   expect(profiles.has(profile)).toBe(false)
   profiles.add(profile)
   const checkpoints=l.items.filter(a=>a.k==='check')
   for(const [old,current] of Object.entries(l.legacy!)){
    expect(checkpointFor(l,Number(old))).toBe(current)
    expect(checkpointFor(l,current)).toBe(current)
    expect(checkpoints.some(a=>a.x===current)).toBe(true)
   }
   for(const a of checkpoints){
    expect(l.items.some(b=>['enemy','boss','tunnel','block','gap'].includes(b.k)&&b.x>=a.x&&b.x-a.x<395)).toBe(false)
   }
   const boss=l.items.filter(a=>a.k==='boss')
   if(boss.length)expect(boss.map(a=>a.id)).toEqual([0,0,1,1,2,2,2])
 }
})
test('Reaparecer y alcanzar el siguiente control sin poderes en tres dificultades',async()=>{
 const errors:string[]=[]
 for(let id=1;id<=levelCount;id++){
   const l=await loadLevel(id)
   const items=l.items.filter(a=>!['shield','star','glide','extra','magnet','multi','fast'].includes(a.k))
   const stops=items.filter(a=>a.k==='check').map(a=>a.x)
   for(const [n,cp] of stops.entries()){
     const end=stops[n+1]??l.length
     const section={...l,length:end,time:(end-cp)/200,items:items.filter(a=>a.x>=cp&&a.x<end)}
     for(let d=0;d<3;d++){
       const {s,hits}=traverse(section,5,d,cp,(id+n+d)*.83)
       if(hits.length||s.finish!=='¡Meta!')errors.push(id+'@'+cp+' '+d+' '+hits.join(','))
     }
   }
 }
 expect(errors).toEqual([])
},90000)
test('Las plataformas móviles sostienen al corredor en los extremos del ciclo',async()=>{
 const seen=new Set<string>()
 for(let id=1;id<=levelCount;id++){
  const l=await loadLevel(id)
  for(const a of l.items.filter(a=>a.k==='gap'&&a.w>193)){
   const p=l.items.find(b=>b.k==='moving'&&b.x>a.x&&b.x<a.x+a.w)!
   const key=[p.y,p.w,p.x-a.x].join()
   if(seen.has(key))continue
   seen.add(key)
   const start=a.x-36
   const slice={...l,items:[a,p],length:a.x+a.w+60}
   for(let d=0;d<3;d++)for(let q=0;q<4;q++){
     const g=create(slice,5,d,0,1,start)
     g.s.t=q*Math.PI/6
     g.jump()
     let contact=false
     for(let j=0;j<4/step&&!g.s.finish;j++){
       if(g.s.v<0)g.s.hold=false
       g.tick()
       if(g.s.x>p.x&&g.s.x<p.x+p.w&&g.s.v===0)contact=true
     }
     if(!contact||g.s.lives<2||g.s.finish!=='¡Meta!'||g.s.hurt)throw Error('Puente '+id+' @ '+a.x+' '+d+' '+q)
   }
  }
 }
 expect(seen.size).toBeGreaterThan(10)
 const level=await loadLevel(60)
 const broken={...level,items:level.items.filter(a=>a.k!=='moving')}
 expect(validate(broken).some(e=>e.startsWith('Salto imposible'))).toBe(true)
})
test('Las tres bellotas se alcanzan con los saltos comunes, sin ventajas',async()=>{
 const bad=[]
 for(let id=1;id<=levelCount;id++){
   const l=await loadLevel(id)
   const plain={...l,items:l.items.filter(a=>!['star','shield','glide','magnet','extra','fast'].includes(a.k))}
   for(const diff of [0,1,2]){
    const {hits,s}=traverse(plain,0,diff,0,0,true)
    if(s.stars!==3||s.finish!=='¡Meta!'||hits.length)bad.push([id,diff,s.stars,hits])
    if(diff===1){
     expect(s.t).toBeGreaterThanOrEqual(id<=14?120:id<=36?180:300)
     expect(s.t).toBeLessThanOrEqual(id<=14?180:id<=36?300:420)
    }
   }
 }
 expect(bad).toEqual([])
},60000)
