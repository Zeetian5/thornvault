// THORNVAULT — bury a card, it blooms back doubled.
// 96 cards · 12 wardens · 36 vaults · 24 charms · 18 boons · 3 soil lanes · 3 modes
export const SUITS = [
  { id:'AMBER',  color:'#f5a623', deep:'#8a4b08', glow:'#ffd97a', ability:'+2 nectar on win', tool:'sickle' },
  { id:'RUBY',   color:'#e8455a', deep:'#7c1226', glow:'#ff9db0', ability:'heal 1 heart on win', tool:'spade' },
  { id:'JADE',   color:'#2fbf8f', deep:'#0b5c40', glow:'#8ff5cf', ability:'+5 score on win', tool:'shears' },
  { id:'VIOLET', color:'#9a6bff', deep:'#3d1f8a', glow:'#cdb2ff', ability:'rival −4 score on win', tool:'wand' },
];
// counter cycle: AMBER > RUBY > JADE > VIOLET > AMBER (+3 power)
export const counters = (a,b)=> (a-b+4)%4===1;
const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K'];
const EPITHETS = ['Herald','Warden','Sower','Thorn','Petal','Root','Bloom','Gardener','Sentinel','Weaver','Watcher','Crown'];
// 96 cards = 4 suits × 12 ranks × 2 printings (plain + gilt)
export function makeCard(suit, rankIdx, gilt=false){
  const power = rankIdx+2;
  return { suit, rankIdx, rank:RANKS[rankIdx], power, gilt,
    name:`${EPITHETS[rankIdx]} of ${SUITS[suit].id[0]+SUITS[suit].id.slice(1).toLowerCase()}`,
    cost: Math.max(1, Math.round(power/4)), bloomed:false };
}
export function buildDeck(){
  const d=[];
  for(let s=0;s<4;s++) for(let r=0;r<12;r++){ d.push(makeCard(s,r)); d.push(makeCard(s,r,true)); }
  return d; // 96
}
export const WARDENS = [
  ['Maren Voss','Warden of the First Vault',0],['Tomas Rhee','Thorn Auditor',1],
  ['Ilya Brandt','Root Cartographer',2],['Sera Quill','Petal Duelist',3],
  ['Odo Fenwick','Compost Baron',0],['Vera Lindt','Glasshouse Judge',1],
  ['Casimir Holt','Vault Undertaker',2],['Nia Sorrel','Seed Thief',3],
  ['Bruno Ash','Cinder Gardener',0],['Petra Wynn','Maze Pruner',1],
  ['Silas Morrow','The Grafted Man',2],['Odessa Vale','Prime Warden of Vaults',3],
].map(([name,role,suit],i)=>({name,role,suit,tier:Math.floor(i/4),
  skin:['#f2c79b','#c98a5e','#8a5a3b','#f7d7b5'][i%4],
  hair:['#5a2d16','#22252e','#b8b0a4','#7a1f2b'][i%4],
  hat:['crown','cap','hood','brim'][i%4]}));
export const VAULTS = Array.from({length:36},(_,i)=>
  ['Ember Vault','Moss Vault','Glass Vault','Thorn Vault','Amber Vault','Root Vault'][i%6]+' '+(Math.floor(i/6)+1));
export const CHARMS = ['Brass Trowel','Seed Satchel','Rain Charm','Thorn Ring','Pollen Lens','Root Map',
 'Gilt Shears','Dew Flask','Ash Amulet','Vine Key','Bloom Bell','Soil Compass','Petal Fan','Bark Shield',
 'Honey Jar','Spore Orb','Frost Pruner','Sun Mirror','Moon Spade','Graft Knife',
 'Vault Token','Thorn Crown','Rain Barrel','Star Mulch'].map((name,i)=>({name,suit:i%4}));
export const BOONS = [
  ['Deep Roots','Bloom scores +4'],['Sharp Counter','Counter bonus +5 instead of +3'],
  ['Quick Bloom','Buried cards return in 2 turns'],['Thorn Shield','Lose a trick, keep your heart'],
  ['Wide Hand','Draw +1 card each turn'],['Early Crown','Win the vault at 200 score'],
  ['Rich Soil','Lane bonuses doubled'],['Second Seed','Bury 2 cards per turn'],
  ['Nectar Tap','+1 nectar every turn'],['Gilt Touch','Gilt cards +2 power'],
  ['Root Memory','Bloomed cards keep ×2 forever'],['Petal Storm','Win streaks score +3 more'],
  ['Glasshouse','See rival intent exactly'],['Compost Heart','Heal 1 when a card blooms'],
  ['Thorn Tithe','Rival loses 2 score per bloom'],['Sun Chaser','AMBER cards +1 power'],
  ['Night Garden','VIOLET cards +1 power'],['Vault Favor','Start each vault +20 score'],
].map(([name,text],i)=>({name,text,suit:i%4}));
export const LANES = [
  { id:'SUNBED',   bonus:'bloom +4 score', color:'#f5a623' },
  { id:'RAINBED',  bonus:'bloom heals 1',  color:'#38b6d9' },
  { id:'SHADEBED', bonus:'bloom +2 nectar',color:'#9a6bff' },
];
export const MODES = ['Campaign','Duel','Endless Vault'];

export function createWorld(rng=Math.random){
  const st = { screen:'table', turn:1, vault:1, mode:0, warden:0,
    playerScore:0, foeScore:0, playerHearts:5, foeHearts:5, nectar:4,
    playerHand:[], foeHand:[], foeCard:null, playerCard:null, soil:[],
    deck:[], discard:0, blooms:0, streak:0, bestStreak:0, buryMode:false, lane:0,
    boons:[], charmsWon:0, draft:[], log:[], banner:'', chain:0 };
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const hasBoon=n=>st.boons.some(b=>b.name===n);
  function startMatch(wardenIdx=0){
    st.warden=wardenIdx; st.deck=shuffle(buildDeck()); st.discard=0;
    st.playerHand=st.deck.splice(0,7); st.foeHand=st.deck.splice(0,7);
    st.playerScore=hasBoon('Vault Favor')?20:0; st.foeScore=0;
    st.playerHearts=5; st.foeHearts=5; st.nectar=4; st.turn=1;
    st.soil=[]; st.blooms=0; st.streak=0; st.chain=0; st.screen='table';
    foeLead();
  }
  function foeLead(){
    if(!st.foeHand.length) st.foeHand=st.deck.splice(0,5);
    st.foeCard=st.foeHand.splice(Math.floor(rng()*st.foeHand.length),1)[0];
    st.foeCard.power+=Math.floor(st.warden/4)*3+2; // warden tier bonus
    st.playerCard=null;
  }
  function intent(){
    if(!st.foeCard) return null;
    const c=st.foeCard;
    return { card:c, text:`Will lead ${c.rank} ${SUITS[c.suit].id} (${c.power})`,
      sub:`Summons a thorn if you bury`, chips:[`Streak ${st.streak}`,`Blooms ${st.blooms}`] };
  }
  function effPower(card, foe){
    let p=card.power*(card.bloomed?2:1);
    if(foe && counters(card.suit,foe.suit)) p+=hasBoon('Sharp Counter')?5:3;
    if(card.gilt&&hasBoon('Gilt Touch')) p+=2;
    return p;
  }
  function hint(){
    if(!st.foeCard) return '';
    let best=null;
    for(const c of st.playerHand){ const p=effPower(c,st.foeCard);
      if(p>st.foeCard.power&&(!best||p<best.p)) best={c,p}; }
    if(best) return `Hint: ${best.c.rank} ${SUITS[best.c.suit].id} ${best.p} beats ${st.foeCard.power} — take pot ${best.p+st.foeCard.power}`;
    return `Hint: nothing beats ${st.foeCard.power} — bury your weakest, it blooms ×2`;
  }
  function tickSoil(){
    const ready=st.soil.filter(s=>--s.turns<=0);
    st.soil=st.soil.filter(s=>s.turns>0);
    for(const s of ready){
      s.card.bloomed=true; st.playerHand.push(s.card); st.blooms++; st.chain=3;
      let gain=s.card.power*2+(hasBoon('Deep Roots')?4:0);
      if(s.lane===0) gain+=hasBoon('Rich Soil')?8:4;
      if(s.lane===1) st.playerHearts=Math.min(5,st.playerHearts+1);
      if(s.lane===2) st.nectar+=2;
      if(hasBoon('Compost Heart')) st.playerHearts=Math.min(5,st.playerHearts+1);
      if(hasBoon('Thorn Tithe')) st.foeScore=Math.max(0,st.foeScore-2);
      st.playerScore+=gain;
      st.log.unshift(`BLOOM! ${s.card.rank} ${SUITS[s.card.suit].id} in ${LANES[s.lane].id} +${gain}`);
    }
  }
  function endTurn(){
    st.turn++; if(hasBoon('Nectar Tap')) st.nectar++;
    tickSoil();
    while(st.playerHand.length<7&&st.deck.length) st.playerHand.push(st.deck.pop());
    if(hasBoon('Wide Hand')&&st.deck.length) st.playerHand.push(st.deck.pop());
    foeLead(); checkEnd();
  }
  function checkEnd(){
    const target=hasBoon('Early Crown')?200:220;
    if(st.playerScore>=target||st.foeHearts<=0){ st.screen='win'; }
    else if(st.foeScore>=target||st.playerHearts<=0){ st.screen='loss'; }
    return st.screen;
  }
  function playCard(idx){
    const c=st.playerHand[idx]; if(!c||st.screen!=='table') return;
    st.playerHand.splice(idx,1); st.playerCard=c; st.discard+=2;
    const p=effPower(c,st.foeCard), f=st.foeCard.power;
    if(p>f){
      st.streak++; st.bestStreak=Math.max(st.bestStreak,st.streak);
      let gain=p+f+(st.streak>=2?4:0)+(st.streak>=3?5:0);
      if(c.suit===0) st.nectar+=2;
      if(c.suit===1) st.playerHearts=Math.min(5,st.playerHearts+1);
      if(c.suit===2) gain+=5;
      if(c.suit===3) st.foeScore=Math.max(0,st.foeScore-4);
      st.playerScore+=gain;
      st.log.unshift(`Your ${c.rank} ${SUITS[c.suit].id} (${p}) beats ${f} +${gain}`);
    } else {
      st.streak=0; st.foeScore+=p+f;
      if(!hasBoon('Thorn Shield')) st.playerHearts--;
      st.log.unshift(`${st.foeCard.rank} ${SUITS[st.foeCard.suit].id} (${f}) beats your ${p}`);
    }
    st.log=st.log.slice(0,4);
    if(checkEnd()==='table') endTurn();
  }
  function buryCard(idx,lane=st.lane){
    const c=st.playerHand[idx]; if(!c||st.screen!=='table') return;
    st.playerHand.splice(idx,1); st.chain=1;
    st.soil.push({card:c,turns:hasBoon('Quick Bloom')?2:3,owner:'you',lane});
    st.foeScore+=(st.foeCard?st.foeCard.power:0)+6; st.discard++;
    st.log.unshift(`You bury ${c.rank} ${SUITS[c.suit].id} in ${LANES[lane].id} — ×2 in ${hasBoon('Quick Bloom')?2:3}`);
    st.log=st.log.slice(0,4);
    if(checkEnd()==='table') endTurn();
  }
  function draftBoons(){
    const pool=BOONS.filter(b=>!st.boons.includes(b));
    st.draft=shuffle([...pool]).slice(0,3); st.screen='draft';
  }
  return { state:st, startMatch, playCard, buryCard, intent, hint, effPower, draftBoons, hasBoon };
}
