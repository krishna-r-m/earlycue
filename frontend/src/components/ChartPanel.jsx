import {useEffect,useState} from "react"
import {api} from "../api.js"
import Segmented from "./Segmented.jsx"
import TrendChart from "./TrendChart.jsx"
import PriceChart from "./PriceChart.jsx"
import {money,pctchange,sign} from "../lib.js"

const ranges=[["1D","1D"],["1W","1W"],["1M","1M"],["3M","3M"],["6M","6M"],["1Y","1Y"],["5Y","5Y"],["MAX","Max"]].map(([value,label])=>({value,label}))
const days={"1D":1,"1W":7,"1M":30,"3M":90,"6M":180,"1Y":365,"5Y":365,"MAX":365}
const words={"1D":"the day","1W":"the week","1M":"the month","3M":"3 months","6M":"6 months","1Y":"the year","5Y":"5 years","MAX":"all time"}
const modes=[{value:"sentiment",label:"Sentiment"},{value:"price",label:"Price"}]

export default function ChartPanel({kind,symbol,market,sector,defaultrange="1M",sentimentTitle,priceTitle,note,refresh=0,animate}){
  const [range,setrange]=useState(defaultrange)
  const [hist,sethist]=useState(undefined)
  const [sent,setsent]=useState(undefined)
  const [mode,setmode]=useState(null)

  useEffect(()=>{
    setrange(defaultrange)
  },[defaultrange,kind,symbol,sector,market])

  useEffect(()=>{
    sethist(undefined)
    setsent(undefined)
  },[kind,symbol,sector,market,range])

  useEffect(()=>{
    let live=true
    const call=kind==="sector"?api.sectorHistory(sector,market,range):api.history(symbol,range)
    call.then(d=>{
      if(live)sethist(d)
    }).catch(()=>{
      if(live)sethist(null)
    })
    return()=>{live=false}
  },[kind,symbol,sector,market,range,refresh])

  useEffect(()=>{
    let live=true
    const d=days[range]
    const call=kind==="stock"?api.trend(symbol,d):api.pulse(market,Math.min(720,d*24),sector)
    call.then(r=>{
      if(live)setsent({data:r.trend,granularity:r.granularity})
    }).catch(()=>{
      if(live)setsent(null)
    })
    return()=>{live=false}
  },[kind,symbol,sector,market,range,refresh])

  const ready=sent!==undefined&&hist!==undefined
  const hasSent=!!sent&&!!sent.data&&sent.data.length>=2
  const hasPrice=!!hist&&hist.available&&hist.points.length>=2
  const both=hasSent&&hasPrice

  let shown
  if(mode==="price"&&hasPrice)shown="price"
  else if(mode==="sentiment"&&hasSent)shown="sentiment"
  else shown=hasSent?"sentiment":"price"

  return(
    <section>
      <h2 className="sec">{ready&&shown==="price"?priceTitle:sentimentTitle}</h2>
      <div className="mb-3 mt-3 flex flex-wrap items-center justify-between gap-3">
        {ready&&both?<Segmented label="Chart type" options={modes} value={shown} onchange={setmode}/>:<span/>}
        <Segmented label="Time range" options={ranges} value={range} onchange={setrange}/>
      </div>
      {!ready&&<div className="skeleton h-56 w-full" aria-busy="true"/>}
      {ready&&shown==="sentiment"&&(
        <>
          <TrendChart data={sent.data} granularity={sent.granularity} label={sentimentTitle} animate={animate}/>
          {days[range]>30&&<p className="mt-2 text-xs text-mute">Sentiment history is kept for 30 days, so this shows everything stored.</p>}
        </>
      )}
      {ready&&shown==="price"&&hasPrice&&(
        <>
          <p className="num mb-2 text-sm">
            {hist.currency?money(hist.last,hist.currency):hist.last.toLocaleString([],{maximumFractionDigits:2})}
            {hist.change_pct!=null&&<span className={"ml-3 font-semibold "+sign(hist.change_pct)}>{pctchange(hist.change_pct)}</span>}
            <span className="ml-2 text-mute">over {words[range]}</span>
          </p>
          <PriceChart points={hist.points} currency={hist.currency} range={range} up={(hist.change_pct||0)>=0} animate={animate}/>
          {kind==="sector"&&hist.basket.length>0&&(
            <p className="mt-2 text-xs text-mute">{note} Basket: {hist.basket.join(", ")}.</p>
          )}
        </>
      )}
      {ready&&shown==="price"&&!hasPrice&&(
        <p className="panel p-5 text-sm text-mute">
          {hasSent
            ?"Price history is not available for this range right now."
            :"There is no news sentiment for this range, and price history is not available right now. Try another range or check back in a moment."}
        </p>
      )}
    </section>
  )
}
