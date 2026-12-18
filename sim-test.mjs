import { createWorld, buildDeck, WARDENS, VAULTS, CHARMS, BOONS, LANES, MODES } from './game/src/world.js';
console.log('depth', buildDeck().length,'cards',WARDENS.length,'wardens',VAULTS.length,'vaults',
  CHARMS.length,'charms',BOONS.length,'boons',LANES.length,'lanes',MODES.length,'modes');
let seed=12345; const rng=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
for(const tier of [0,1,2]){
  let wins=0,blooms=0; const N=1000;
  for(let m=0;m<N;m++){
    const w=createWorld(rng); const st=w.state;
    w.startMatch(tier*4+ (m%4));
    let guard=0;
    while(st.screen==='table'&&guard++<80){
      // bot: bury weakest when no cheap answer, else play cheapest winning card
      let best=-1,bestP=1e9;
      st.playerHand.forEach((c,i)=>{const p=w.effPower(c,st.foeCard);
        if(p>st.foeCard.power&&p<bestP){bestP=p;best=i;}});
      if(best>=0&&(bestP-st.foeCard.power<=6||st.turn>9)) w.playCard(best);
      else{
        let wi=0; st.playerHand.forEach((c,i)=>{if(c.power<st.playerHand[wi].power)wi=i;});
        w.buryCard(wi,m%3);
      }
    }
    if(st.screen==='win')wins++;
    blooms+=st.blooms;
  }
  console.log(`tier ${tier}: win ${(wins/N*100).toFixed(1)}% avg blooms ${(blooms/N).toFixed(1)}`);
}
