type Personality = {name:string;requirement:string;icon:'diamond'|'signal'|'orbit'|'grid'};

const featured:Personality[] = [
  {name:'Diamond Hands',requirement:'Requires matched purchase and sale lots to establish holding duration.',icon:'diamond'},
  {name:'Pump.fun Trench Warrior',requirement:'Requires verified, frequent Pump.fun or micro-cap activity and sufficient coverage.',icon:'signal'},
];
const dna:Personality[] = [
  {name:'Pathfinder',requirement:'Requires verified early interactions relative to the earliest known token pools.',icon:'orbit'},
  {name:'Sniper',requirement:'Requires reliable matched lots and evidence of short holding intervals.',icon:'signal'},
  {name:'Strategist',requirement:'Requires a defined rule based on available, sufficiently sampled Trading DNA dimensions.',icon:'orbit'},
  {name:'Jito Validator Saint',requirement:'Requires verified staking or Jito exposure; it would not establish validator operation.',icon:'diamond'},
  {name:'NFT Museum Curator',requirement:'Requires verified NFT holdings, including compressed NFTs where coverage supports them.',icon:'grid'},
  {name:'Long-Term Holder',requirement:'Deferred until reliable opening balances and continuous holding history are available.',icon:'diamond'},
];
const identity:Personality[] = [
  {name:'DeFi Native',requirement:'At least 60% of classified initiated transactions involve supported lending, staking or liquidity activity.',icon:'orbit'},
  {name:'Active Trader',requirement:'At least 70% of classified initiated transactions are verified swaps.',icon:'signal'},
  {name:'Ecosystem Explorer',requirement:'At least five supported protocols, with none exceeding 50% of protocol-attributed transactions.',icon:'orbit'},
  {name:'Specialist',requirement:'At least 75% of protocol-attributed transactions use one protocol, with at least 10 attributed transactions.',icon:'diamond'},
  {name:'Consistent Participant',requirement:'Initiated activity on at least 70% of days in the reporting period.',icon:'grid'},
];

function Badge({item}:{item:Personality}) {
  return <article className={`personality-card personality-icon-${item.icon}`}>
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {item.icon==='diamond' ? <path d="M20 34 34 19h32l14 15-30 47L20 34Zm0 0h60M34 19l8 15 8 47 8-47 8-15"/> : item.icon==='signal' ? <><path d="M18 71h64M23 60l15-19 13 13 25-31M65 23h11v11"/><circle cx="26" cy="28" r="6"/></> : item.icon==='orbit' ? <><circle cx="50" cy="50" r="11"/><ellipse cx="50" cy="50" rx="39" ry="19" transform="rotate(-35 50 50)"/><circle cx="76" cy="27" r="4"/></> : <><rect x="21" y="21" width="24" height="24" rx="3"/><rect x="55" y="21" width="24" height="24" rx="3"/><rect x="21" y="55" width="24" height="24" rx="3"/><rect x="55" y="55" width="24" height="24" rx="3"/></>}
    </svg>
    <span>NOT ENOUGH DATA</span><h3>{item.name}</h3><p>{item.requirement}</p>
  </article>;
}

export default function PersonalityBadges() {
  return <section className="personality-badges" aria-labelledby="personality-title">
    <div className="personality-intro"><h2 id="personality-title">Meet the personalities.</h2><p>These are proposed badges, not awards. Current data cannot establish whether this wallet qualifies.</p></div>
    <div className="personality-grid">{featured.map(item=><Badge item={item} key={item.name}/>)}</div>
    <details className="personality-catalog"><summary>Explore all proposed personalities <span aria-hidden="true">+</span></summary>
      <h3>Trading DNA &amp; on-chain activity</h3><p>These concepts need verified underlying data and final scoring thresholds.</p>
      <div className="personality-grid">{dna.map(item=><Badge item={item} key={item.name}/>)}</div>
      <h3>Activity identities</h3><p>The proposed rules also require at least 20 initiated transactions, 80% classification and adequate period coverage. They are evaluated in the listed order.</p>
      <div className="personality-grid">{identity.map(item=><Badge item={item} key={item.name}/>)}</div>
      <details className="personality-roast"><summary>Show optional roast-mode concept <span aria-hidden="true">+</span></summary><p>Exit Liquidity Philanthropist would require sufficient matched trades and documented poor entry/exit performance. This negative label is opt-in, unavailable, and is not an assessment of this wallet.</p></details>
    </details>
    <p className="personality-note">An unavailable badge doesn’t mean the wallet didn’t qualify. These concepts are separate from the available Wallet Legends rules.</p>
  </section>;
}
