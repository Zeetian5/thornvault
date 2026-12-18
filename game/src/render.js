import { SUITS, WARDENS, VAULTS, CHARMS, LANES, counters } from './world.js';
const GOLD='#e8c476', GOLD2='#b98a3e', CREAM='#f7ecd2', INK='#0a1f24';
export function createRenderer(canvas){
  const x=canvas.getContext('2d');
  const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();};
  const circ=(a,b,r,fill,stroke,lw=2)=>{x.beginPath();x.arc(a,b,r,0,7);if(fill){x.fillStyle=fill;x.fill();}
    if(stroke){x.strokeStyle=stroke;x.lineWidth=lw;x.stroke();}};
  const ell=(a,b,rx,ry,rot,fill)=>{x.beginPath();x.ellipse(a,b,rx,ry,rot,0,7);x.fillStyle=fill;x.fill();};
  const txt=(s,a,b,size=13,color=CREAM,align='left',bold=false)=>{
    x.font=`${bold?'bold ':''}${size}px Georgia,serif`;x.textAlign=align;x.textBaseline='middle';
    x.fillStyle='rgba(0,0,0,.65)';x.fillText(s,a+1,b+1.4);x.fillStyle=color;x.fillText(s,a,b);};
  const rng=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
  const glowDot=(a,b,r,col)=>{const g=x.createRadialGradient(a,b,0,a,b,r);
    g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;
    x.beginPath();x.arc(a,b,r,0,7);x.fill();};

  function panel(a,b,w,h,fill){
    x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=12;x.shadowOffsetY=4;
    rr(a,b,w,h,11);
    if(fill){x.fillStyle=fill;}
    else{const g=x.createLinearGradient(a,b,a,b+h);
      g.addColorStop(0,'rgba(16,58,64,.94)');g.addColorStop(.5,'rgba(9,38,44,.94)');g.addColorStop(1,'rgba(7,28,34,.95)');
      x.fillStyle=g;}
    x.fill();x.shadowBlur=0;x.shadowOffsetY=0;
    x.save();rr(a,b,w,h,11);x.clip();
    x.fillStyle='rgba(255,225,160,.045)';
    for(let i=0;i<w;i+=7)for(let j=(i/7%2)*3.5;j<h;j+=7)x.fillRect(a+i,b+j,2.2,2.2);
    const sheen=x.createLinearGradient(a,b,a+w,b+h);
    sheen.addColorStop(0,'rgba(255,240,200,.10)');sheen.addColorStop(.4,'rgba(255,240,200,0)');
    x.fillStyle=sheen;x.fillRect(a,b,w,h);x.restore();
    x.strokeStyle='rgba(232,196,118,.9)';x.lineWidth=1.8;rr(a,b,w,h,11);x.stroke();
    rr(a+3.5,b+3.5,w-7,h-7,8);x.strokeStyle='rgba(232,196,118,.32)';x.lineWidth=1;x.stroke();
    x.strokeStyle=GOLD;x.lineWidth=2;
    for(const [cx,cy,sx,sy] of [[a+2,b+2,1,1],[a+w-2,b+2,-1,1],[a+2,b+h-2,1,-1],[a+w-2,b+h-2,-1,-1]]){
      x.beginPath();x.moveTo(cx+sx*13,cy);x.quadraticCurveTo(cx,cy,cx,cy+sy*13);x.stroke();
      circ(cx+sx*4,cy+sy*4,1.8,GOLD);}
    x.restore();
  }

  function flower(px,py,s,petal,core='#ffe9a8'){
    for(let p=0;p<6;p++){const t=p/6*Math.PI*2+.4;
      ell(px+Math.cos(t)*s*.62,py+Math.sin(t)*s*.62,s*.62,s*.34,t,petal);}
    circ(px,py,s*.34,core);circ(px-s*.1,py-s*.1,s*.13,'rgba(255,255,255,.75)');
  }
  function leaf(px,py,s,rot,col){
    x.save();x.translate(px,py);x.rotate(rot);
    const g=x.createLinearGradient(0,0,s,0);g.addColorStop(0,'#14532d');g.addColorStop(1,col);
    x.fillStyle=g;x.beginPath();x.moveTo(0,0);
    x.quadraticCurveTo(s*.5,-s*.42,s,0);x.quadraticCurveTo(s*.5,s*.42,0,0);x.fill();
    x.strokeStyle='rgba(190,255,210,.5)';x.lineWidth=1;
    x.beginPath();x.moveTo(2,0);x.lineTo(s-2,0);x.stroke();x.restore();
  }
  function thornBranch(x0,y0,x1,y1,bend,seed,scale=1){
    const R=rng(seed);
    x.lineCap='round';
    for(let pass=0;pass<3;pass++){
      x.lineWidth=(7-pass*2)*scale;x.strokeStyle=['#1c110a','#33200f','#4a2f16'][pass];
      x.beginPath();x.moveTo(x0,y0);
      x.quadraticCurveTo((x0+x1)/2+bend,(y0+y1)/2-bend*.4,x1,y1);x.stroke();}
    for(let i=1;i<9;i++){const t=i/9;
      const px=(1-t)*(1-t)*x0+2*(1-t)*t*((x0+x1)/2+bend)+t*t*x1;
      const py=(1-t)*(1-t)*y0+2*(1-t)*t*((y0+y1)/2-bend*.4)+t*t*y1;
      x.fillStyle='#d8c9a3';x.beginPath();
      x.moveTo(px,py);x.lineTo(px+(R()*16-8)*scale,py-13*scale);x.lineTo(px+5*scale,py+2);x.fill();
      if(i%2===0)leaf(px,py,26*scale,R()*6.28,['#2fbf8f','#57d977','#1e9e6a'][i%3]);
      if(i%3===0)flower(px+8,py-8,6.5*scale,['#e8455a','#f5a623','#9a6bff'][i%3]);
    }
  }
  function spire(cx,base,h,w,col,glowCol){
    x.fillStyle=col;x.beginPath();
    x.moveTo(cx-w/2,base);x.lineTo(cx-w*.32,base-h*.62);x.lineTo(cx-w*.13,base-h*.8);
    x.lineTo(cx,base-h);x.lineTo(cx+w*.13,base-h*.8);x.lineTo(cx+w*.32,base-h*.62);
    x.lineTo(cx+w/2,base);x.closePath();x.fill();
    x.strokeStyle='rgba(232,196,118,.35)';x.lineWidth=1.2;x.stroke();
    for(let i=0;i<4;i++){const wy=base-h*(.22+i*.16);
      glowDot(cx,wy,9,glowCol);rr(cx-2.6,wy-4.5,5.2,9,2.4);x.fillStyle='#ffe2a0';x.fill();}
    circ(cx,base-h-3,3,'#ffd97a');
  }
  function archDoor(cx,cy,w,h,lit){
    x.save();
    const g=x.createLinearGradient(cx,cy-h/2,cx,cy+h/2);
    g.addColorStop(0,lit?'#4a2c10':'#1c3a40');g.addColorStop(.55,lit?'#33200c':'#122e34');g.addColorStop(1,lit?'#1e1206':'#0d242a');
    x.fillStyle=g;x.beginPath();
    x.moveTo(cx-w/2,cy+h/2);x.lineTo(cx-w/2,cy-h*.08);
    x.quadraticCurveTo(cx-w/2,cy-h/2,cx,cy-h/2);
    x.quadraticCurveTo(cx+w/2,cy-h/2,cx+w/2,cy-h*.08);
    x.lineTo(cx+w/2,cy+h/2);x.closePath();x.fill();
    x.strokeStyle=GOLD;x.lineWidth=2;x.stroke();
    x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=1.4;
    x.beginPath();x.moveTo(cx,cy-h/2+3);x.lineTo(cx,cy+h/2);x.stroke();
    for(let i=1;i<4;i++){x.beginPath();
      x.moveTo(cx-w/2+2,cy-h/2+i*h/4);x.lineTo(cx+w/2-2,cy-h/2+i*h/4);x.stroke();}
    // vertical wood planks + iron bands
    x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=1.3;
    for(let i=1;i<6;i++){x.beginPath();
      x.moveTo(cx-w/2+i*w/6,cy-h*.34);x.lineTo(cx-w/2+i*w/6,cy+h/2);x.stroke();}
    x.fillStyle='rgba(20,24,28,.85)';
    for(const fy of [-.28,.02,.32])x.fillRect(cx-w/2+2,cy+fy*h,w-4,Math.max(3,h*.035));
    x.fillStyle=GOLD;
    for(const fy of [-.28,.02,.32])for(let i=0;i<5;i++)
      circ(cx-w/2+6+i*(w-12)/4,cy+fy*h+Math.max(3,h*.035)/2,1.7,GOLD);
    if(lit){glowDot(cx,cy-h*.3,w*.8,'rgba(255,190,80,.38)');
      archDoorGlow(cx,cy-h*.3,w*.3,h*.26);
      circ(cx-4,cy+3,2.4,'#ffd97a');circ(cx+4,cy+3,2.4,'#ffd97a');}
    x.restore();
  }

  function archDoorGlow(cx,cy,w,h){
    const g=x.createLinearGradient(cx,cy-h/2,cx,cy+h/2);
    g.addColorStop(0,'#ffe9b0');g.addColorStop(1,'#c98f3e');x.fillStyle=g;
    x.beginPath();x.moveTo(cx-w/2,cy+h/2);x.lineTo(cx-w/2,cy-h*.05);
    x.quadraticCurveTo(cx-w/2,cy-h/2,cx,cy-h/2);
    x.quadraticCurveTo(cx+w/2,cy-h/2,cx+w/2,cy-h*.05);
    x.lineTo(cx+w/2,cy+h/2);x.closePath();x.fill();
    x.strokeStyle='rgba(90,55,15,.9)';x.lineWidth=1.6;x.stroke();
    x.beginPath();x.moveTo(cx,cy-h/2);x.lineTo(cx,cy+h/2);
    x.moveTo(cx-w/2,cy);x.lineTo(cx+w/2,cy);x.stroke();
  }
  function background(){
    const R=rng(1234);
    let g=x.createLinearGradient(0,0,0,800);
    g.addColorStop(0,'#0b3d4a');g.addColorStop(.34,'#0a3540');g.addColorStop(.62,'#0c2f33');g.addColorStop(1,'#0a2622');
    x.fillStyle=g;x.fillRect(0,0,1280,800);
    glowDot(1058,96,190,'rgba(255,224,150,.34)');
    circ(1058,96,44,'#f7e3b0');circ(1042,84,9,'rgba(214,182,120,.55)');
    circ(1074,112,6,'rgba(214,182,120,.5)');circ(1066,74,4.5,'rgba(214,182,120,.45)');
    for(let i=0;i<130;i++){const sx=R()*1280,sy=R()*430;
      circ(sx,sy,R()*1.5+.5,`rgba(255,244,200,${.25+R()*.6})`);}
    x.save();x.globalAlpha=.07;x.fillStyle='#ffe9b0';
    for(let i=0;i<5;i++){x.beginPath();x.moveTo(1058,96);
      x.lineTo(240+i*230,800);x.lineTo(360+i*230,800);x.closePath();x.fill();}
    x.restore();
    x.fillStyle='rgba(10,44,52,.85)';
    x.beginPath();x.moveTo(0,470);
    for(let i=0;i<=16;i++)x.lineTo(i*80,430-((i*53)%90));
    x.lineTo(1280,470);x.closePath();x.fill();
    for(let i=0;i<9;i++)spire(60+i*150+(i%3)*22,478,190+((i*67)%130),64,'rgba(12,52,60,.9)','rgba(255,200,90,.28)');
    g=x.createLinearGradient(0,400,0,520);
    g.addColorStop(0,'rgba(170,230,220,0)');g.addColorStop(.5,'rgba(170,230,220,.14)');g.addColorStop(1,'rgba(170,230,220,0)');
    x.fillStyle=g;x.fillRect(0,400,1280,120);
    for(let i=0;i<4;i++){const ax=170+i*320;
      x.strokeStyle='rgba(16,58,60,.95)';x.lineWidth=44;
      x.beginPath();x.arc(ax,760,330,Math.PI*1.02,Math.PI*1.98);x.stroke();
      x.strokeStyle='rgba(232,196,118,.28)';x.lineWidth=3;
      x.beginPath();x.arc(ax,760,352,Math.PI*1.04,Math.PI*1.96);x.stroke();
      x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=2;
      for(let s=0;s<9;s++){const t=Math.PI*(1.08+s*.105);
        x.beginPath();
        x.moveTo(ax+Math.cos(t)*308,760+Math.sin(t)*308);
        x.lineTo(ax+Math.cos(t)*352,760+Math.sin(t)*352);x.stroke();}
    }
    for(let i=0;i<3;i++){const ty=512+i*44;
      g=x.createLinearGradient(0,ty,0,ty+46);
      g.addColorStop(0,['#175c3d','#124a34','#0e3d2c'][i]);g.addColorStop(1,'#082a20');
      x.fillStyle=g;x.beginPath();x.moveTo(0,ty+18);
      for(let s=0;s<=8;s++)x.quadraticCurveTo(s*160+80,ty-14+((s+i)%3)*9,(s+1)*160,ty+16);
      x.lineTo(1280,ty+48);x.lineTo(0,ty+48);x.closePath();x.fill();
      for(let f=0;f<26;f++){const fx=R()*1280,fy=ty+8+R()*30;
        flower(fx,fy,3.6+R()*3,['#e8455a','#f5a623','#9a6bff','#ff9db0'][f%4]);}
    }
    g=x.createLinearGradient(0,624,0,800);
    g.addColorStop(0,'#173f3a');g.addColorStop(1,'#081e1c');
    x.fillStyle=g;x.fillRect(0,624,1280,176);
    x.strokeStyle='rgba(232,196,118,.20)';x.lineWidth=1.6;
    for(let i=0;i<=12;i++){x.beginPath();x.moveTo(640+(i-6)*46,624);x.lineTo(640+(i-6)*150,800);x.stroke();}
    for(let i=0;i<5;i++){const fy=640+i*i*9+i*16;
      x.beginPath();x.moveTo(0,fy);x.lineTo(1280,fy);x.stroke();}
    for(let i=0;i<60;i++)glowDot(R()*1280,630+R()*165,7+R()*16,
      ['rgba(255,190,80,.10)','rgba(80,230,190,.09)','rgba(255,120,150,.08)'][i%3]);
    thornBranch(-16,806,120,430,60,41,1.25);
    thornBranch(1296,806,1162,420,-60,97,1.25);
    thornBranch(-10,-8,330,64,42,7,1.05);
    thornBranch(1290,-8,950,58,-42,13,1.05);
    for(let i=0;i<14;i++){const vx=40+R()*1200,len=60+R()*150;
      x.strokeStyle='rgba(38,120,74,.75)';x.lineWidth=2.4;
      x.beginPath();x.moveTo(vx,-4);x.quadraticCurveTo(vx+18-R()*36,len*.6,vx+8-R()*16,len);x.stroke();
      for(let j=1;j<5;j++){const t=j/5;
        leaf(vx+Math.sin(t*4+i)*12,len*t,17,R()*6.28,'#2fbf8f');}
      flower(vx,len+4,6,['#e8455a','#f5a623','#9a6bff'][i%3]);}
    for(let i=0;i<110;i++){const fx=R()*1280,fy=R()*800;
      glowDot(fx,fy,5+R()*7,'rgba(255,217,122,.20)');
      circ(fx,fy,1.5,'rgba(255,233,168,.9)');}
    for(let i=0;i<900;i++){x.fillStyle=`rgba(${R()>.5?'255,240,200':'0,0,0'},${.03+R()*.05})`;
      x.fillRect(R()*1280,R()*800,2,2);}
    // central lit vault door behind the table + hanging glow orbs
    glowDot(640,430,300,'rgba(255,190,80,.20)');
    archDoor(640,452,190,300,true);
    archDoor(238,470,110,190,true);archDoor(1042,470,110,190,true);
    for(let i=0;i<16;i++){const ox=70+i*76,oy=118+Math.sin(i*1.7)*22;
      x.strokeStyle='rgba(232,196,118,.4)';x.lineWidth=1.2;
      x.beginPath();x.moveTo(ox,oy-46);x.lineTo(ox,oy-8);x.stroke();
      glowDot(ox,oy,20,['rgba(255,190,80,.4)','rgba(255,120,150,.35)','rgba(80,230,190,.35)'][i%3]);
      circ(ox,oy,5.5,['#ffd97a','#ff9db0','#8ff5cf'][i%3],GOLD,1.2);}
    const v=x.createRadialGradient(640,390,300,640,400,850);
    v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.52)');
    x.fillStyle=v;x.fillRect(0,0,1280,800);
  }

  function portrait(cx,cy,r,p,suit){
    const s=SUITS[suit], R=rng(cx*3+cy);
    x.save();
    x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=14;x.shadowOffsetY=4;
    circ(cx,cy,r+3,'#0a2426');x.shadowBlur=0;x.shadowOffsetY=0;
    x.beginPath();x.arc(cx,cy,r,0,7);x.clip();
    // painted backdrop: suit sky, moon, spires, garden
    let g=x.createLinearGradient(cx,cy-r,cx,cy+r);
    g.addColorStop(0,s.deep);g.addColorStop(.55,'#0e3a40');g.addColorStop(1,'#071e20');
    x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);
    glowDot(cx+r*.52,cy-r*.55,r*.55,'rgba(255,224,150,.5)');
    circ(cx+r*.52,cy-r*.55,r*.17,'#f7e3b0');
    for(let i=0;i<26;i++)circ(cx-r+R()*r*2,cy-r+R()*r*1.1,1,'rgba(255,244,200,.8)');
    spire(cx-r*.72,cy+r*.75,r*1.05,r*.34,'rgba(8,34,40,.92)','rgba(255,200,90,.35)');
    spire(cx+r*.78,cy+r*.8,r*.85,r*.28,'rgba(8,34,40,.9)','rgba(255,200,90,.3)');
    ell(cx-r*.45,cy+r*1.02,r*.95,r*.42,0,'rgba(18,84,56,.95)');
    ell(cx+r*.5,cy+r*1.06,r*.9,r*.4,0,'rgba(12,64,44,.97)');
    for(let i=0;i<14;i++)flower(cx-r+R()*r*2,cy+r*.55+R()*r*.4,3+R()*2.6,
      [s.color,'#ffd97a','#ff9db0'][i%3]);
    // back hair mass
    x.fillStyle=p.hair;x.beginPath();
    x.moveTo(cx-r*.46,cy+r*.62);
    x.quadraticCurveTo(cx-r*.58,cy-r*.55,cx-r*.18,cy-r*.72);
    x.quadraticCurveTo(cx+r*.34,cy-r*.8,cx+r*.48,cy-r*.4);
    x.quadraticCurveTo(cx+r*.56,cy+r*.3,cx+r*.44,cy+r*.66);
    x.quadraticCurveTo(cx,cy+r*.44,cx-r*.46,cy+r*.62);x.fill();
    // torso / clothing with folds, collar, brooch
    g=x.createLinearGradient(cx-r*.6,cy,cx+r*.6,cy+r);
    g.addColorStop(0,s.deep);g.addColorStop(.5,'#123a3a');g.addColorStop(1,'#081e22');
    x.fillStyle=g;x.beginPath();
    x.moveTo(cx-r*.78,cy+r);
    x.quadraticCurveTo(cx-r*.66,cy+r*.34,cx-r*.24,cy+r*.24);
    x.lineTo(cx+r*.24,cy+r*.24);
    x.quadraticCurveTo(cx+r*.66,cy+r*.34,cx+r*.78,cy+r);
    x.closePath();x.fill();
    x.strokeStyle='rgba(232,196,118,.65)';x.lineWidth=2;x.stroke();
    x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=2;
    for(let i=-2;i<=2;i++){x.beginPath();
      x.moveTo(cx+i*r*.16,cy+r*.34);
      x.quadraticCurveTo(cx+i*r*.22,cy+r*.66,cx+i*r*.28,cy+r);x.stroke();}
    // fur/trim collar
    x.fillStyle='rgba(247,236,210,.92)';x.beginPath();
    x.moveTo(cx-r*.3,cy+r*.22);x.quadraticCurveTo(cx,cy+r*.52,cx+r*.3,cy+r*.22);
    x.quadraticCurveTo(cx+r*.18,cy+r*.36,cx,cy+r*.4);
    x.quadraticCurveTo(cx-r*.18,cy+r*.36,cx-r*.3,cy+r*.22);x.fill();
    glowDot(cx,cy+r*.52,r*.3,s.color+'66');
    circ(cx,cy+r*.52,r*.11,s.color,GOLD,2.4);
    circ(cx-r*.035,cy+r*.485,r*.035,'rgba(255,255,255,.9)');
    // neck + face (shaped jaw)
    x.fillStyle=p.skin;x.fillRect(cx-r*.11,cy+r*.08,r*.22,r*.22);
    x.fillStyle='rgba(120,60,30,.35)';x.fillRect(cx-r*.11,cy+r*.08,r*.22,r*.09);
    g=x.createRadialGradient(cx-r*.14,cy-r*.34,r*.08,cx,cy-r*.12,r*.62);
    g.addColorStop(0,'#fff2dd');g.addColorStop(.45,p.skin);g.addColorStop(1,'#b97e52');
    x.fillStyle=g;x.beginPath();
    x.moveTo(cx-r*.33,cy-r*.34);
    x.quadraticCurveTo(cx-r*.36,cy+r*.05,cx-r*.16,cy+r*.24);
    x.quadraticCurveTo(cx,cy+r*.33,cx+r*.16,cy+r*.24);
    x.quadraticCurveTo(cx+r*.36,cy+r*.05,cx+r*.33,cy-r*.34);
    x.quadraticCurveTo(cx,cy-r*.62,cx-r*.33,cy-r*.34);x.fill();
    // cheek shading + blush
    ell(cx-r*.2,cy+r*.02,r*.11,r*.07,-.4,'rgba(232,110,110,.32)');
    ell(cx+r*.2,cy+r*.02,r*.11,r*.07,.4,'rgba(232,110,110,.32)');
    ell(cx+r*.27,cy-r*.14,r*.09,r*.2,.25,'rgba(120,60,30,.22)');
    // brows, eyes (white/iris/pupil/lash), nose, lips
    x.strokeStyle='rgba(40,22,12,.9)';x.lineCap='round';
    for(const d of [-1,1]){
      x.lineWidth=r*.045;x.beginPath();
      x.moveTo(cx+d*r*.2,cy-r*.27);x.quadraticCurveTo(cx+d*r*.12,cy-r*.32,cx+d*r*.045,cy-r*.275);x.stroke();
      ell(cx+d*r*.13,cy-r*.16,r*.075,r*.045,0,'#fff8ec');
      circ(cx+d*r*.13,cy-r*.16,r*.038,s.deep);circ(cx+d*r*.13,cy-r*.16,r*.019,'#120a06');
      circ(cx+d*r*.115,cy-r*.178,r*.011,'#ffffff');
      x.lineWidth=r*.032;x.beginPath();
      x.moveTo(cx+d*r*.205,cy-r*.165);x.quadraticCurveTo(cx+d*r*.13,cy-r*.215,cx+d*r*.055,cy-r*.165);x.stroke();
    }
    x.strokeStyle='rgba(140,80,45,.75)';x.lineWidth=r*.03;
    x.beginPath();x.moveTo(cx+r*.012,cy-r*.1);x.quadraticCurveTo(cx-r*.03,cy+r*.02,cx+r*.015,cy+r*.045);x.stroke();
    x.fillStyle='#a83a44';x.beginPath();
    x.moveTo(cx-r*.09,cy+r*.13);x.quadraticCurveTo(cx-r*.03,cy+r*.095,cx,cy+r*.125);
    x.quadraticCurveTo(cx+r*.03,cy+r*.095,cx+r*.09,cy+r*.13);
    x.quadraticCurveTo(cx,cy+r*.185,cx-r*.09,cy+r*.13);x.fill();
    ell(cx,cy+r*.145,r*.045,r*.014,0,'rgba(255,190,190,.55)');
    // front hair strands
    // fringe sweep (short, above brows) + side locks only — face stays clear
    x.fillStyle=p.hair;x.beginPath();
    x.moveTo(cx-r*.35,cy-r*.3);
    x.quadraticCurveTo(cx-r*.3,cy-r*.62,cx,cy-r*.63);
    x.quadraticCurveTo(cx+r*.32,cy-r*.62,cx+r*.35,cy-r*.3);
    x.quadraticCurveTo(cx+r*.16,cy-r*.44,cx,cy-r*.4);
    x.quadraticCurveTo(cx-r*.18,cy-r*.44,cx-r*.35,cy-r*.3);x.fill();
    x.strokeStyle=p.hair;x.lineCap='round';
    for(const d of [-1,1])for(let i=0;i<5;i++){
      x.lineWidth=r*(.04+i*.008);
      x.beginPath();x.moveTo(cx+d*r*(.3+i*.035),cy-r*.44);
      x.quadraticCurveTo(cx+d*r*(.42+i*.03),cy-r*.05,cx+d*r*(.38+i*.035),cy+r*(.3+i*.07));x.stroke();}
    x.strokeStyle='rgba(255,230,190,.45)';
    for(const d of [-1,1])for(let i=0;i<3;i++){x.lineWidth=r*.016;
      x.beginPath();x.moveTo(cx+d*r*(.32+i*.05),cy-r*.42);
      x.quadraticCurveTo(cx+d*r*.44,cy,cx+d*r*.4,cy+r*.34);x.stroke();}
    // hat variants, detailed
    if(p.hat==='crown'){
      g=x.createLinearGradient(cx,cy-r*.86,cx,cy-r*.44);
      g.addColorStop(0,'#ffe2a0');g.addColorStop(1,GOLD2);x.fillStyle=g;
      x.beginPath();x.moveTo(cx-r*.34,cy-r*.44);
      for(let i=0;i<4;i++){x.lineTo(cx-r*.34+i*r*.17,cy-r*.8);x.lineTo(cx-r*.255+i*r*.17,cy-r*.52);}
      x.lineTo(cx+r*.34,cy-r*.44);x.closePath();x.fill();
      x.strokeStyle='#7a5514';x.lineWidth=1.6;x.stroke();
      for(let i=0;i<4;i++)circ(cx-r*.255+i*r*.17,cy-r*.5,r*.038,[s.color,'#e8455a','#2fbf8f','#9a6bff'][i],GOLD,1.4);
    }else if(p.hat==='brim'){
      g=x.createLinearGradient(cx-r*.5,cy-r*.6,cx+r*.5,cy-r*.4);
      g.addColorStop(0,'#8a5a24');g.addColorStop(.5,'#c98f3e');g.addColorStop(1,'#6e4517');
      x.fillStyle=g;ell(cx,cy-r*.5,r*.52,r*.13,-.06,g);
      x.beginPath();x.moveTo(cx-r*.27,cy-r*.52);
      x.quadraticCurveTo(cx-r*.24,cy-r*.86,cx,cy-r*.88);
      x.quadraticCurveTo(cx+r*.24,cy-r*.86,cx+r*.27,cy-r*.52);x.closePath();x.fill();
      x.fillStyle=s.deep;x.fillRect(cx-r*.27,cy-r*.6,r*.54,r*.1);
      flower(cx+r*.3,cy-r*.58,r*.11,s.color);
    }else if(p.hat==='cap'){
      g=x.createLinearGradient(cx,cy-r*.85,cx,cy-r*.42);
      g.addColorStop(0,s.color);g.addColorStop(1,s.deep);x.fillStyle=g;
      x.beginPath();x.arc(cx,cy-r*.44,r*.37,Math.PI,0);x.closePath();x.fill();
      ell(cx+r*.34,cy-r*.44,r*.26,r*.07,.12,s.deep);
      circ(cx,cy-r*.8,r*.06,GOLD);
    }else{ // hood
      x.strokeStyle=s.deep;x.lineWidth=r*.2;x.lineCap='round';
      x.beginPath();x.arc(cx,cy-r*.14,r*.46,Math.PI*.88,Math.PI*2.12);x.stroke();
      x.strokeStyle=s.color;x.lineWidth=r*.05;
      x.beginPath();x.arc(cx,cy-r*.14,r*.55,Math.PI*.92,Math.PI*2.08);x.stroke();
      flower(cx-r*.44,cy-r*.42,r*.1,s.color);
    }
    // rim light
    x.strokeStyle='rgba(255,226,160,.85)';x.lineWidth=r*.045;x.lineCap='round';
    x.beginPath();x.arc(cx,cy-r*.1,r*.42,Math.PI*1.62,Math.PI*2.02);x.stroke();
    x.restore();
    // ornate medallion frame: double gold ring + gem studs + filigree
    const fg=x.createLinearGradient(cx-r,cy-r,cx+r,cy+r);
    fg.addColorStop(0,'#ffe2a0');fg.addColorStop(.5,GOLD2);fg.addColorStop(1,'#ffe9b8');
    circ(cx,cy,r+2,null,fg,5);circ(cx,cy,r-3,null,'rgba(232,196,118,.55)',1.6);
    for(let i=0;i<12;i++){const t=i/12*Math.PI*2;
      circ(cx+Math.cos(t)*(r+2),cy+Math.sin(t)*(r+2),i%3?2.2:3.6,
        i%3?GOLD:s.color,'#7a5514',1);}
    flower(cx,cy+r+2,7,s.color);
  }

  function figure(fx,fy,fs,s,seed){
    // detailed cloaked gardener: cloak folds, sash, face, hat, glowing staff
    const R=rng(seed);
    ell(fx,fy+2,20*fs,5*fs,0,'rgba(0,0,0,.45)');
    let g=x.createLinearGradient(fx-16*fs,fy-44*fs,fx+16*fs,fy);
    g.addColorStop(0,s.deep);g.addColorStop(.55,'#10383a');g.addColorStop(1,'#06181c');
    x.fillStyle=g;x.beginPath();
    x.moveTo(fx-17*fs,fy);
    x.quadraticCurveTo(fx-15*fs,fy-30*fs,fx-7*fs,fy-42*fs);
    x.quadraticCurveTo(fx,fy-47*fs,fx+7*fs,fy-42*fs);
    x.quadraticCurveTo(fx+15*fs,fy-30*fs,fx+17*fs,fy);
    x.quadraticCurveTo(fx,fy-4*fs,fx-17*fs,fy);x.fill();
    x.strokeStyle=s.glow;x.lineWidth=1.5*fs;x.stroke();
    x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=1.6*fs;
    for(let i=-2;i<=2;i++){x.beginPath();
      x.moveTo(fx+i*4.5*fs,fy-38*fs);
      x.quadraticCurveTo(fx+i*6.5*fs,fy-18*fs,fx+i*7.5*fs,fy-2*fs);x.stroke();}
    // sash + trim
    x.strokeStyle=GOLD;x.lineWidth=2.6*fs;
    x.beginPath();x.moveTo(fx-9*fs,fy-34*fs);x.lineTo(fx+10*fs,fy-14*fs);x.stroke();
    circ(fx+1*fs,fy-24*fs,3.2*fs,s.color,GOLD,1.2);
    // head + hair + hat
    circ(fx,fy-52*fs,9*fs,'#f2c79b');
    ell(fx-3*fs,fy-50*fs,2.4*fs,3.4*fs,.3,'rgba(232,110,110,.4)');
    circ(fx-3.2*fs,fy-53*fs,1.1*fs,'#1a1208');circ(fx+3.2*fs,fy-53*fs,1.1*fs,'#1a1208');
    x.strokeStyle='#7a3b2e';x.lineWidth=1.3*fs;
    x.beginPath();x.arc(fx,fy-48.5*fs,3*fs,.3,Math.PI-.3);x.stroke();
    x.fillStyle='#3a2415';
    x.beginPath();x.arc(fx,fy-55*fs,9.4*fs,Math.PI*.95,Math.PI*2.05);x.fill();
    x.fillRect(fx-10*fs,fy-56*fs,3.6*fs,17*fs);x.fillRect(fx+6.4*fs,fy-56*fs,3.6*fs,17*fs);
    g=x.createLinearGradient(fx-13*fs,fy-66*fs,fx+13*fs,fy-58*fs);
    g.addColorStop(0,'#8a5a24');g.addColorStop(.5,'#d9a84e');g.addColorStop(1,'#6e4517');
    ell(fx,fy-60*fs,13.5*fs,3.6*fs,-.05,g);
    x.fillStyle=g;x.beginPath();
    x.moveTo(fx-7*fs,fy-60*fs);x.quadraticCurveTo(fx-6*fs,fy-72*fs,fx,fy-72.5*fs);
    x.quadraticCurveTo(fx+6*fs,fy-72*fs,fx+7*fs,fy-60*fs);x.closePath();x.fill();
    x.fillStyle=s.deep;x.fillRect(fx-7*fs,fy-63.5*fs,14*fs,3.4*fs);
    flower(fx+8.5*fs,fy-63*fs,3.6*fs,s.color);
    // arm + staff with glowing orb
    x.strokeStyle=s.deep;x.lineWidth=5*fs;x.lineCap='round';
    x.beginPath();x.moveTo(fx+8*fs,fy-36*fs);x.quadraticCurveTo(fx+17*fs,fy-30*fs,fx+20*fs,fy-40*fs);x.stroke();
    x.strokeStyle='#6e4517';x.lineWidth=2.8*fs;
    x.beginPath();x.moveTo(fx+15*fs,fy-2*fs);x.lineTo(fx+24*fs,fy-58*fs);x.stroke();
    glowDot(fx+25*fs,fy-62*fs,17*fs,s.color+'88');
    circ(fx+25*fs,fy-62*fs,5.4*fs,s.glow,GOLD,1.6);
    circ(fx+23.4*fs,fy-64*fs,1.7*fs,'#ffffff');
    for(let i=0;i<6;i++)circ(fx+(R()*44-16)*fs,fy-(14+R()*52)*fs,1.3*fs,'rgba(255,233,168,.9)');
  }

  function cardArt(a,b,w,h,card){
    const s=SUITS[card.suit], R=rng(card.suit*977+card.rankIdx*131+17);
    x.save();rr(a,b,w,h,6);x.clip();
    let g=x.createLinearGradient(a,b,a,b+h);
    g.addColorStop(0,s.deep);g.addColorStop(.42,'#11444a');g.addColorStop(.75,'#0c3038');g.addColorStop(1,'#071e20');
    x.fillStyle=g;x.fillRect(a,b,w,h);
    // moon, halo, stars, clouds
    const mx=a+w*(.68+R()*.16),my=b+h*.2;
    glowDot(mx,my,h*.42,'rgba(255,224,150,.45)');
    circ(mx,my,h*.13,'#f7e3b0');circ(mx-h*.045,my-h*.03,h*.026,'rgba(214,182,120,.6)');
    for(let i=0;i<34;i++)circ(a+R()*w,b+R()*h*.5,1,'rgba(255,244,200,.85)');
    x.fillStyle='rgba(220,245,240,.16)';
    for(let i=0;i<4;i++){const cy=b+h*(.12+i*.13),cx=a+R()*w;
      ell(cx,cy,w*.3,h*.055,0,'rgba(220,245,240,.14)');
      ell(cx+w*.14,cy-h*.02,w*.2,h*.045,0,'rgba(220,245,240,.12)');}
    // far spires + vault arches
    spire(a+w*.16,b+h*.78,h*.52,w*.2,'rgba(8,36,44,.95)','rgba(255,200,90,.4)');
    spire(a+w*.86,b+h*.8,h*.62,w*.23,'rgba(8,36,44,.95)','rgba(255,200,90,.4)');
    spire(a+w*.55,b+h*.74,h*.4,w*.15,'rgba(10,44,52,.9)','rgba(255,200,90,.32)');
    x.strokeStyle='rgba(20,70,72,.9)';x.lineWidth=Math.max(5,w*.05);
    x.beginPath();x.arc(a+w*.5,b+h*1.06,w*.52,Math.PI*1.08,Math.PI*1.92);x.stroke();
    x.strokeStyle='rgba(232,196,118,.4)';x.lineWidth=1.6;
    x.beginPath();x.arc(a+w*.5,b+h*1.06,w*.57,Math.PI*1.1,Math.PI*1.9);x.stroke();
    // garden terraces + stone path
    for(let i=0;i<3;i++){const ty=b+h*(.62+i*.13);
      g=x.createLinearGradient(a,ty,a,ty+h*.16);
      g.addColorStop(0,['#1a6b45','#14573a','#0f4630'][i]);g.addColorStop(1,'#082a20');
      x.fillStyle=g;x.beginPath();x.moveTo(a,ty+h*.05);
      x.quadraticCurveTo(a+w*.3,ty-h*.05,a+w*.55,ty+h*.03);
      x.quadraticCurveTo(a+w*.8,ty+h*.09,a+w,ty);
      x.lineTo(a+w,b+h);x.lineTo(a,b+h);x.closePath();x.fill();
      for(let f=0;f<15;f++)flower(a+R()*w,ty+R()*h*.1,2.6+R()*2.4,
        [s.color,'#ffd97a','#ff9db0','#8ff5cf'][f%4]);
    }
    g=x.createLinearGradient(a+w*.34,b+h,a+w*.62,b+h*.6);
    g.addColorStop(0,'rgba(216,201,163,.5)');g.addColorStop(1,'rgba(216,201,163,.08)');
    x.fillStyle=g;x.beginPath();
    x.moveTo(a+w*.3,b+h);x.lineTo(a+w*.46,b+h*.62);x.lineTo(a+w*.56,b+h*.62);x.lineTo(a+w*.72,b+h);
    x.closePath();x.fill();
    // hero figure + thorn framing
    figure(a+w*(.34+(card.rankIdx%4)*.07),b+h*.97,h/(82+(card.rankIdx%3)*7),s,card.suit*31+card.rankIdx*7+3);
    thornBranch(a-4,b+h+4,a+w*.3,b+h*.52,14,card.rankIdx*13+5,Math.max(.5,w/150));
    thornBranch(a+w+4,b+h+4,a+w*.78,b+h*.46,-14,card.rankIdx*17+9,Math.max(.5,w/150));
    // foreground flowers + leaves + fireflies
    for(let i=0;i<12;i++){const px=a+R()*w,py=b+h*.84+R()*h*.15;
      leaf(px,py,13+R()*10,R()*6.28,'#2fbf8f');
      flower(px+6,py-4,3.4+R()*3,[s.color,'#ffd97a','#ff9db0'][i%3]);}
    for(let i=0;i<22;i++){const fx=a+R()*w,fy=b+R()*h;
      glowDot(fx,fy,6,'rgba(255,217,122,.22)');circ(fx,fy,1.3,'rgba(255,233,168,.95)');}
    // suit glow vignette + inner frame
    const v=x.createRadialGradient(a+w/2,b+h/2,h*.24,a+w/2,b+h/2,h*.78);
    v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.42)');
    x.fillStyle=v;x.fillRect(a,b,w,h);
    x.restore();
    rr(a,b,w,h,6);x.strokeStyle=s.color;x.lineWidth=1.8;x.stroke();
    rr(a+2.5,b+2.5,w-5,h-5,5);x.strokeStyle='rgba(232,196,118,.5)';x.lineWidth=1;x.stroke();
  }

  function drawCard(a,b,w,h,card,opts={}){
    const s=SUITS[card.suit];
    x.save();
    if(opts.rot){x.translate(a+w/2,b+h/2);x.rotate(opts.rot);x.translate(-w/2,-h/2);a=0;b=0;}
    x.shadowColor=opts.glow?'rgba(255,190,60,.95)':'rgba(0,0,0,.65)';
    x.shadowBlur=opts.glow?24:12;x.shadowOffsetY=5;
    rr(a,b,w,h,11);
    const g=x.createLinearGradient(a,b,a,b+h);
    g.addColorStop(0,'#173f42');g.addColorStop(.5,'#0e2c30');g.addColorStop(1,'#081e22');
    x.fillStyle=g;x.fill();x.shadowBlur=0;x.shadowOffsetY=0;
    x.save();rr(a,b,w,h,11);x.clip();
    x.fillStyle='rgba(255,225,160,.05)';
    for(let i=0;i<w;i+=6)for(let j=(i/6%2)*3;j<h;j+=6)x.fillRect(a+i,b+j,2,2);
    x.restore();
    x.strokeStyle=card.gilt?GOLD:s.color;x.lineWidth=opts.glow?3.2:2.2;rr(a,b,w,h,11);x.stroke();
    rr(a+4,b+4,w-8,h-8,8);x.strokeStyle='rgba(232,196,118,.45)';x.lineWidth=1;x.stroke();
    for(const [cx,cy] of [[a+8,b+8],[a+w-8,b+8],[a+8,b+h-8],[a+w-8,b+h-8]])
      circ(cx,cy,2.2,GOLD);
    rr(a+7,b+7,w-14,24,5);
    const ng=x.createLinearGradient(a,b,a,b+31);
    ng.addColorStop(0,'rgba(20,64,70,.96)');ng.addColorStop(1,'rgba(6,26,30,.96)');
    x.fillStyle=ng;x.fill();x.strokeStyle='rgba(232,196,118,.55)';x.lineWidth=1;x.stroke();
    txt(card.name,a+w/2,b+19.5,Math.min(13,w/8.6),CREAM,'center',true);
    cardArt(a+7,b+35,w-14,h-96,card);
    rr(a+7,b+h-57,w-14,42,5);
    const ag=x.createLinearGradient(a,b+h-57,a,b+h-15);
    ag.addColorStop(0,s.deep);ag.addColorStop(1,'rgba(6,26,30,.96)');
    x.fillStyle=ag;x.fill();x.strokeStyle='rgba(232,196,118,.5)';x.stroke();
    txt(s.ability,a+w/2,b+h-44,Math.min(11.5,w/9.4),'#fff6df','center',true);
    txt(card.bloomed?'BLOOMED ×2 — power doubled':(card.gilt?'Gilt printing · counters +3':'Counters the next suit +3'),
      a+w/2,b+h-27,Math.min(10.5,w/10),s.glow,'center');
    circ(a+2,b+2,15,'#123a4a',GOLD,2.2);circ(a+2,b+2,11.5,null,'rgba(191,234,255,.5)',1);
    txt(String(card.cost),a+2,b+3,16,'#bfeaff','center',true);
    circ(a+w-2,b+2,13,s.deep,s.color,2.2);
    txt(s.id[0],a+w-2,b+3,13,s.glow,'center',true);
    glowDot(a+w/2,b+h-2,24,'rgba(255,190,80,.4)');
    circ(a+w/2,b+h-2,14.5,'#2a1c08',GOLD,2.4);
    txt(String(card.power*(card.bloomed?2:1)),a+w/2,b+h-1,15,GOLD,'center',true);
    x.restore();
  }

  function cardBack(a,b,w,h,rot=0){
    x.save();x.translate(a+w/2,b+h/2);x.rotate(rot);x.translate(-w/2,-h/2);
    x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=10;x.shadowOffsetY=4;
    rr(0,0,w,h,9);
    const g=x.createRadialGradient(w/2,h*.42,6,w/2,h/2,h*.75);
    g.addColorStop(0,'#1a5a64');g.addColorStop(.6,'#0f3d46');g.addColorStop(1,'#082830');
    x.fillStyle=g;x.fill();x.shadowBlur=0;x.shadowOffsetY=0;
    x.save();rr(0,0,w,h,9);x.clip();
    x.strokeStyle='rgba(232,196,118,.16)';x.lineWidth=1;
    for(let i=-h;i<w;i+=9){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke();
      x.beginPath();x.moveTo(i+h,0);x.lineTo(i,h);x.stroke();}
    spire(w/2,h*.96,h*.62,w*.44,'rgba(6,30,36,.85)','rgba(255,200,90,.4)');
    x.restore();
    x.strokeStyle=GOLD;x.lineWidth=2;rr(0,0,w,h,9);x.stroke();
    rr(5,5,w-10,h-10,7);x.strokeStyle='rgba(232,196,118,.55)';x.lineWidth=1;x.stroke();
    txt('THORNVAULT',w/2,16,8.5,GOLD,'center',true);
    glowDot(w/2,h/2,w*.52,'rgba(255,120,150,.3)');
    for(let p=0;p<8;p++){const t=p/8*Math.PI*2;
      ell(w/2+Math.cos(t)*13,h/2+Math.sin(t)*13,10.5,5.8,t,p%2?'#e8455a':'#f5a623');}
    for(let p=0;p<8;p++){const t=p/8*Math.PI*2+.39;
      ell(w/2+Math.cos(t)*7,h/2+Math.sin(t)*7,6.4,3.6,t,p%2?'#ff9db0':'#ffd97a');}
    circ(w/2,h/2,5.5,'#fff3cf',GOLD,1.6);
    thornBranch(w/2-16,h-8,w/2+14,h*.6,8,23,.55);
    x.restore();
  }

  function draw(st){
    background();
    const warden=WARDENS[st.warden%12];
    // title with glow + ornament
    glowDot(150,36,150,'rgba(255,200,90,.18)');
    txt('THORNVAULT',26,34,35,GOLD,'left',true);
    x.strokeStyle=GOLD;x.lineWidth=1.6;
    x.beginPath();x.moveTo(28,52);x.lineTo(238,52);x.stroke();
    flower(252,52,6,'#e8455a');
    txt('BURY A CARD — IT BLOOMS BACK ×2',28,68,12.5,'#bfe8d8','left',true);
    panel(1032,16,104,38); txt(`TURN ${st.turn}`,1084,36,15,CREAM,'center',true);
    panel(1146,16,118,38); glowDot(1166,35,16,'rgba(245,166,35,.55)');
    circ(1166,35,8,'#f5a623',GOLD,1.6);
    txt(`${st.nectar} NECTAR`,1214,36,13.5,CREAM,'center',true);
    // rival portrait + intent
    portrait(74,136,53,warden,warden.suit);
    glowDot(40,196,34,'rgba(232,69,90,.35)');
    circ(40,196,27,'rgba(10,36,40,.95)',GOLD,2.4);
    txt(String(st.foeHearts*6),40,192,24,CREAM,'center',true);
    txt('VITALITY',40,211,7.5,'#bfe8d8','center',true);
    panel(134,94,196,88);
    txt(warden.name.toUpperCase(),146,112,15.5,CREAM,'left',true);
    txt(warden.role,146,132,11.5,'#bfe8d8');
    txt(`Score ${st.foeScore} · Vault ${st.vault}/36`,146,152,11.5,GOLD);
    for(let i=0;i<5;i++){const hx=152+i*20;
      if(i<st.foeHearts)glowDot(hx,168,11,'rgba(232,69,90,.5)');
      circ(hx,168,6,i<st.foeHearts?'#e8455a':'rgba(255,255,255,.18)');}
    panel(134,188,196,92,'rgba(38,18,52,.94)');
    glowDot(232,234,90,'rgba(154,107,255,.22)');
    txt('◉ INTENT',146,204,12,'#ffd97a','left',true);
    if(st.foeCard){
      txt(`Will lead ${st.foeCard.rank} ${SUITS[st.foeCard.suit].id} (${st.foeCard.power})`,146,226,12.5,CREAM);
      txt('Summons a thorn if buried',146,246,11.5,'#cdb2ff');
      txt(`Chain ${st.chain}/3 · Blooms ${st.blooms}`,146,266,11.5,'#8ff5cf');
    }
    // campaign map: illustrated vault-door nodes
    panel(348,84,560,106);
    txt('CAMPAIGN — 36 VAULTS',364,100,11.5,GOLD,'left',true);
    txt(`Chapter ${1+Math.floor((st.vault-1)/6)} · ${st.vault} / 36 vaults`,892,100,11,'#bfe8d8','right');
    const nodes=['Ember Vault','Moss Vault','Glass Vault','Thorn Vault','Amber Vault','Root Vault'];
    const cur=(st.vault-1)%6;
    x.strokeStyle='rgba(232,196,118,.6)';x.lineWidth=2.2;x.setLineDash([5,5]);
    x.beginPath();x.moveTo(398,140);x.lineTo(858,140);x.stroke();x.setLineDash([]);
    nodes.forEach((n,i)=>{const nx=398+i*92;
      if(i===cur){glowDot(nx,140,52,'rgba(255,190,60,.5)');
        x.strokeStyle='rgba(255,217,122,.75)';x.lineWidth=2;
        for(let rI=0;rI<8;rI++){const t=rI/8*Math.PI*2;
          x.beginPath();x.moveTo(nx+Math.cos(t)*30,140+Math.sin(t)*30);
          x.lineTo(nx+Math.cos(t)*38,140+Math.sin(t)*38);x.stroke();}}
      circ(nx,140,24,i<=cur?'rgba(90,52,10,.96)':'rgba(10,36,40,.96)',i===cur?'#ffd97a':GOLD,2.2);
      archDoor(nx,141,26,34,i<=cur);
      if(i<cur){circ(nx+17,158,8,'#14532d',GOLD,1.6);txt('✓',nx+17,159,10,'#8ff5cf','center',true);}
      if(i>cur){circ(nx+17,158,8,'rgba(10,36,40,.96)',GOLD,1.6);
        x.strokeStyle=GOLD;x.lineWidth=2;
        x.beginPath();x.arc(nx+17,156,4,Math.PI,0);x.stroke();
        rr(nx+12.5,156,9,7,1.5);x.fillStyle=GOLD;x.fill();}
      txt(n,nx,176,10.5,i===cur?'#ffd97a':CREAM,'center',i===cur);
      if(i===cur)txt('YOU ARE HERE',nx,116,8.5,'#ffd97a','center',true);
    });
    for(let i=0;i<5;i++)cardBack(934+i*64,72,58,84,(i-2)*.045);
    // deck / discard / charms
    cardBack(26,302,74,104,-.04);
    txt(`DECK ${st.deckLeft??61}`,63,422,11,GOLD,'center',true);
    panel(26,434,74,58); txt('DISCARD',63,450,10,'#bfe8d8','center',true);
    txt(String(st.discard),63,472,18,CREAM,'center',true);
    CHARMS.slice(0,3).forEach((c,i)=>{const cy=324+i*62;
      glowDot(138,cy,30,SUITS[c.suit].color+'44');
      circ(138,cy,21,'rgba(10,40,44,.94)',SUITS[c.suit].color,2.2);
      circ(138,cy,16.5,null,'rgba(232,196,118,.5)',1);
      flower(138,cy,8.5,SUITS[c.suit].color);
      txt(c.name,138,cy+34,10,CREAM,'center');});
    txt(`${st.charmsWon}/24 charms`,138,518,10.5,GOLD,'center');
    // played cards + bloom chain
    if(st.foeCard)drawCard(306,238,138,196,st.foeCard);
    if(st.playerCard)drawCard(838,238,138,196,st.playerCard,{glow:true});
    panel(452,246,378,58);
    glowDot(641,275,150,'rgba(255,190,80,.16)');
    txt('BLOOM CHAIN',641,266,19,GOLD,'center',true);
    txt(st.chain>=3?'×2 BLOOM!':`step ${Math.max(st.chain,1)} of 3 — bury, root, bloom ×2`,641,290,12,'#8ff5cf','center');
    const steps=[['BURY','SEED','#f5a623'],['ROOT','WAITS','#2fbf8f'],['BLOOM','×2','#e8455a']];
    steps.forEach(([a,b,col],i)=>{const cx=520+i*122,cy=372;
      glowDot(cx,cy,62,col+'55');
      circ(cx,cy,41,'rgba(8,30,34,.94)',col,2.6);
      circ(cx,cy,34,null,'rgba(232,196,118,.4)',1.2);
      if(i===0){ell(cx,cy-16,7,10,.5,'#c98f3e');ell(cx-2,cy-19,3,5,.5,'rgba(255,240,200,.7)');}
      if(i===1){x.strokeStyle='#57d977';x.lineWidth=2.4;x.lineCap='round';
        x.beginPath();x.moveTo(cx,cy-24);x.quadraticCurveTo(cx-3,cy-14,cx,cy-6);x.stroke();
        leaf(cx,cy-24,15,-.7,'#57d977');leaf(cx,cy-24,15,Math.PI+.7,'#2fbf8f');}
      if(i===2)flower(cx,cy-16,11,'#e8455a');
      txt(a,cx,cy+8,14,col,'center',true);txt(b,cx,cy+25,12.5,CREAM,'center',true);
      circ(cx,cy-50,10,'rgba(10,36,40,.95)',GOLD,1.6);
      txt(String(i+1),cx,cy-49,11,GOLD,'center',true);
      if(i<2){glowDot(cx+61,cy,26,'rgba(127,232,216,.35)');
        x.strokeStyle='#7fe8d8';x.lineWidth=3.6;x.lineCap='round';
        x.beginPath();x.moveTo(cx+46,cy);x.lineTo(cx+72,cy);x.stroke();
        x.fillStyle='#7fe8d8';x.beginPath();x.moveTo(cx+82,cy);x.lineTo(cx+69,cy-6.5);x.lineTo(cx+69,cy+6.5);x.fill();}
    });
    panel(512,428,258,44,'rgba(38,18,52,.94)');
    txt(st.soil.length?`Chain ready: ${st.soil.length} seed${st.soil.length>1?'s':''} rooting`:'Chain ready: bury a card to start',641,444,12.5,CREAM,'center');
    txt('Bury → Root → Bloom ×2',641,462,11,'#cdb2ff','center');
    // soil lanes with beds
    LANES.forEach((L,i)=>{const lx=452+i*128;
      panel(lx,484,120,56,st.lane===i?'rgba(74,44,12,.96)':'rgba(8,34,40,.92)');
      ell(lx+60,536,46,5,0,'rgba(40,24,12,.9)');
      flower(lx+12,536,3.6,L.color);flower(lx+108,536,3.6,L.color);
      txt(L.id,lx+60,498,12,L.color,'center',true);
      txt(L.bonus,lx+60,513,9.5,'#bfe8d8','center');
      const seeds=st.soil.filter(s=>s.lane===i);
      txt(seeds.length?seeds.map(s=>`${s.card.rank}→×2 in ${s.turns}`).join(' · '):'empty bed',
        lx+60,525,10,seeds.length?'#ffd97a':'#7fa8a0','center',!!seeds.length);
    });
    panel(1014,238,240,104);
    txt('VAULT LOG',1028,254,11.5,GOLD,'left',true);
    (st.log||[]).slice(0,3).forEach((l,i)=>{
      const s=l.length>34?l.slice(0,33)+'…':l;
      flower(1034,278+i*22,4.4,['#e8455a','#f5a623','#2fbf8f'][i%3]);
      txt(s,1046,278+i*22,10.5,i?'#bfe8d8':CREAM);});
    if(st.hintText){panel(348,548,560,30,'rgba(10,52,42,.94)');
      glowDot(628,563,220,'rgba(80,230,190,.14)');
      txt(st.hintText,628,564,12.5,'#8ff5cf','center',true);}
    // player
    portrait(74,650,53,{skin:'#f2c79b',hair:'#3a2415',hat:'brim'},2);
    glowDot(40,718,34,'rgba(232,69,90,.35)');
    circ(40,718,27,'rgba(10,36,40,.95)',GOLD,2.4);
    txt(String(st.playerHearts*6),40,714,24,CREAM,'center',true);
    txt('VITALITY',40,733,7.5,'#bfe8d8','center',true);
    panel(134,602,196,88);
    txt('YOU — WREN HALLOW',146,620,14.5,CREAM,'left',true);
    txt('Warden of the Ninth Vault',146,640,11.5,'#bfe8d8');
    txt(`Score ${st.playerScore} / 220 · Tricks ${st.tricksWon??0}`,146,660,11.5,GOLD);
    for(let i=0;i<5;i++){const hx=152+i*20;
      if(i<st.playerHearts)glowDot(hx,676,11,'rgba(232,69,90,.5)');
      circ(hx,676,6,i<st.playerHearts?'#e8455a':'rgba(255,255,255,.18)');}
    panel(26,752,302,38);
    txt(`NECTAR ${st.nectar}`,86,772,12,'#ffd97a','center',true);
    txt(`BLOOMS ${st.blooms}`,178,772,12,'#8ff5cf','center',true);
    txt(`STREAK ${st.streak}`,268,772,12,'#ff9db0','center',true);
    const hand=(st.playerHand||[]).slice(0,5);
    hand.forEach((c,i)=>{
      const hx=348+i*112,hy=584+(i%2)*6;
      drawCard(hx,hy,104,188,c,{rot:(i-2)*.028,glow:i===2});
    });
    txt('96 cards · 12 wardens · 36 vaults · 24 charms · 18 boons · 3 soil lanes · 3 modes',
      628,793,11,'rgba(247,236,210,.9)','center',true);
    // action buttons
    panel(1014,560,240,74,'rgba(18,84,92,.97)');
    glowDot(1134,597,130,'rgba(80,230,216,.25)');
    flower(1052,597,10,'#f5a623');flower(1216,597,10,'#e8455a');
    txt(st.buryMode?'BURY ×2':'END TURN',1134,588,24,CREAM,'center',true);
    txt(st.buryMode?'Pick a card + soil lane':'Answer the lead, or bury',1134,614,11,'#bfe8d8','center');
    panel(1014,646,240,64);
    txt(`Soil is ${st.soil.length?'rooting':'empty'}`,1134,666,13,'#ffd97a','center',true);
    txt(st.soil.length?`Next bloom in ${Math.min(...st.soil.map(s=>s.turns))} turn(s)`:'Bury weakest — returns doubled',1134,690,11,'#bfe8d8','center');
    panel(1014,722,240,56);
    txt(`Boons drafted ${st.boons.length}/18`,1134,740,12,GOLD,'center',true);
    txt(st.boons.length?st.boons.map(b=>b.name).join(' · ').slice(0,33):'Win a vault to draft 1 of 3',1134,760,10.5,'#bfe8d8','center');
    if(st.banner){panel(340,204,600,36,'rgba(104,22,36,.96)');
      glowDot(640,222,260,'rgba(255,120,120,.25)');
      txt(st.banner,640,223,15,'#ffd97a','center',true);}
    if(st.screen==='draft')drawDraft(st);
    if(st.screen==='win')drawEnd(st,true);
    if(st.screen==='loss')drawEnd(st,false);
  }
  function drawDraft(st){
    x.fillStyle='rgba(4,18,20,.7)';x.fillRect(0,0,1280,800);
    panel(240,150,800,470,'rgba(12,44,48,.98)');
    glowDot(640,200,320,'rgba(255,200,90,.18)');
    txt('VAULT TAKEN — DRAFT A BOON',640,196,30,GOLD,'center',true);
    txt('Choose 1 of 3 · boons stack all campaign · 18 to collect',640,228,14,'#bfe8d8','center');
    (st.draft||[]).forEach((b,i)=>{const bx=292+i*252;
      panel(bx,262,224,300,'rgba(16,56,60,.98)');
      cardArt(bx+16,278,192,122,{suit:b.suit,rankIdx:3+i*4});
      glowDot(bx+112,412,40,SUITS[b.suit].color+'55');
      circ(bx+112,412,17,SUITS[b.suit].deep,SUITS[b.suit].color,2.2);
      flower(bx+112,412,10,SUITS[b.suit].color);
      txt(b.name,bx+112,448,17,CREAM,'center',true);
      const words=b.text.split(' ');let line='',ly=476;
      for(const w of words){if((line+' '+w).length>24){txt(line,bx+112,ly,12.5,'#bfe8d8','center');ly+=20;line=w;}else line=line?line+' '+w:w;}
      txt(line,bx+112,ly,12.5,'#bfe8d8','center');
      txt(`Press ${i+1}`,bx+112,528,13,GOLD,'center',true);
    });
    txt(`Score ${st.playerScore} — ${st.foeScore} · Blooms ${st.blooms} · Best streak ${st.bestStreak}`,640,596,14,CREAM,'center');
  }
  function drawEnd(st,won){
    x.fillStyle='rgba(4,18,20,.64)';x.fillRect(0,0,1280,800);
    panel(340,220,600,330,'rgba(12,44,48,.98)');
    glowDot(640,290,300,won?'rgba(255,200,90,.25)':'rgba(255,120,150,.18)');
    for(let i=0;i<9;i++)flower(400+i*60,258,9,['#e8455a','#f5a623','#9a6bff','#2fbf8f'][i%4]);
    txt(won?'✿ VAULT BLOOMED ✿':'THE VAULT WILTED',640,300,36,won?'#ffd97a':'#ff9db0','center',true);
    txt(won?'Every buried card came back doubled.':'Bury earlier — roots need three turns.',640,338,15,'#bfe8d8','center');
    txt(`${st.playerScore} — ${st.foeScore}`,640,396,44,CREAM,'center',true);
    txt(`Blooms ${st.blooms} · Best streak ${st.bestStreak} · Charms ${st.charmsWon}/24`,640,444,15,GOLD,'center');
    txt(won?'Draft a boon and take the next vault':'Retry the vault — wardens remember',640,492,14,'#8ff5cf','center');
  }
  return { draw };
}
