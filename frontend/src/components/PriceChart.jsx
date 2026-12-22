import {useMemo} from "react"
import LineChart from "./LineChart.jsx"
import {money} from "../lib.js"

const compact=new Intl.NumberFormat([],{notation:"compact",maximumFractionDigits:2})

function axisLabel(t,range){
  const d=new Date(t)
  if(range==="1D")return d.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})
  if(range==="1W")return d.toLocaleDateString([],{weekday:"short"})+" "+d.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})
  if(range==="1M"||range==="3M"||range==="6M")return d.toLocaleDateString([],{day:"numeric",month:"short"})
  return d.toLocaleDateString([],{month:"short",year:"2-digit"})
}

function fullLabel(t,range){
  const d=new Date(t)
  if(range==="1D"||range==="1W")return d.toLocaleString([],{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})
  return d.toLocaleDateString([],{day:"numeric",month:"short",year:"numeric"})
}

export default function PriceChart({points,currency,range,up,animate,height=230}){
  const rows=useMemo(()=>points.map(p=>({label:axisLabel(p.t,range),full:fullLabel(p.t,range),y:p.c})),[points,range])
  const tip=p=>currency?money(p.y,currency):p.y.toLocaleString([],{maximumFractionDigits:2})
  return(
    <div className="panel p-4 text-ink">
      <LineChart points={rows} height={height} baseline={currency?null:100} color={up?"bull":"bear"} yformat={v=>compact.format(v)} tipvalue={tip} label="Price over time" animate={animate}/>
    </div>
  )
}
