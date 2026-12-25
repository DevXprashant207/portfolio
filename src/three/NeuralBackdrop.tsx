import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

type Point=[number,number,number]
const points:Point[]=[[-1.65,.62,-.25],[-1.18,1.12,.62],[-.48,.72,-.72],[.04,1.14,.24],[.72,.64,.92],[1.52,1.02,-.34],[-1.4,-.18,.86],[-.7,-.46,-.24],[.05,-.08,.7],[.76,-.36,-.68],[1.55,-.12,.28],[-1.18,-1.15,-.5],[-.34,-1.02,.12],[.54,-1.17,.76],[1.38,-.86,-.34]]
const links:[number,number][]=[[0,1],[0,2],[0,6],[1,2],[1,3],[2,3],[2,7],[2,8],[3,4],[3,8],[3,9],[4,5],[4,8],[4,9],[4,10],[5,10],[6,7],[6,11],[7,8],[7,11],[7,12],[8,9],[8,12],[8,13],[9,10],[9,13],[10,14],[11,12],[12,13],[13,14]]

function StaticNetwork(){return <svg viewBox="0 0 640 420" className="absolute inset-0 h-full w-full text-accent" aria-hidden="true"><g fill="none" stroke="currentColor" strokeOpacity=".25">{links.map(([a,b])=><line key={`${a}-${b}`} x1={points[a][0]*105+330} y1={points[a][1]*105+210} x2={points[b][0]*105+330} y2={points[b][1]*105+210}/>)}</g><g fill="currentColor">{points.map(([x,y],i)=><circle key={i} cx={x*105+330} cy={y*105+210} r={i%3===0?3.2:2} opacity={i%3===0?.8:.4}/>)}</g></svg>}

export default function NeuralBackdrop(){
  const canvasRef=useRef<HTMLCanvasElement>(null)
  const [supported,setSupported]=useState(true)
  useEffect(()=>{
    const canvas=canvasRef.current
    if(!canvas)return
    if(window.innerWidth<640||window.matchMedia('(pointer:coarse)').matches){setSupported(false);return}
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let renderer:THREE.WebGLRenderer
    try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})}catch{setSupported(false);return}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setClearColor(0x000000,0)
    const scene=new THREE.Scene()
    const camera=new THREE.PerspectiveCamera(42,1,.1,80);camera.position.set(0,.1,8.8);camera.lookAt(0,0,0)
    const system=new THREE.Group();system.position.set(1.58,.08,0);scene.add(system)

    const gridGeometry=new THREE.PlaneGeometry(7.4,4.8,18,12)
    const gridMaterial=new THREE.MeshBasicMaterial({color:0xd0c2ad,wireframe:true,transparent:true,opacity:.075,depthWrite:false})
    const grid=new THREE.Mesh(gridGeometry,gridMaterial);grid.position.set(0,-.08,-2.5);system.add(grid)

    const edgeVertices:number[]=[]
    for(const [a,b] of links)edgeVertices.push(...points[a],...points[b])
    const edgeGeometry=new THREE.BufferGeometry();edgeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(edgeVertices,3))
    const edgeMaterial=new THREE.LineBasicMaterial({color:0xb9bcc2,transparent:true,opacity:.24,depthWrite:false})
    const edgeLines=new THREE.LineSegments(edgeGeometry,edgeMaterial);edgeLines.renderOrder=1;system.add(edgeLines)

    const nodeGeometry=new THREE.BufferGeometry();nodeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3))
    const nodeColors=new Float32Array(points.length*3)
    points.forEach((_,index)=>{const color=new THREE.Color(index%3===0?0xe0a96d:0xc9cbd0);nodeColors.set(color.toArray(),index*3)})
    nodeGeometry.setAttribute('color',new THREE.BufferAttribute(nodeColors,3))
    const nodeMaterial=new THREE.PointsMaterial({size:.072,sizeAttenuation:true,vertexColors:true,transparent:true,opacity:.95,depthWrite:false})
    const nodeCloud=new THREE.Points(nodeGeometry,nodeMaterial);nodeCloud.renderOrder=2;system.add(nodeCloud)

    const particleCount=46;const particlePositions=new Float32Array(particleCount*3);const phases=new Float32Array(particleCount);const goldFlags=new Float32Array(particleCount)
    for(let i=0;i<particleCount;i++){const angle=i*2.399;const radius=.48+(i%9)*.16;particlePositions[i*3]=Math.cos(angle)*radius;particlePositions[i*3+1]=Math.sin(angle*1.31)*1.24;particlePositions[i*3+2]=Math.sin(angle)*1.08;phases[i]=i*1.63;goldFlags[i]=i%4===0?1:0}
    const particleGeometry=new THREE.BufferGeometry();particleGeometry.setAttribute('position',new THREE.BufferAttribute(particlePositions,3));particleGeometry.setAttribute('aPhase',new THREE.BufferAttribute(phases,1));particleGeometry.setAttribute('aGold',new THREE.BufferAttribute(goldFlags,1))
    const particleMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uLight:{value:0}},vertexShader:`uniform float uTime; attribute float aPhase; attribute float aGold; varying float vGold; varying float vDepth; void main(){vec3 p=position;p.x+=sin(uTime*.38+aPhase)*.055;p.y+=cos(uTime*.31+aPhase*1.4)*.075;p.z+=sin(uTime*.24+aPhase)*.12;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(3.2*(8.8/-mv.z),1.2,6.);vGold=aGold;vDepth=clamp((p.z+1.2)/2.4,0.,1.);}`,fragmentShader:`uniform int uLight; varying float vGold; varying float vDepth; void main(){float d=length(gl_PointCoord-vec2(.5));if(d>.5)discard;vec3 darkGold=vec3(.88,.66,.43);vec3 lightGold=vec3(.50,.29,.11);vec3 darkWhite=vec3(.8,.82,.86);vec3 lightWhite=vec3(.16,.18,.2);vec3 c=uLight==1?(vGold>.5?lightGold:lightWhite):(vGold>.5?darkGold:darkWhite);float alpha=(.28+.5*vDepth)*(1.-smoothstep(.32,.5,d));gl_FragColor=vec4(c,alpha);}`})
    const particles=new THREE.Points(particleGeometry,particleMaterial);particles.renderOrder=3;system.add(particles)

    const target={x:0,y:0};const eased={x:0,y:0};let visible=false;let frame=0;let last=0;const start=performance.now()
    const setTheme=()=>{const light=document.documentElement.dataset.theme==='light';edgeMaterial.color.set(light?0x33343a:0xb9bcc2);edgeMaterial.opacity=light?.3:.24;gridMaterial.color.set(light?0x6c5038:0xd0c2ad);gridMaterial.opacity=light?.08:.075;points.forEach((_,index)=>{const color=new THREE.Color(light?(index%3===0?0x895824:0x35363a):(index%3===0?0xe0a96d:0xc9cbd0));nodeColors.set(color.toArray(),index*3)});nodeGeometry.attributes.color.needsUpdate=true;particleMaterial.uniforms.uLight.value=light?1:0;if(visible)renderer.render(scene,camera)}
    const resize=()=>{const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix();if(visible)renderer.render(scene,camera)}
    const pointerMove=(event:PointerEvent)=>{const rect=canvas.getBoundingClientRect();target.x=((event.clientX-rect.left)/Math.max(rect.width,1)-.5)*2;target.y=(.5-(event.clientY-rect.top)/Math.max(rect.height,1))*2}
    const draw=(now:number)=>{if(!visible)return;if(!reduced&&now-last<32){frame=requestAnimationFrame(draw);return}last=now;const t=reduced?0:(now-start)/1000;eased.x+=(target.x-eased.x)*.045;eased.y+=(target.y-eased.y)*.045;system.rotation.y=Math.sin(t*.12)*.12+eased.x*.13;system.rotation.x=Math.cos(t*.11)*.045+eased.y*.075;system.position.x=1.58+eased.x*.1;particleMaterial.uniforms.uTime.value=t;renderer.render(scene,camera);if(!reduced)frame=requestAnimationFrame(draw)}
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){last=0;frame=requestAnimationFrame(draw)}else cancelAnimationFrame(frame)},{rootMargin:'100px'});observer.observe(canvas)
    const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);resize()
    const themeObserver=new MutationObserver(setTheme);themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});setTheme()
    if(window.matchMedia('(pointer:fine)').matches)window.addEventListener('pointermove',pointerMove,{passive:true})
    return()=>{cancelAnimationFrame(frame);observer.disconnect();resizeObserver.disconnect();themeObserver.disconnect();window.removeEventListener('pointermove',pointerMove);edgeGeometry.dispose();edgeMaterial.dispose();nodeGeometry.dispose();nodeMaterial.dispose();particleGeometry.dispose();particleMaterial.dispose();gridGeometry.dispose();gridMaterial.dispose();renderer.dispose()}
  },[])
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden"><div className="hero-scene-glow absolute inset-0"/>{supported?<canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-90"/>:<StaticNetwork/>}<div className="hero-scene-shade absolute inset-0"/></div>
}
