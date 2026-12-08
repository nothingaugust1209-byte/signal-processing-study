/* 実験ウィジェット（前期）：矩形波の合成・回転因子・DFT・FFTの計算量 */
(function(){
const L=window.LABS=window.LABS||{};
function mk(w,html,draw){w.innerHTML=`<div class="lab">${html}</div>`;const figs=[...w.querySelectorAll('.fig')];const go=()=>draw(figs);w.querySelectorAll('input').forEach(i=>i.oninput=go);const ro=new ResizeObserver(go);figs.forEach(f=>ro.observe(f));go();}
const v=(w,n)=>+w.querySelector(`[name=${n}]`).value;
const o=(w,n,t)=>{const e=w.querySelector(`[data-o=${n}]`);if(e)e.innerHTML=t};
/* 矩形波のフーリエ級数 部分和 */
L.fsum=(w)=>mk(w,`<div class="fig wide"></div><div><label>足す項の数（奇数次 n = 1, 3, 5, … を何個まで） <span class="num" data-o="m"></span><input type="range" name="m" min="0" max="25" step="1" value="2"></label><div class="readout" data-o="txt"></div></div>`,(f)=>{
  const m=v(w,'m');o(w,'m',m);const F=f[0],W=F.clientWidth,H=F.clientHeight,px=14,cy=H*0.78,sy=H*0.62;
  const X=t=>px+(W-2*px)*(t+2*Math.PI)/(4*Math.PI),Y=y=>cy-sy*y;
  const sq=t=>{let u=((t+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return Math.abs(u)<Math.PI/2?1:0};
  const fs=t=>{let s=0.5;for(let i=0;i<m;i++){const n=2*i+1;s+=2/(n*Math.PI)*Math.sin(n*Math.PI/2)*Math.cos(n*t)}return s};
  let p1='',p2='';for(let i=0;i<=600;i++){const t=-2*Math.PI+4*Math.PI*i/600;p1+=(i?'L':'M')+X(t).toFixed(1)+' '+Y(sq(t)).toFixed(1);p2+=(i?'L':'M')+X(t).toFixed(1)+' '+Y(fs(t)).toFixed(1)}
  F.innerHTML=`<svg width="${W}" height="${H}"><line x1="${px}" y1="${cy}" x2="${W-px}" y2="${cy}" stroke="var(--mute)"/><line x1="${X(0)}" y1="8" x2="${X(0)}" y2="${H-6}" stroke="var(--mute)"/><text x="${X(0)+6}" y="${Y(1)-6}" font-size="12" fill="var(--mute)">1</text><text x="${X(Math.PI)}" y="${cy+16}" font-size="12" text-anchor="middle" fill="var(--mute)">π</text><text x="${X(-Math.PI)}" y="${cy+16}" font-size="12" text-anchor="middle" fill="var(--mute)">−π</text><path d="${p1}" fill="none" stroke="var(--line)" stroke-width="3"/><path d="${p2}" fill="none" stroke="var(--pri)" stroke-width="2.5"/></svg>`;
  const terms=[...Array(Math.min(m,4))].map((_,i)=>{const n=2*i+1,s=Math.sin(n*Math.PI/2)>0?'+':'−';return `${s} ${n===1?'':'(1/'+n+')'}cos ${n===1?'':n}t`}).join(' ');
  o(w,'txt',m===0?'直流成分 a₀ = 1/2 だけ。まだただの横線。':`f(t) ≈ 1/2 + (2/π)( ${terms.replace(/^\+ /,'')}${m>4?' …':''} )<br>${m<3?'cos を足すたびに四角に近づく。':m<10?'角の近くにツノ（行き過ぎ）が残る → ギブス現象。':'項を増やすとツノは細くなるけど、高さ（約9%）は消えない。'}`);
});
/* 回転因子 W_N^k を単位円上に */
L.wcircle=(w)=>mk(w,`<div><div class="fig"></div></div><div><label>点数 N <span class="num" data-o="N"></span><input type="range" name="N" min="2" max="16" step="1" value="8"></label><label>指数 k（W<sup>k</sup>） <span class="num" data-o="k"></span><input type="range" name="k" min="0" max="20" step="1" value="2"></label><div class="readout" data-o="txt"></div></div>`,(f)=>{
  const N=v(w,'N'),k=v(w,'k');o(w,'N',N);o(w,'k',k);const F=f[0],W=F.clientWidth,H=F.clientHeight,cx=W/2,cy=H/2,R=Math.min(W,H)*0.36;
  let s=`<svg width="${W}" height="${H}"><line x1="8" y1="${cy}" x2="${W-8}" y2="${cy}" stroke="var(--mute)"/><line x1="${cx}" y1="8" x2="${cx}" y2="${H-8}" stroke="var(--mute)"/><text x="${W-10}" y="${cy-8}" text-anchor="end" font-size="13" fill="var(--mute)">Re</text><text x="${cx+8}" y="20" font-size="13" fill="var(--mute)">Im</text><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--good)" stroke-width="2"/>`;
  for(let m=0;m<N;m++){const a=-2*Math.PI*m/N,x=cx+R*Math.cos(a),y=cy-R*Math.sin(a);s+=`<circle cx="${x}" cy="${y}" r="5" fill="var(--mute)"/>`;const lx=cx+(R+18)*Math.cos(a),ly=cy-(R+18)*Math.sin(a);if(N<=12)s+=`<text x="${lx}" y="${ly+4}" text-anchor="middle" font-size="12" fill="var(--mute)">${m}</text>`}
  const a=-2*Math.PI*k/N,x=cx+R*Math.cos(a),y=cy-R*Math.sin(a);s+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--bad)" stroke-width="3"/><circle cx="${x}" cy="${y}" r="8" fill="var(--bad)"/></svg>`;F.innerHTML=s;
  const re=Math.cos(a),im=Math.sin(a),fmt=v=>Math.abs(v)<1e-9?'0':(Math.abs(v-Math.round(v))<1e-9?String(Math.round(v)):v.toFixed(3));
  const val=Math.abs(im)<1e-9?fmt(re):Math.abs(re)<1e-9?(im>0?'':'−')+(Math.abs(im)===1?'':fmt(Math.abs(im)))+'j':`${fmt(re)} ${im<0?'−':'+'} ${fmt(Math.abs(im))}j`;
  const r=k%N;o(w,'txt',`W = e<sup>−j2π/${N}</sup>（1回で ${(360/N).toFixed(1).replace('.0','')}° 時計回り）<br>W<sup>${k}</sup> = <b>${val}</b>${k>=N?`<br>${k} = ${N}×${Math.floor(k/N)} + ${r} なので W<sup>${k}</sup> = W<sup>${r}</sup>（1周すると戻る）`:''}${N%2===0&&k>=N/2&&k<N?`<br>W<sup>${k}</sup> = −W<sup>${k-N/2}</sup>（半周で符号反転）`:''}`);
});
/* cos の DFT */
L.dft=(w)=>mk(w,`<div class="fig wide"></div><div class="fig wide"></div><div><label>データ数 N <span class="num" data-o="N"></span><input type="range" name="N" min="4" max="16" step="1" value="8"></label><label>1周期のサンプル数（f<sub>s</sub>/f） <span class="num" data-o="P"></span><input type="range" name="P" min="2" max="16" step="1" value="8"></label><div class="readout" data-o="txt"></div></div>`,(f)=>{
  const N=v(w,'N'),P=v(w,'P');o(w,'N',N);o(w,'P',P);const x=[...Array(N)].map((_,n)=>Math.cos(2*Math.PI*n/P));
  const X=[...Array(N)].map((_,k)=>{let re=0,im=0;for(let n=0;n<N;n++){re+=x[n]*Math.cos(2*Math.PI*k*n/N);im-=x[n]*Math.sin(2*Math.PI*k*n/N)}return Math.hypot(re,im)});
  const stem=(F,vals,lab,col,ymax,sym)=>{const W=F.clientWidth,H=F.clientHeight,m=22,base=sym?H/2:H-24,sc=sym?(H/2-16):(H-44);let s=`<svg width="${W}" height="${H}"><line x1="${m}" y1="${base}" x2="${W-8}" y2="${base}" stroke="var(--mute)"/><text x="${W-10}" y="16" text-anchor="end" font-size="13" fill="var(--mute)">${lab}</text>`;
    if(sym){let p='';for(let i=0;i<=200;i++){const t=(N-0.0)*i/200,xx=m+(W-m-14)*t/N;p+=(i?'L':'M')+xx.toFixed(1)+' '+(base-sc*Math.cos(2*Math.PI*t/P)).toFixed(1)}s+=`<path d="${p}" fill="none" stroke="var(--line)" stroke-width="2"/>`}
    vals.forEach((q,i)=>{const xx=m+(W-m-14)*i/N,y=base-sc*q/ymax;s+=`<line x1="${xx}" y1="${base}" x2="${xx}" y2="${y}" stroke="${col}" stroke-width="2.5"/><circle cx="${xx}" cy="${y}" r="4" fill="${col}"/><text x="${xx}" y="${sym?H-4:H-6}" text-anchor="middle" font-size="11" fill="var(--mute)">${i}</text>`});F.innerHTML=s+'</svg>'};
  stem(f[0],x,'x[n] = cos(2πn / '+P+')','var(--pri)',1,true);const mx=Math.max(...X,1);stem(f[1],X,'|X[k]|','var(--bad)',mx,false);
  const ok=N%P===0,c=N/P;const nz=X.map((q,k)=>q>1e-6?k:null).filter(k=>k!=null);
  o(w,'txt',ok?`N = ${N} は 1周期（${P}点）の <b>${c}倍</b> → 整数周期。値が立つのは k = ${nz.join(', ')} だけで、大きさは N/2 = ${N/2}。`:`N = ${N} は 1周期（${P}点）の ${(N/P).toFixed(2)}倍 → <b>整数周期じゃない</b>。スペクトルがいろんな k に漏れてる（リーケージ）。`);
});
/* FFT の計算量 */
L.fftcount=(w)=>mk(w,`<div class="fig wide"></div><div><label>N = 2<sup>m</sup> の m <span class="num" data-o="m"></span><input type="range" name="m" min="1" max="16" step="1" value="9"></label><div class="readout" data-o="txt"></div></div>`,(f)=>{
  const m=v(w,'m'),N=2**m,d=N*N,ff=N/2*m;o(w,'m',m);const F=f[0],W=F.clientWidth,H=F.clientHeight,L0=Math.log10(Math.max(d,10)),bw=W-130;
  const bar=(y,val,lab,col)=>{const len=Math.max(3,bw*Math.log10(Math.max(val,1))/Math.log10(2**32));return `<text x="8" y="${y+18}" font-size="14" font-weight="700" fill="var(--ink)">${lab}</text><rect x="70" y="${y}" width="${len}" height="26" rx="6" fill="${col}"/><text x="${76+len}" y="${y+18}" font-size="13" fill="var(--ink)">${val.toLocaleString()}</text>`};
  F.innerHTML=`<svg width="${W}" height="${H}">${bar(50,d,'DFT','var(--bad)')}${bar(120,ff,'FFT','var(--pri)')}<text x="8" y="${H-14}" font-size="12" fill="var(--mute)">複素乗算の回数（棒の長さは対数目盛り）</text></svg>`;
  o(w,'txt',`N = ${N.toLocaleString()}：DFT は N² = <b>${d.toLocaleString()}</b> 回、FFT は (N/2)log₂N = ${N/2}×${m} = <b>${ff.toLocaleString()}</b> 回 → 約 <b>${(d/ff).toFixed(1)}</b> 倍速い`);
});
})();
