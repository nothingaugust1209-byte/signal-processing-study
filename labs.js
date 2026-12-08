/* 実験ウィジェット：s平面・z平面・重み・ROC */
(function(){
const ax=(W,H,cx,cy,xl,yl)=>`<line x1="8" y1="${cy}" x2="${W-8}" y2="${cy}" stroke="var(--mute)" stroke-width="1.2"/><line x1="${cx}" y1="${H-8}" x2="${cx}" y2="8" stroke="var(--mute)" stroke-width="1.2"/><text x="${W-12}" y="${cy-8}" text-anchor="end" font-size="14" fill="var(--mute)">${xl}</text><text x="${cx+8}" y="22" font-size="14" fill="var(--mute)">${yl}</text>`;
const X=(x,y,c)=>`<g stroke="${c}" stroke-width="3.5" stroke-linecap="round"><line x1="${x-8}" y1="${y-8}" x2="${x+8}" y2="${y+8}"/><line x1="${x-8}" y1="${y+8}" x2="${x+8}" y2="${y-8}"/></g>`;
function mk(w,html,draw){w.innerHTML=`<div class="lab">${html}</div>`;const figs=[...w.querySelectorAll('.fig')];const go=()=>draw(figs);w.querySelectorAll('input').forEach(i=>i.oninput=go);w.querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>{w.querySelectorAll('[data-tg]').forEach(x=>x.classList.toggle('alt',x!==b));w.dataset.mode=b.dataset.tg;go()});const ro=new ResizeObserver(go);figs.forEach(f=>ro.observe(f));go();}
const val=(w,n)=>+w.querySelector(`[name=${n}]`).value;
const LABS={};
/* s平面の点と波形 */
LABS.splane=(w)=>mk(w,`<div><div class="fig"></div><label>σ（実部・増減） <span class="num" data-o="sg"></span><input type="range" name="sg" min="-1.2" max="0.8" step="0.05" value="-0.4"></label><label>ω（虚部・振動の速さ） <span class="num" data-o="om"></span><input type="range" name="om" min="0" max="8" step="0.1" value="4"></label></div><div><div class="fig"></div><div class="readout" data-o="txt"></div></div>`,(f)=>{
  const sg=val(w,'sg'),om=val(w,'om');w.querySelector('[data-o=sg]').textContent=sg.toFixed(2);w.querySelector('[data-o=om]').textContent=om.toFixed(1);
  {const W=f[0].clientWidth,H=f[0].clientHeight,cx=W*0.6,cy=H/2,sx=W*0.32/1.2,sy=H*0.42/8;
   f[0].innerHTML=`<svg width="${W}" height="${H}"><rect x="0" y="0" width="${cx}" height="${H}" fill="color-mix(in srgb,var(--pri) 10%,transparent)"/><rect x="${cx}" y="0" width="${W-cx}" height="${H}" fill="color-mix(in srgb,var(--bad) 10%,transparent)"/>${ax(W,H,cx,cy,'σ','jω')}<line x1="${cx}" y1="8" x2="${cx}" y2="${H-8}" stroke="var(--good)" stroke-width="3"/><text x="12" y="${H-14}" font-size="13" fill="var(--pri)" font-weight="700">減衰</text><text x="${W-12}" y="${H-14}" text-anchor="end" font-size="13" fill="var(--bad)" font-weight="700">発散</text>${X(cx+sg*sx,cy-om*sy,'var(--ink)')}${X(cx+sg*sx,cy+om*sy,'var(--mute)')}</svg>`;}
  {const W=f[1].clientWidth,H=f[1].clientHeight,m=14,T=6,cy=H/2,A=(H/2-m)/Math.max(1,Math.exp(Math.max(0,sg)*T));let p='',e1='',e2='';
   for(let i=0;i<=300;i++){const t=T*i/300,x=m+(W-2*m)*i/300,env=Math.exp(sg*t);p+=(i?'L':'M')+x.toFixed(1)+' '+(cy-A*env*Math.cos(om*t)).toFixed(1);e1+=(i?'L':'M')+x.toFixed(1)+' '+(cy-A*env).toFixed(1);e2+=(i?'L':'M')+x.toFixed(1)+' '+(cy+A*env).toFixed(1)}
   const col=sg<-0.02?'var(--pri)':sg>0.02?'var(--bad)':'var(--good)';
   f[1].innerHTML=`<svg width="${W}" height="${H}"><line x1="${m}" y1="${cy}" x2="${W-m}" y2="${cy}" stroke="var(--line)"/><path d="${e1}" fill="none" stroke="var(--mute)" stroke-dasharray="4 4"/><path d="${e2}" fill="none" stroke="var(--mute)" stroke-dasharray="4 4"/><path d="${p}" fill="none" stroke="${col}" stroke-width="2.5"/><text x="${W-m}" y="20" text-anchor="end" font-size="13" fill="var(--mute)">e^(σt)cos(ωt)　t：0〜6</text></svg>`;
   w.querySelector('[data-o=txt]').innerHTML=sg<-0.02?'σ < 0（左半平面）：包絡線（点線）が縮んでいく → <b>減衰振動</b>':sg>0.02?'σ > 0（右半平面）：包絡線が広がっていく → <b>発散振動（不安定）</b>':'σ = 0（虚軸上）：大きさが変わらない → <b>持続振動</b>。フーリエ変換が見ているのはここ';}
});
/* s → z の写像 */
LABS.sz=(w)=>mk(w,`<div><div class="fig"></div><label>σ <span class="num" data-o="sg"></span><input type="range" name="sg" min="-1" max="0.6" step="0.05" value="-0.3"></label><label>ω（T = 1） <span class="num" data-o="om"></span><input type="range" name="om" min="-3.1" max="3.1" step="0.05" value="1.2"></label></div><div><div class="fig"></div><div class="readout" data-o="txt"></div></div>`,(f)=>{
  const sg=val(w,'sg'),om=val(w,'om');w.querySelector('[data-o=sg]').textContent=sg.toFixed(2);w.querySelector('[data-o=om]').textContent=om.toFixed(2);
  {const W=f[0].clientWidth,H=f[0].clientHeight,cx=W*0.62,cy=H/2,sx=W*0.3/1,sy=H*0.42/Math.PI;
   f[0].innerHTML=`<svg width="${W}" height="${H}"><rect x="0" y="0" width="${cx}" height="${H}" fill="color-mix(in srgb,var(--pri) 10%,transparent)"/>${ax(W,H,cx,cy,'σ','jω')}<line x1="${cx}" y1="8" x2="${cx}" y2="${H-8}" stroke="var(--good)" stroke-width="3"/><line x1="8" y1="${cy-Math.PI*sy}" x2="${W-8}" y2="${cy-Math.PI*sy}" stroke="var(--line)" stroke-dasharray="4 4"/><line x1="8" y1="${cy+Math.PI*sy}" x2="${W-8}" y2="${cy+Math.PI*sy}" stroke="var(--line)" stroke-dasharray="4 4"/><text x="12" y="${cy-Math.PI*sy-6}" font-size="12" fill="var(--mute)">ω = π/T</text><text x="12" y="${H-12}" font-size="13" font-weight="700" fill="var(--pri)">s平面</text>${X(cx+sg*sx,cy-om*sy,'var(--bad)')}</svg>`;}
  {const W=f[1].clientWidth,H=f[1].clientHeight,cx=W/2,cy=H/2,R=Math.min(W,H)*0.3,r=Math.exp(sg),zx=cx+R*r*Math.cos(om),zy=cy-R*r*Math.sin(om);
   f[1].innerHTML=`<svg width="${W}" height="${H}"><circle cx="${cx}" cy="${cy}" r="${R}" fill="color-mix(in srgb,var(--pri) 10%,transparent)" stroke="var(--good)" stroke-width="3"/>${ax(W,H,cx,cy,'Re','Im')}<line x1="${cx}" y1="${cy}" x2="${zx}" y2="${zy}" stroke="var(--bad)" stroke-dasharray="4 3"/>${X(zx,zy,'var(--bad)')}<text x="${cx+R+4}" y="${cy+18}" font-size="12" fill="var(--good)">1</text><text x="12" y="${H-12}" font-size="13" font-weight="700" fill="var(--pri)">z平面</text></svg>`;
   const pos=Math.abs(sg)<0.02?'単位円の上':sg<0?'単位円の内側':'単位円の外側';
   w.querySelector('[data-o=txt]').innerHTML=`|z| = e<sup>σT</sup> = e<sup>${sg.toFixed(2)}</sup> ≈ <b class="num">${r.toFixed(3)}</b>、∠z = ωT = <b class="num">${om.toFixed(2)}</b> rad → <b>${pos}</b><br>σ が |z| を、ω が角度を決めてるのがわかる？`;}
});
/* 減衰する重み r^{-n} */
LABS.weight=(w)=>mk(w,`<div class="fig wide"></div><div><label>重みの r <span class="num" data-o="r"></span><input type="range" name="r" min="1" max="3" step="0.05" value="1.4"></label><div class="readout" data-o="txt"></div></div>`,(f)=>{
  const r=val(w,'r');w.querySelector('[data-o=r]').textContent=r.toFixed(2);
  const W=f[0].clientWidth,H=f[0].clientHeight,N=12,m=16,base=H-28,cap=H-56,q=2/r;const vals=[...Array(N)].map((_,n)=>q**n);const mx=Math.max(...vals,1);
  let s=`<svg width="${W}" height="${H}"><line x1="${m}" y1="${base}" x2="${W-m}" y2="${base}" stroke="var(--mute)"/>`;
  vals.forEach((v,n)=>{const x=m+10+(W-2*m-20)*n/(N-1),y=base-cap*v/mx,c=q<1?'var(--pri)':'var(--bad)';s+=`<line x1="${x}" y1="${base}" x2="${x}" y2="${y}" stroke="${c}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/><text x="${x}" y="${base+18}" text-anchor="middle" font-size="12" fill="var(--mute)">${n}</text>`});
  s+=`<text x="${W-m}" y="18" text-anchor="end" font-size="13" fill="var(--mute)">2ⁿ × r⁻ⁿ = (2/r)ⁿ　n = 0〜11</text></svg>`;f[0].innerHTML=s;
  w.querySelector('[data-o=txt]').innerHTML=`発散する信号 2ⁿu[n] に重み r⁻ⁿ を掛けると (2/r)ⁿ。公比 2/r = <b class="num">${q.toFixed(2)}</b> → ${q<1?'<b style="color:var(--pri)">1より小さいので、足し合わせても有限（収束）</b>':'<b style="color:var(--bad)">1以上なので、足すと無限大（発散）</b>'}<br>r = |z| が 2 より大きければ収束。これが「ROC：|z| > 2」の意味。`;
});
/* ROC：極 a と右側/左側 */
LABS.roc=(w)=>{w.dataset.mode='R';mk(w,`<div><div class="fig"></div></div><div><div class="row" style="margin-bottom:8px"><button class="nextbtn" data-tg="R">右側 aⁿu[n]</button><button class="nextbtn alt" data-tg="L">左側 −aⁿu[−n−1]</button></div><label>極の位置 a <span class="num" data-o="a"></span><input type="range" name="a" min="0.3" max="1.6" step="0.05" value="0.7"></label><div class="fig" style="aspect-ratio:auto;height:150px"></div><div class="readout" data-o="txt" style="margin-top:10px"></div></div>`,(f)=>{
  const a=val(w,'a'),R=w.dataset.mode!=='L';w.querySelector('[data-o=a]').textContent=a.toFixed(2);
  {const W=f[0].clientWidth,H=f[0].clientHeight,cx=W/2,cy=H/2,U=Math.min(W,H)*0.27,ra=a*U,sh='color-mix(in srgb,var(--pri) 22%,transparent)';
   f[0].innerHTML=`<svg width="${W}" height="${H}">${R?`<rect x="0" y="0" width="${W}" height="${H}" fill="${sh}"/><circle cx="${cx}" cy="${cy}" r="${ra}" fill="var(--bg2)"/>`:`<circle cx="${cx}" cy="${cy}" r="${ra}" fill="${sh}"/>`}<circle cx="${cx}" cy="${cy}" r="${ra}" fill="none" stroke="var(--bad)" stroke-width="2" stroke-dasharray="6 5"/><circle cx="${cx}" cy="${cy}" r="${U}" fill="none" stroke="var(--good)" stroke-width="2.5"/>${ax(W,H,cx,cy,'Re','Im')}${X(cx+ra,cy,'var(--bad)')}<text x="12" y="${H-12}" font-size="13" fill="var(--ink)" font-weight="700">塗り＝ROC　緑＝単位円　× ＝極</text></svg>`;}
  {const W=f[1].clientWidth,H=f[1].clientHeight,m=12,base=H/2,ns=[...Array(17)].map((_,i)=>i-8),vs=ns.map(n=>R?(n>=0?a**n:0):(n<=-1?-(a**n):0)),mx=Math.max(1,...vs.map(Math.abs).filter(isFinite));
   let s=`<svg width="${W}" height="${H}"><line x1="${m}" y1="${base}" x2="${W-m}" y2="${base}" stroke="var(--mute)"/>`;
   ns.forEach((n,i)=>{const x=m+(W-2*m)*i/16,v=Math.max(-mx,Math.min(mx,vs[i])),y=base-(H/2-14)*v/mx;s+=`<line x1="${x}" y1="${base}" x2="${x}" y2="${y}" stroke="var(--pri)" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3.5" fill="var(--pri)"/>${n%4===0?`<text x="${x}" y="${H-2}" text-anchor="middle" font-size="11" fill="var(--mute)">${n}</text>`:''}`});
   f[1].innerHTML=s+'</svg>';}
  const inU=R?a<1:a>1;
  w.querySelector('[data-o=txt]').innerHTML=`X(z) = z/(z − ${a.toFixed(2)})、ROC：<b>|z| ${R?'>':'<'} ${a.toFixed(2)}</b>（極の${R?'外側':'内側'}）<br>単位円を${inU?'<b style="color:var(--good)">含む → DTFTが存在・安定</b>':'<b style="color:var(--bad)">含まない → DTFTなし・不安定</b>'}`;
});};
window.LABS=LABS;
})();
