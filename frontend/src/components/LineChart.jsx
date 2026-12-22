import {memo,useEffect,useMemo,useRef,useState} from "react"

function niceTicks(lo,hi,count){
  const span=hi-lo||1
  const raw=span/Math.max(1,count-1)
  const mag=Math.pow(10,Math.floor(Math.log10(raw)))
  const norm=raw/mag
  const step=(norm<=1?1:norm<=2?2:norm<=5?5:10)*mag
  const out=[]
  for(let v=Math.ceil(lo/step)*step;v<=hi+step*1e-6;v+=step)out.push(Number(v.toPrecision(12)))
  return out
}

const margin={top:10,right:14,bottom:26,left:58}

function LineChart({points,height=230,domain,ticks,baseline,color="ink",dotcolor,yformat,tipvalue,label,animate}){
  const wrap=useRef(null)
  const [width,setwidth]=useState(640)
  const [hover,sethover]=useState(null)

  useEffect(()=>{
    const el=wrap.current
    if(!el)return
    setwidth(Math.max(260,Math.floor(el.clientWidth)||640))
    if(typeof ResizeObserver==="undefined")return
    const ro=new ResizeObserver(entries=>{
      setwidth(Math.max(260,Math.floor(entries[0].contentRect.width)))
    })
    ro.observe(el)
    return()=>ro.disconnect()
  },[])

  const iw=width-margin.left-margin.right
  const ih=height-margin.top-margin.bottom

  const geo=useMemo(()=>{
    const n=points.length
    const ys=points.map(p=>p.y)
    let lo=domain?domain[0]:Math.min(...ys)
    let hi=domain?domain[1]:Math.max(...ys)
    if(!domain){
      const pad=(hi-lo||Math.abs(hi)||1)*0.1
      lo-=pad
      hi+=pad
    }
    const yt=(ticks||niceTicks(lo,hi,5)).filter(t=>t>=lo-1e-9&&t<=hi+1e-9)
    const X=i=>margin.left+(n<2?iw/2:i/(n-1)*iw)
    const Y=v=>margin.top+(1-(v-lo)/(hi-lo))*ih
    const d=points.map((p,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Y(p.y).toFixed(1)).join("")
    const count=Math.max(2,Math.min(7,Math.floor(iw/110)))
    const idx=[...new Set(Array.from({length:count},(_,k)=>Math.round(k/(count-1)*(n-1))))]
    return {yt,X,Y,d,idx,n}
  },[points,width,height,domain,ticks,iw,ih])

  function move(e){
    const r=e.currentTarget.getBoundingClientRect()
    const i=Math.round((e.clientX-r.left-margin.left)/iw*(geo.n-1))
    sethover(Math.max(0,Math.min(geo.n-1,i)))
  }

  const hp=hover!=null?points[hover]:null
  const hx=hover!=null?geo.X(hover):0

  return(
    <div ref={wrap} className="relative" style={{height}}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} onPointerMove={move} onPointerLeave={()=>sethover(null)} style={{display:"block",touchAction:"pan-y"}}>
        {geo.yt.map(t=>(
          <g key={t}>
            <line x1={margin.left} x2={width-margin.right} y1={geo.Y(t)} y2={geo.Y(t)} stroke="currentColor" strokeOpacity="0.12"/>
            <text x={margin.left-8} y={geo.Y(t)} textAnchor="end" dominantBaseline="middle" fontSize="12" fill="currentColor" fillOpacity="0.65">{yformat?yformat(t):t}</text>
          </g>
        ))}
        {baseline!=null&&<line x1={margin.left} x2={width-margin.right} y1={geo.Y(baseline)} y2={geo.Y(baseline)} stroke="currentColor" strokeOpacity="0.5" strokeDasharray="3 3"/>}
        <line x1={margin.left} x2={width-margin.right} y1={height-margin.bottom} y2={height-margin.bottom} stroke="currentColor" strokeOpacity="0.4"/>
        {geo.idx.map(i=>(
          <text key={i} x={geo.X(i)} y={height-8} textAnchor={i===0?"start":i===geo.n-1?"end":"middle"} fontSize="12" fill="currentColor" fillOpacity="0.65">{points[i].label}</text>
        ))}
        <path d={geo.d} fill="none" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" className={animate?"fade-in":undefined} style={{stroke:`hsl(var(--${color}))`}}/>
        {dotcolor&&geo.n<=80&&points.map((p,i)=>(
          <circle key={i} cx={geo.X(i)} cy={geo.Y(p.y)} r="3.5" style={{fill:`hsl(var(--${dotcolor(p)}))`,stroke:"hsl(var(--surface))",strokeWidth:1.5}}/>
        ))}
        {hp&&(
          <>
            <line x1={hx} x2={hx} y1={margin.top} y2={height-margin.bottom} stroke="currentColor" strokeOpacity="0.3"/>
            <circle cx={hx} cy={geo.Y(hp.y)} r="4.5" style={{fill:`hsl(var(--${color}))`,stroke:"hsl(var(--surface))",strokeWidth:2}}/>
          </>
        )}
      </svg>
      {hp&&(
        <div className="popover pointer-events-none absolute top-1 px-3 py-2 text-sm" style={{left:Math.min(Math.max(hx-70,margin.left),Math.max(margin.left,width-170))}}>
          <p className="font-semibold">{hp.full}</p>
          <p className="num">{tipvalue?tipvalue(hp):hp.y}</p>
        </div>
      )}
    </div>
  )
}

export default memo(LineChart)
