import { useEffect, useRef } from "react";

const random = (min:number, max:number) => min + Math.random() * (max-min);
const gold = ["#ffce63", "#fff1b3", "#ffa82e", "#ffe794"];

function startDisplay(canvas:HTMLCanvasElement, delay?:number) {
  const rain = delay === undefined;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  function restart(){
    cancelAnimationFrame(frame);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (document.hidden || w < 32 || h < 220) {
      canvas.width = canvas.height = 0;
      return;
    }
    const scale = Math.min(rain ? 1.25 : 2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w*scale);
    canvas.height = Math.round(h*scale);
    const pen = ctx!;
    pen.scale(scale,scale);
    pen.lineCap = "round";
    const size = Math.min(1, w/105);
    const density = w < 768 ? 13000 : 9800;
    const flakes = Array.from({length:rain ? Math.min(210, Math.max(18, Math.ceil(w*h/density))) : 0},()=>({
      x:random(0,w), y:random(0,h), r:random(1.1,3.1), speed:random(28,69),
      phase:random(0,6.28), spin:random(.9,2.5), color:gold[Math.floor(random(0,4))]
    }));
    function glow(x:number,y:number,r:number,strength:number){
      const light = pen.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0,"#fff7cd");
      light.addColorStop(.22,"#ffbf40");
      light.addColorStop(1,"rgba(255,146,20,0)");
      pen.globalAlpha = strength;
      pen.fillStyle = light;
      pen.fillRect(x-r,y-r,2*r,2*r);
    }
    function firework(start:number){
      const radius = Math.min(w*.47,h*.22,220);
      const x = random(.48,.52)*w, y = random(.24,.65)*h;
      const drift = random(-.17,.17)*w;
      const emerald = Math.random()<.23;
      const sparks = Array.from({length:Math.floor(38+size*42)},(_,i)=>{
        const angle = i*2.4+random(-.08,.08);
        const length = random(.49,1)*radius;
        return {dx:Math.cos(angle)*length,dy:Math.sin(angle)*length,
          life:random(1.85,2.6), color:emerald && i%3 ? "#45ffb7" : gold[i%4]};
      });
      return (time:number)=>{
        const t=time-start;
        if(t<0 || t>3.9) return;
        pen.globalCompositeOperation="lighter";
        if(t<1.25){
          for(let j=12;j>=0;j--){
            const u = Math.max(0,(t-j*.013)/1.25);
            const px=x+drift*(1-u), py=y+(h-y)*(1-u)*(1-.65*u);
            glow(px,py,j===0?10:3,(1-j/13)*.85);
          }
        }else{
          const age=t-1.25;
          glow(x,y,radius*.94,.3*(1-age/2.65));
          if(age<.55) glow(x,y,radius*.48,.9*(1-age/.55));
          for(const spark of sparks){
            if(age>=spark.life) continue;
            const point=(s:number)=>{
              const distance=1-Math.exp(-2.1*s);
              return [x+spark.dx*distance,y+spark.dy*distance+radius*.14*s*s];
            };
            const [px,py]=point(age);
            const [tx,ty]=point(Math.max(0,age-.28));
            const alpha=(1-age/spark.life)**1.25;
            pen.globalAlpha=alpha*.94;
            pen.strokeStyle=spark.color;
            pen.lineWidth=.8+size*.65;
            pen.beginPath();
            pen.moveTo(tx,ty);
            pen.lineTo(px,py);
            pen.stroke();
            pen.globalAlpha=alpha;
            pen.fillStyle=spark.color;
            pen.fillRect(px-1,py-1,2,2);
            if(age>.16) glow(px,py,3.8,alpha*.5);
          }
        }
        pen.globalCompositeOperation="source-over";
      };
    }
    let elapsed=0, last=performance.now(), next=delay ?? Infinity;
    let burst=rain ? undefined : firework(-1.7);
    function draw(now:number){
      if(!reduced.matches) frame=requestAnimationFrame(draw);
      if(elapsed>0 && now-last<1000/32) return;
      const dt=Math.min(.08,(now-last)/1000);
      last=now;
      elapsed+=dt;
      pen.clearRect(0,0,w,h);
      for(const flake of flakes){
        flake.y+=dt*flake.speed;
        if(flake.y>h+5){flake.y=-5;flake.x=random(0,w);}
        const angle=elapsed*flake.spin+flake.phase;
        const px=flake.x+Math.sin(angle*.55)*Math.min(13,w*.08);
        const r=flake.r*(.65+.35*size);
        const shine=Math.abs(Math.cos(angle));
        if(r>1.8) glow(px,flake.y,r*3,.18*shine);
        pen.save();
        pen.translate(px,flake.y);
        pen.rotate(angle*.65);
        pen.globalAlpha=(.36+.64*shine)*Math.min(1,w/60);
        pen.fillStyle=flake.color;
        pen.fillRect(-r,-r*shine*.42,2*r,r*shine*.84+.3);
        pen.restore();
      }
      if(elapsed>=next){
        burst=firework(elapsed);
        next=elapsed+random(4.2,6.2);
      }
      burst?.(elapsed);
    }
    draw(last+1);
  }
  const observer=new ResizeObserver(restart);
  observer.observe(canvas);
  restart();
  document.addEventListener("visibilitychange",restart);
  reduced.addEventListener("change",restart);
  return ()=>{
    observer.disconnect();
    document.removeEventListener("visibilitychange",restart);
    reduced.removeEventListener("change",restart);
    cancelAnimationFrame(frame);
  };
}

export default function NewYearSides(){
  const left=useRef<HTMLCanvasElement>(null);
  const right=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const stopLeft=left.current && startDisplay(left.current,3.3);
    const stopRight=right.current && startDisplay(right.current,1.2);
    return ()=>{stopLeft?.();stopRight?.();};
  },[]);
  return <>
    <canvas aria-hidden="true" ref={left} className="ny27-side ny27-left"/>
    <canvas aria-hidden="true" ref={right} className="ny27-side ny27-right"/>
  </>;
}

export function GoldRain(){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    if(canvas.current) return startDisplay(canvas.current);
  },[]);
  return <canvas aria-hidden="true" ref={canvas} className="ny27-rain"/>;
}
