import { makeCard, BOONS } from './world.js';
const C=(s,r,g)=>makeCard(s,r,g);
export function stageShot(name,world){
  const st=world.state;
  world.startMatch(11);
  st.vault=17; st.charmsWon=14; st.boons=[BOONS[0],BOONS[3],BOONS[11]];
  st.deckLeft=61; st.discard=14;
  if(name==='title'){
    st.screen='table'; st.turn=5; st.chain=2;
    st.playerScore=86; st.foeScore=64; st.tricksWon=3;
    st.playerHearts=5; st.foeHearts=4; st.nectar=7; st.blooms=2; st.streak=2;
    st.playerHand=[C(1,9),C(0,11,true),C(2,10),C(3,6),C(1,4)];
    st.foeCard=C(3,10); st.playerCard=C(1,9,true);
    st.soil=[{card:C(0,11),turns:1,lane:0},{card:C(2,8),turns:2,lane:1},{card:C(1,6),turns:3,lane:2}];
    st.log=['BLOOM! K AMBER in SUNBED +34','You bury 10 JADE in RAINBED — ×2 in 3','Your J RUBY (14) beats 9 VIOLET (11)'];
    st.hintText='Hint: Q JADE 15 beats 12 — take pot 27, or bury 6 VIOLET ×2';
  } else if(name==='table'){
    st.screen='table'; st.turn=8; st.buryMode=true; st.lane=1; st.chain=1;
    st.playerScore=142; st.foeScore=118; st.tricksWon=4;
    st.playerHearts=4; st.foeHearts=3; st.nectar=5; st.deckLeft=44; st.discard=26;
    st.blooms=3; st.streak=2;
    st.playerHand=[C(2,2),C(0,11),C(3,9),C(1,8,true),C(2,7)];
    st.foeCard=C(0,10); st.playerCard=C(2,10,true);
    st.soil=[{card:C(1,10),turns:1,lane:0},{card:C(3,8),turns:2,lane:2}];
    st.log=['BLOOM! J RUBY in SUNBED +28','You bury 10 VIOLET in SHADEBED — ×2 in 3','Your Q JADE (15) beats K AMBER (13)'];
    st.banner='WARDEN LEADS Q AMBER (12) — ANSWER OR BURY ×2!';
    st.hintText='Hint: nothing cheap beats 12 — bury 4 JADE, it blooms back 8';
  } else if(name==='draft'){
    st.screen='draft'; st.turn=11; st.playerScore=238; st.foeScore=149;
    st.playerHearts=3; st.foeHearts=0; st.blooms=5; st.bestStreak=4; st.tricksWon=6;
    st.draft=[BOONS[5],BOONS[8],BOONS[15]];
    st.playerHand=[C(0,11),C(2,5),C(1,7),C(3,10),C(0,3)];
    st.foeCard=C(3,9); st.playerCard=C(0,8);
    st.soil=[{card:C(1,11),turns:1,lane:0}];
    st.log=['BLOOM! K RUBY in SUNBED +30','Warden hearts hit 0 — vault taken!'];
  } else if(name==='win'){
    st.screen='win'; st.turn=11; st.playerScore=238; st.foeScore=149;
    st.playerHearts=3; st.foeHearts=0; st.blooms=5; st.bestStreak=4; st.tricksWon=6;
    st.playerHand=[C(0,11),C(2,5),C(1,7),C(3,10),C(0,3)];
    st.foeCard=C(3,9); st.playerCard=C(0,8,true);
    st.soil=[{card:C(1,11),turns:1,lane:0}];
    st.log=['BLOOM! K RUBY in SUNBED +30','Warden hearts hit 0 — vault taken!'];
  }
  return st;
}
