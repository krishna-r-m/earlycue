import {memo,useState} from "react"
import StarButton from "./StarButton.jsx"
import {money,pctchange,sign} from "../lib.js"

const Row=memo(function Row({w,onticker,ontoggle}){
  return(
    <li className="flex items-center">
      <button type="button" onClick={()=>onticker(w.symbol)} className="flex min-w-0 flex-1 items-center justify-between gap-3 py-2 text-left hover:bg-paper">
        <span className="min-w-0">
          <span className="num block font-semibold">{w.symbol}</span>
          <span className="block truncate text-xs text-mute">{w.name}</span>
        </span>
        <span className="shrink-0 text-right">
          {w.price!=null?(
            <>
              <span className="num block text-sm font-semibold">{money(w.price,w.currency)}</span>
              <span className={"num block text-xs font-semibold "+sign(w.change_pct)}>{w.change_pct!=null?pctchange(w.change_pct):""}</span>
            </>
          ):<span className="block text-xs text-mute">No price yet</span>}
        </span>
      </button>
      <StarButton on={true} onclick={()=>ontoggle(w.symbol)}/>
    </li>
  )
})

function savedopen(){
  try{
    return localStorage.getItem("mp_watch_open")!=="0"
  }catch{
    return true
  }
}

export default function WatchlistMenu({items,market,onticker,ontoggle}){
  const [open,setopen]=useState(savedopen)

  function toggle(){
    setopen(o=>{
      try{
        localStorage.setItem("mp_watch_open",o?"0":"1")
      }catch{}
      return !o
    })
  }

  return(
    <section aria-label="Your watchlist" className="panel mb-6 p-4">
      <button type="button" aria-expanded={open} aria-controls="watchlist-body" onClick={toggle} className="flex w-full items-center justify-between gap-3 text-left">
        <span className="sec flex-1">Watchlist <span className="num text-sm font-normal text-mute">({items.length})</span></span>
        <span aria-hidden="true" className={"acc-icon "+(open?"is-open":"")}/>
      </button>
      <div id="watchlist-body" className={"acc-panel "+(open?"is-open":"")}>
        <div className="acc-inner">
          {items.length===0?(
            <p className="pt-3 text-sm text-mute">You've got nothing in your {market==="US"?"US":"Indian"} watchlist yet. Tap the star next to any stock to add it.</p>
          ):(
            <>
              <ul className="mt-3 divide-y divide-rule border-y border-rule">
                {items.map(w=><Row key={w.symbol} w={w} onticker={onticker} ontoggle={ontoggle}/>)}
              </ul>
              <p className="mt-2 text-xs text-mute">Biggest price move first. Showing {market==="US"?"US":"Indian"} stocks only.</p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
