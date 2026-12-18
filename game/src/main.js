import { createWorld } from './world.js';
import { createRenderer } from './render.js';
const canvas=document.getElementById('game');
const world=createWorld(); const st=world.state;
const renderer=createRenderer(canvas);
world.startMatch(0);
function frame(){ st.hintText=world.hint(); renderer.draw(st); }
canvas.addEventListener('click',e=>{
  const r=canvas.getBoundingClientRect();
  const mx=(e.clientX-r.left)*1280/r.width, my=(e.clientY-r.top)*800/r.height;
  if(st.screen==='draft'){
    const i=Math.floor((mx-292)/252);
    if(i>=0&&i<3&&st.draft[i]){ st.boons.push(st.draft[i]); st.vault++; world.startMatch(Math.min(11,st.vault-1)); }
    return frame();
  }
  if(st.screen!=='table'){ world.startMatch(st.warden); return frame(); }
  if(mx>1014&&my>560&&my<634){ st.buryMode=!st.buryMode; return frame(); }
  if(my>484&&my<538&&mx>452&&mx<836){ st.lane=Math.floor((mx-452)/128); return frame(); }
  const i=Math.floor((mx-348)/112);
  if(my>592&&i>=0&&i<5&&st.playerHand[i]){
    if(st.buryMode){ world.buryCard(i,st.lane); st.buryMode=false; }
    else world.playCard(i);
    if(st.screen==='win') world.draftBoons();
  }
  frame();
});
addEventListener('keydown',e=>{
  if(e.key>='1'&&e.key<='3'&&st.screen==='table') st.lane=+e.key-1;
  if(e.key==='b'||e.key==='B') st.buryMode=!st.buryMode;
  frame();
});
frame();
