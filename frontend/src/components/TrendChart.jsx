import {useMemo} from "react"
import LineChart from "./LineChart.jsx"
import {signed} from "../lib.js"

const domain=[-1,1]
const ticks=[-1,0,1]

function short(t,g){
  return new Date(t).toLocaleString([],g==="day"?{day:"numeric",month:"short"}:{hour:"numeric"})
}

function long(t,g){
  return new Date(t).toLocaleString([],g==="day"?{day:"numeric",month:"short",year:"numeric"}:{day:"numeric",month:"short",hour:"numeric"})
}

const dot=p=>p.y>0.05?"bull":p.y<-0.05?"bear":"flat"
const tip=p=>`Score ${signed(p.y)}, ${p.count} articles`

export default function TrendChart({data,granularity,height=230,label,animate=false}){
  const points=useMemo(()=>(data||[]).map(d=>({label:short(d.t,granularity),full:long(d.t,granularity),y:d.score,count:d.count})),[data,granularity])
  if(points.length<2){
    return(
      <p className="panel p-5 text-sm text-mute">
        {label||"The trend"} needs articles from at least two {granularity==="day"?"days":"hours"}. It fills in as new stories arrive.
      </p>
    )
  }
  return(
    <div className="panel p-4 text-ink">
      <LineChart points={points} height={height} domain={domain} ticks={ticks} baseline={0} color="ink" dotcolor={dot} yformat={v=>v>0?"+"+v:String(v)} tipvalue={tip} label={`${label||"Average sentiment"} score over time`} animate={animate}/>
    </div>
  )
}
