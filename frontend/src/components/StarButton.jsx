export default function StarButton({on,onclick,size="h-[18px] w-[18px]"}){
  const label=on?"Remove from watchlist":"Add to watchlist"
  return(
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={e=>{
        e.stopPropagation()
        onclick()
      }}
      className="shrink-0 p-1.5 text-ink hover:text-mute"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className={size} fill={on?"currentColor":"none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17.1 6.6 20l1.1-6.1-4.5-4.3 6.1-.8z"/>
      </svg>
    </button>
  )
}
