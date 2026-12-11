"use client"
import { createPortal } from 'react-dom'
import { useState, useEffect, useId, useRef, type ButtonHTMLAttributes, type CSSProperties } from 'react'

export interface CelebrateButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Optional effect boundary; defaults to the viewport. */
  getBounds?: () => HTMLElement | null
  mode?: 'local' | 'corners' | 'center'
  size?: 'sm' | 'md' | 'lg'
  baseColor?: string
  accentColor?: string
  palette?: 'dither' | 'party' | 'mono'
  particleCount?: number
  intensity?: 'low' | 'medium' | 'high'
  animated?: boolean
  onCelebrate?: () => void
  onAnimationComplete?: () => void
}
const ink = '#101940'
const shapes = [
  'M2 12Q18-2 29 13T58 18L55 32Q39 39 26 25T6 27Z',
  'M3 25Q15-4 35 8Q44 17 57 10L53 25Q39 34 29 21Q20 12 12 34Z',
  'M2 17Q15 3 29 12T57 12L54 25Q40 32 27 23T5 29Z',
  'M5 8H53V16Q44 20 53 24V32H5V24Q14 20 5 16Z',
  'M5 10H53V17Q47 20 53 23V30H5V23Q11 20 5 17Z',
  'M7 7H43L53 17V33H7Z',
  'M30 1L37 14L56 20L37 25L30 39L24 25L5 20L24 14Z',
]

export type CelebrateBurstOptions = Pick<CelebrateButtonProps, 'getBounds' | 'baseColor' | 'accentColor' | 'palette' | 'particleCount' | 'intensity' | 'animated' | 'mode' | 'onCelebrate' | 'onAnimationComplete'>

/** Render layer alongside your control; fire accepts its viewport anchor. */
export function useCelebrateBurst({baseColor='#1756ff', accentColor='#ffd528', palette='dither', particleCount, intensity='medium', animated=true, mode='local', getBounds, onCelebrate, onAnimationComplete}: CelebrateBurstOptions = {}) {
  const uid = 'celebrate-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [mounted,setMounted]=useState(false)
  useEffect(()=>setMounted(true),[])
  const layer = useRef<SVGSVGElement>(null)
  const frame = useRef(0)
  const complete = useRef(onAnimationComplete)
  complete.current = onAnimationComplete
  const stop = () => { cancelAnimationFrame(frame.current); frame.current=0; layer.current?.replaceChildren() }
  useEffect(() => {
    const query=matchMedia('(prefers-reduced-motion: reduce)')
    query.addEventListener('change', stop)
    window.addEventListener('resize',stop)
    window.addEventListener('scroll',stop,true)
    return () => { stop(); query.removeEventListener('change', stop);window.removeEventListener('resize',stop);window.removeEventListener('scroll',stop,true) }
  }, [])
  useEffect(() => { if (!animated) stop() }, [animated])
  function fire(anchor?: HTMLElement) {
    stop(); onCelebrate?.()
    if (!animated || matchMedia('(prefers-reduced-motion: reduce)').matches) { complete.current?.(); return }
    const svg=layer.current
    if (!svg) return
    const rect=anchor?.getBoundingClientRect()
    const bounds=getBounds?.()?.getBoundingClientRect()
    const left=bounds?.left??0, top=bounds?.top??0, width=bounds?.width??innerWidth, height=bounds?.height??innerHeight
    if(width<=0||height<=0)return
    Object.assign(svg.style,{left:`${left}px`,top:`${top}px`,width:`${width}px`,height:`${height}px`,right:'auto',bottom:'auto'})
    const origin={x:mode==='local'&&rect?rect.left+rect.width/2-left:width/2,y:mode==='local'&&rect?rect.top+8-top:height/2}
    svg.setAttribute('viewBox',`0 0 ${width} ${height}`)
    const ns='http://www.w3.org/2000/svg'
    function node(tag: string, attrs: Record<string,string|number>, parent: Element=svg!) {
      const el=document.createElementNS(ns,tag)
      Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v))); parent.appendChild(el); return el
    }
    const colors=palette==='mono' ? [baseColor,'#96adff','#dce5ff'] : [baseColor,accentColor,'#ff8619','#80bdff',...(palette==='party'?['#ff53a5','#13d8b0','#a27aff']:[])]
    const wave=node('g', {fill:baseColor})
    for(let y=-120;mode!=='corners'&&y<0;y+=9) for(let x=-150;x<=150;x+=9) {
      const d=Math.hypot(x,y)/155
      if(d<1) node('circle',{cx:x,cy:y,r:Math.max(.4,2*(1-d))},wave)
    }
    const rays=node('g',{fill:accentColor})
    for(const a of (mode==='corners'?[]:[-65,-40,0,40,65])) node('path',{d:'M-3-28L-7-62Q0-71 7-62L3-28Z',transform:`rotate(${a})`},rays)
    const count=typeof particleCount==='number'&&Number.isFinite(particleCount)?Math.min(160,Math.max(0,Math.round(particleCount))):(mode==='corners'?112:48)
    const power={low:.75,medium:1,high:1.22}[intensity]
    const particles=Array.from({length:count},(_,i)=>{
      const index=mode==='corners'?Math.floor(i/4):i
      const major=mode==='corners'?index<Math.ceil(count/4*.3):i<Math.ceil(count*.25), kind=index%7
      const g=node('g',{})
      const color=colors[index%colors.length]
      if(major) {
        node('path',{d:shapes[kind],fill:color,stroke:ink,'stroke-width':2,'stroke-linejoin':'round'},g)
        node('path',{d:kind<3?'M29 13Q40 24 55 20L55 29Q39 34 29 22Z':'M38 9H45V30H38Z',fill:ink,opacity:.18},g)
        node('path',{d:shapes[kind],fill:`url(#${uid}-dots)`,opacity:.45},g)
        if(kind===3) node('path',{d:'M20 19L26 25L38 14',fill:'none',stroke:'white','stroke-width':3,'stroke-linecap':'round'},g)
      } else if(index%3===0) node('path',{d:shapes[6],fill:color},g)
      else node(index%2?'rect':'circle',index%2?{x:15,y:12,width:30,height:12,rx:6,fill:color}:{cx:30,cy:20,r:7,fill:color},g)
      const corner=i%4, right=corner%2===1, bottom=corner>=2
      const a=mode==='corners' ? (bottom?(right?-Math.PI*.75:-Math.PI*.25):(right?Math.PI*.75:Math.PI*.25))+(((index*.61803398875)%1)-.5)*1.48 : -Math.PI/2+(Math.random()-.5)*1.9
      // Ballistic height scales with velocity squared: sqrt(1.1) adds 10% height.
      // Interleave near / middle / outer rings, rather than a narrow random-speed cluster.
      const reach=Math.min(285,Math.min(width,height)*.36)
      const ring=(index%3)/2
      const distance=reach*(.38+ring*.52+((index*.41421356)%1)*.1)
      const speed=(mode==='corners'?distance*4.3:(190+Math.random()*150)*Math.sqrt(1.1))*power
      const startX=18+((index*.75487766)%1)*36
      const startY=18+((index*.56984029)%1)*36
      return {g,x:mode==='corners'?(right?width-startX:startX):origin.x+(Math.random()-.5)*35,y:mode==='corners'?(bottom?height-startY:startY):origin.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,spin:(Math.random()-.5)*170,angle:Math.random()*100,s:major?.55+Math.random()*.23:.2+Math.random()*.2,life:mode==='corners'?2.15+Math.random()*.7:2.1+Math.random()*.8,kind}
    })
    const start=performance.now(); let previous=start
    function tick(now:number) {
      const t=(now-start)/1000,dt=Math.min(.035,(now-previous)/1000);previous=now
      wave.setAttribute('transform',`translate(${origin.x} ${origin.y}) scale(${.4+t*2})`);wave.setAttribute('opacity',String(Math.max(0,1-t/0.45)))
      rays.setAttribute('transform',`translate(${origin.x} ${origin.y}) scale(${.7+t})`);rays.setAttribute('opacity',String(Math.max(0,1-t/.3)))
      for(const p of particles) {
        const drag=Math.exp(-dt*(mode==='corners'?4.3:.75))
        p.vx*=drag
        if(mode==='corners')p.vy*=drag
        p.vy+=(mode==='corners'?150:240)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt
        const flip=p.kind<6?Math.cos(t*(p.kind<3?6:3)+p.angle):1
        p.g.setAttribute('transform',`translate(${p.x+Math.sin(t*5+p.angle)*t*5} ${p.y}) rotate(${p.angle+t*p.spin}) scale(${p.s} ${p.s*flip}) translate(-30 -20)`)
        p.g.setAttribute('opacity',String(Math.max(0,Math.min(1,(p.life-t)/(mode==='corners'?.9:.45)))))
      }
      if(t<(mode==='corners'?2.9:3)) frame.current=requestAnimationFrame(tick)
      else {stop();complete.current?.()}
    }
    frame.current=requestAnimationFrame(tick)
  }
  const effectLayer=mounted ? createPortal(<><svg width="0" height="0" aria-hidden="true" style={{position:'absolute'}}><defs><pattern id={`${uid}-dots`} width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill={ink}/></pattern></defs></svg><svg ref={layer} aria-hidden="true" width="100%" height="100%" style={{position:'fixed',inset:0,pointerEvents:'none',overflow:'hidden',zIndex:1000}} /></>,document.body) : null
  return { fire, layer:effectLayer }
}

export function CelebrateButton({children='Celebrate',size='md',baseColor='#1756ff',accentColor='#ffd528',palette='dither',particleCount,intensity='medium',mode='local',getBounds,animated=true,onCelebrate,onAnimationComplete,onClick,className='',style,disabled,onPointerMove,onPointerLeave,onPointerCancel,onBlur,...props}:CelebrateButtonProps) {
  const root=useRef<HTMLSpanElement>(null)
  function resetTilt() {
    const el=root.current
    if(!el)return
    for(const name of ['--cb-rx','--cb-ry','--cb-sx','--cb-sy']) el.style.removeProperty(name)
  }
  useEffect(()=>{
    const query=matchMedia('(prefers-reduced-motion: reduce)')
    resetTilt()
    query.addEventListener('change',resetTilt)
    window.addEventListener('blur',resetTilt)
    return()=>{query.removeEventListener('change',resetTilt);window.removeEventListener('blur',resetTilt)}
  },[animated,disabled])
  const uid='cb-'+useId().replace(/[^a-zA-Z0-9_-]/g,'')
  const burst=useCelebrateBurst({baseColor,accentColor,palette,particleCount,intensity,mode,getBounds,animated,onCelebrate,onAnimationComplete})
  return <span ref={root} className="celebrate-root" data-no-motion={!animated || undefined} style={{'--cb-base':baseColor,'--cb-accent':accentColor,'--cb-accent-shade':`color-mix(in srgb, ${accentColor} 78%, #101940)`,'--cb-accent-light':`color-mix(in srgb, ${accentColor} 65%, white)`} as CSSProperties}>
    <style>{`
 .celebrate-root{display:inline-flex;position:relative;max-width:100%;isolation:isolate}.celebrate-button{position:relative;transform:perspective(700px) rotateX(var(--cb-rx,0deg)) rotateY(var(--cb-ry,0deg));transition:transform 260ms cubic-bezier(.22,.75,.25,1);transform-origin:50% 65%;border:2.5px solid #101940;border-radius:24px;background:linear-gradient(110deg,var(--cb-accent) 35%,var(--cb-accent) 65%,var(--cb-accent-shade));padding:0 0 11px;color:white;cursor:pointer;font:600 19px/1.2 system-ui;max-width:100%;box-shadow:inset 0 -2px 0 #101940,inset 0 -5px 0 var(--cb-accent)}.celebrate-ground{position:absolute;pointer-events:none;inset:15px -6px -8px 7px;border-radius:24px;background:radial-gradient(var(--cb-base) .65px,transparent .9px) 0 0/3px 3px;opacity:.45;z-index:-1;transform:translate(var(--cb-sx,0px),var(--cb-sy,0px));transition:transform 260ms ease-out}.celebrate-button:after{content:'';position:absolute;right:8px;bottom:2px;width:38%;height:10px;background:radial-gradient(#101940 .65px,transparent .9px) 0 0/3px 3px;border-radius:0 0 20px 0;opacity:.28;pointer-events:none}.celebrate-face{position:relative;display:flex;align-items:center;justify-content:center;gap:9px;padding:16px 38px 16px 32px;background:var(--cb-base);border:2.5px solid #101940;border-radius:22px;margin:-2.5px -2.5px 0;transform:translateY(0);transition:transform 180ms cubic-bezier(.2,.8,.2,1);overflow:hidden}.celebrate-shell{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.celebrate-label{position:relative;overflow-wrap:anywhere;min-width:0;letter-spacing:-.3px}.celebrate-button:not(:disabled):hover .celebrate-face{transform:translateY(-2px)}.celebrate-button:not(:disabled):active .celebrate-face{transform:translateY(5px);transition-duration:60ms}.celebrate-button:focus-visible{outline:3px dashed var(--cb-base);outline-offset:7px}.celebrate-button:disabled{opacity:.5;cursor:not-allowed}.celebrate-button[data-size=sm]{font-size:15px}.celebrate-button[data-size=sm] .celebrate-face{padding:12px 30px 12px 25px}.celebrate-button[data-size=lg]{font-size:23px}.celebrate-button[data-size=lg] .celebrate-face{padding:21px 47px 21px 39px}.celebrate-button[data-size=sm]{border-radius:18px}.celebrate-button[data-size=sm] .celebrate-face{border-radius:16px}.celebrate-button[data-size=lg]{border-radius:28px}.celebrate-button[data-size=lg] .celebrate-face{border-radius:26px}.celebrate-rays{position:absolute;right:-21px;top:-39px;z-index:3;overflow:visible;opacity:0;transform:translateY(4px);transition:opacity 160ms,transform 220ms;pointer-events:none}.celebrate-button:not(:disabled):is(:hover,:focus-visible) .celebrate-rays{opacity:1;transform:translateY(0)}.celebrate-rays path{transform-origin:12px 32px;animation:cb-ray 850ms ease-in-out infinite alternate;animation-play-state:paused}.celebrate-button:not(:disabled):is(:hover,:focus-visible) .celebrate-rays path{animation-play-state:running}.celebrate-rays path:nth-child(2){animation-delay:100ms}.celebrate-rays path:nth-child(3){animation-delay:200ms}@keyframes cb-ray{to{transform:scaleY(.78);opacity:.65}}@media(prefers-reduced-motion:reduce){.celebrate-rays,.celebrate-rays path{animation:none!important;transition:none!important}}.celebrate-root[data-no-motion] .celebrate-rays path{animation:none}.celebrate-stage{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:1000}.celebrate-root[data-no-motion] .celebrate-face{transition:none;transform:none!important}@media(prefers-reduced-motion:reduce){.celebrate-face{transition:none!important;transform:none!important}}
`}</style>
    {burst.layer}
    <span className="celebrate-ground" aria-hidden="true"/>
    <style>{`.celebrate-root[data-no-motion] .celebrate-button,.celebrate-root[data-no-motion] .celebrate-ground{transform:none;transition:none}@media(prefers-reduced-motion:reduce){.celebrate-button,.celebrate-ground{transform:none!important;transition:none!important}}`}</style>
    <button {...props} disabled={disabled} type={props.type??'button'} data-size={size} className={`celebrate-button ${className}`} style={style} onPointerMove={event=>{
      onPointerMove?.(event)
      if(event.defaultPrevented||disabled||!animated||event.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
      const el=root.current;if(!el)return
      const rect=el.getBoundingClientRect()
      const x=Math.max(-1,Math.min(1,(event.clientX-rect.left)/rect.width*2-1))
      const y=Math.max(-1,Math.min(1,(event.clientY-rect.top)/rect.height*2-1))
      el.style.setProperty('--cb-rx',`${-y*6}deg`);el.style.setProperty('--cb-ry',`${x*8}deg`)
      el.style.setProperty('--cb-sx',`${-x*4}px`);el.style.setProperty('--cb-sy',`${y*2}px`)
    }} onPointerLeave={event=>{onPointerLeave?.(event);resetTilt()}} onPointerCancel={event=>{onPointerCancel?.(event);resetTilt()}} onBlur={event=>{onBlur?.(event);resetTilt()}} onClick={e=>{onClick?.(e);if(e.defaultPrevented)return;burst.fire(e.currentTarget)}}>
      <svg className="celebrate-rays" width="40" height="35" viewBox="0 0 40 35" aria-hidden="true" fill={accentColor}><path d="M9 24L5 6Q8 2 12 6L12 24Z"/><path d="M17 25L21 7Q26 5 28 10L20 26Z"/><path d="M25 29L34 17Q39 17 39 22L27 32Z"/></svg>
      <span className="celebrate-face">
        <svg className="celebrate-shell" viewBox="0 0 280 78" preserveAspectRatio="none" aria-hidden="true">
          <defs><pattern id={`${uid}-edge`} width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill={ink}/></pattern></defs>
          <path d="M3 32C4 14 17 2 37 2H241C260 2 273 13 277 30C271 13 258 4 240 4H38C20 4 8 14 3 32Z" fill="#c6d3ff" opacity=".65"/>
          <path d="M6 33C5 20 19 6 39 6H111C123 6 120 9 109 11C79 15 52 11 33 19C17 26 10 37 8 37Q6 37 6 33Z" fill="#b9ceff" opacity=".48"/>
          <path d="M252 12Q277 21 277 44Q277 66 251 73L242 64Q265 55 263 34Z" fill={`url(#${uid}-edge)`} opacity=".35"/>
          
        </svg>
        <svg aria-hidden="true" width="1.35em" height="1.35em" viewBox="0 0 48 48" style={{position:'relative',flexShrink:0}}>
          <path d="M24 3Q27 18 31 19L44 24L31 29Q27 30 24 45Q21 30 17 29L4 24L17 19Q21 18 24 3Z" transform="translate(0 1)" fill={ink} stroke={ink} strokeWidth="2.5" strokeLinejoin="round"/>
          <path d="M24 3Q27 18 31 19L44 24L31 29Q27 30 24 45Q21 30 17 29L4 24L17 19Q21 18 24 3Z" fill={accentColor} stroke={ink} strokeWidth="2.5" strokeLinejoin="round"/>
          <path d="M24 8L24 24L39 24L29 28L24 39L22 27L11 24L22 22Z" fill="var(--cb-accent-shade)"/>
          <path d="M24 8L22 21L10 24L20 18Z" fill="var(--cb-accent-light)"/>
        </svg><span className="celebrate-label">{children}</span>
      </span>
    </button>
  </span>
}



