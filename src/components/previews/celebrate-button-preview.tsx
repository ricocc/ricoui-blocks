import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CelebrateButton, type CelebrateButtonProps } from '../../../registry/celebrate-button'
import { PreviewControls } from '../site/preview-controls'
import { PreviewThemeControl } from '../site/preview-theme-control'
export default function CelebrateButtonPreview() {
  const root=useRef<HTMLDivElement>(null)
  const [host,setHost]=useState<HTMLElement|null>(null)
  const [label,setLabel]=useState('Celebrate'), [size,setSize]=useState<CelebrateButtonProps['size']>('md')
  const [baseColor,setBase]=useState('#1756ff'),[accentColor,setAccent]=useState('#ffd528')
  const [palette,setPalette]=useState<CelebrateButtonProps['palette']>('dither'),[intensity,setIntensity]=useState<CelebrateButtonProps['intensity']>('medium')
  const [particleCount,setCount]=useState(48),[animated,setAnimated]=useState(true),[theme,setTheme]=useState<'light'|'dark'>('light')
  useEffect(()=>setHost(root.current?.closest<HTMLElement>('.detail-preview')??null),[])
  useEffect(()=>{if(!host)return;host.dataset.previewTheme=theme;return()=>{delete host.dataset.previewTheme}},[host,theme])
  const [mode,setMode]=useState<CelebrateButtonProps['mode']>('local')
  const values={mode,size,baseColor,accentColor,palette,intensity,particleCount,animated}
  return <div ref={root} style={{display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',gap:32,minHeight:420,width:'100%',padding:'100px 20px 60px'}}>
    <style>{`.detail-preview[data-component="celebrate-button"][data-preview-theme="dark"]{background:#171c28}.detail-preview[data-component="celebrate-button"][data-preview-theme="light"]{background:#f3f5f8}`}</style>
    <CelebrateButton {...values} getBounds={()=>host??root.current} style={{fontFamily:"var(--font-sans)",fontWeight:600}}>{label}</CelebrateButton>
    <div className="celebrate-palette-options" role="group" aria-label="Particle Palette" data-theme={theme}>
      {(['dither','party','mono'] as const).map(option=><button key={option} type="button" aria-pressed={palette===option} onClick={()=>setPalette(option)}>{option[0].toUpperCase()+option.slice(1)}</button>)}
    </div>
    <style>{`
      .celebrate-palette-options{display:flex;gap:4px;padding:4px;border:1px solid #dce1eb;border-radius:10px;background:#e9edf4;color:#586478}
      .celebrate-palette-options button{border:0;border-radius:7px;padding:7px 12px;background:transparent;color:inherit;font:500 12px/1.3 var(--font-sans);cursor:pointer}
      .celebrate-palette-options button[aria-pressed="true"]{background:#fff;color:#1756ff;box-shadow:0 1px 3px #10194014}
      .celebrate-palette-options button:focus-visible{outline:2px solid #7196ff;outline-offset:2px}
      .celebrate-palette-options[data-theme="dark"]{background:#222b3b;border-color:#354157;color:#b5c0d2}
      .celebrate-palette-options[data-theme="dark"] button[aria-pressed="true"]{background:#354157;color:#d6e2ff}
    `}</style>
    {host&&createPortal(<PreviewControls onReset={()=>{setMode('local');setLabel('Celebrate');setSize('md');setBase('#1756ff');setAccent('#ffd528');setPalette('dither');setIntensity('medium');setCount(48);setAnimated(true);setTheme('light')}} prompt={{component:'CelebrateButton',slug:'celebrate-button',values:{...values,children:label}}}><div className="preview-settings">
      <label>Burst Position<select value={mode} onChange={e=>{setMode(e.target.value as typeof mode);setCount(e.target.value==='corners'?112:48)}}><option value="local">Button</option><option value="corners">Corners</option><option value="center">Center</option></select></label>
      <PreviewThemeControl value={theme} onChange={setTheme}/>
      <label>Button Label<input value={label} onChange={e=>setLabel(e.target.value)}/></label>
      <label>Button Size<select value={size} onChange={e=>setSize(e.target.value as typeof size)}>{['sm','md','lg'].map(v=><option key={v}>{v}</option>)}</select></label>
      <label>Base Color<input type="color" value={baseColor} onChange={e=>setBase(e.target.value)}/></label>
      <label>Accent Color<input type="color" value={accentColor} onChange={e=>setAccent(e.target.value)}/></label>
      <label>Particle Palette<select value={palette} onChange={e=>setPalette(e.target.value as typeof palette)}>{['dither','party','mono'].map(v=><option key={v}>{v}</option>)}</select></label>
      <label>Burst Intensity<select value={intensity} onChange={e=>setIntensity(e.target.value as typeof intensity)}>{['low','medium','high'].map(v=><option key={v}>{v}</option>)}</select></label>
      <label>Particle Count<input type="range" min="12" max="160" value={particleCount} onChange={e=>setCount(Number(e.target.value))}/></label>
      <label><input type="checkbox" checked={animated} onChange={e=>setAnimated(e.target.checked)}/>Animation</label>
    </div></PreviewControls>,host)}
  </div>
}
