import {readFileSync,readdirSync} from 'node:fs';import vm from 'node:vm';
const f=readdirSync('vendor').find(x=>/three/.test(x));
let THREE; try{THREE=(await import('../vendor/'+f));THREE=THREE.Group?THREE:THREE.default?.Group?THREE.default:globalThis.THREE}catch(e){console.log(e.message)}
globalThis.THREE=THREE;vm.runInThisContext(readFileSync('machine.js','utf8'));
const paint=(g,t,o)=>{const m=new THREE.Mesh(g);m.userData={tone:t};return m};paint.instanced=(g,t,ms,o)=>{const m=new THREE.InstancedMesh(g,undefined,ms.length);m.userData={tone:t};m.n=ms.length;return m};
const t=Date.now(),{pieces}=MachineGeometry.build(THREE,paint);console.log('ms',Date.now()-t);
const c={};let bad=0;for(const p of pieces){const k=p.userData.part;c[k]??={pieces:0,tris:0};c[k].pieces++;for(const m of p.children){const g=m.geometry;c[k].tris+=(g.index?.count??g.attributes.position.count)/3*(m.n??1);for(const v of g.attributes.position.array)if(!Number.isFinite(v))bad++;}}
console.log(c,'total',Object.values(c).reduce((s,x)=>s+x.tris,0),'nan',bad);
