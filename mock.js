/* テスト対策：表3.1（フーリエ変換例）、値替え問題ジェネレータ、模擬テストの出題プール */
(function(){const S=String.raw;

/* ===== 表3.1 フーリエ変換例（資料10 p.50）: [g(t), G(ω), 条件, 覚え方] ===== */
window.FT31=[
[S`e^{-at}u(t)`,S`\dfrac{1}{a+j\omega}`,'a > 0','全部の基本。定義式に入れて 0〜∞ で積分するだけ（例題10-5）。ラプラス変換の 1/(s+a) で s → jω にしたのと同じ形。'],
[S`e^{at}u(-t)`,S`\dfrac{1}{a-j\omega}`,'a > 0','1番を左右反転（t → −t）したもの。時間を反転すると ω も −ω になるので、jω の前の符号が − になる。'],
[S`e^{-a|t|}`,S`\dfrac{2a}{a^2+\omega^2}`,'a > 0','右半分（1番）＋左半分（2番）。1/(a+jω) + 1/(a−jω) を通分すると分子 2a、分母 (a+jω)(a−jω) = a² + ω²。'],
[S`te^{-at}u(t)`,S`\dfrac{1}{(a+j\omega)^2}`,'a > 0','1番に t を掛けると、分母が1乗ふえて2乗になる。'],
[S`t^ne^{-at}u(t)`,S`\dfrac{n!}{(a+j\omega)^{n+1}}`,'a > 0','4番の一般形。n = 1 を入れると 1!/(a+jω)² で4番と一致。n = 0 なら1番。'],
[S`\delta(t)`,S`1`,'','インパルスは「全部の周波数を同じ強さ1で含む」。定義式に入れると t = 0 の値 e⁰ = 1 だけ残る。'],
[S`1`,S`2\pi\delta(\omega)`,'','6番の逆向き（双対性）。ずっと一定の信号は ω = 0（直流）の成分しかない。2π は逆変換の 1/(2π) を打ち消すための係数。'],
[S`e^{j\omega_0t}`,S`2\pi\delta(\omega-\omega_0)`,'','7番を ω₀ だけ横にずらしたもの（変調の性質：e^{jω₀t} を掛けると F(ω−ω₀)）。'],
[S`\cos\omega_0t`,S`\pi[\delta(\omega-\omega_0)+\delta(\omega+\omega_0)]`,'','cos = (e^{jω₀t} + e^{−jω₀t})/2 に8番を使う。2π × 1/2 = π。+ω₀ と −ω₀ の2本の線（例題10-7）。'],
[S`\sin\omega_0t`,S`j\pi[\delta(\omega+\omega_0)-\delta(\omega-\omega_0)]`,'','sin = (e^{jω₀t} − e^{−jω₀t})/(2j)。2π/(2j) = π/j = −jπ なので、符号を整理すると jπ[δ(ω+ω₀) − δ(ω−ω₀)]。+ω₀ が先に来るのに注意。'],
[S`u(t)`,S`\pi\delta(\omega)+\dfrac{1}{j\omega}`,'','u(t) = 1/2 + sgn(t)/2 と考える。1/2 → 7番の半分で πδ(ω)、sgn(t)/2 → 12番の半分で 1/(jω)。'],
[S`\mathrm{sgn}(t)`,S`\dfrac{2}{j\omega}`,'','符号関数（t > 0 で +1、t < 0 で −1）。11番の 1/(jω) のちょうど2倍。'],
[S`\cos\omega_0t\,u(t)`,S`\dfrac{\pi}{2}[\delta(\omega-\omega_0)+\delta(\omega+\omega_0)]+\dfrac{j\omega}{\omega_0^2-\omega^2}`,'','9番の半分 ＋ おまけの分数。おまけの分子は jω。ラプラス変換 s/(s²+ω₀²) で s → jω にしたものと同じ。'],
[S`\sin\omega_0t\,u(t)`,S`\dfrac{\pi}{2j}[\delta(\omega-\omega_0)-\delta(\omega+\omega_0)]+\dfrac{\omega_0}{\omega_0^2-\omega^2}`,'','10番の半分 ＋ おまけの分数。おまけの分子は ω₀。ラプラス変換 ω₀/(s²+ω₀²) で s → jω にしたものと同じ。']
];

/* ===== 乱数・数の書き方 ===== */
const RNG=seed=>{let a=seed>>>0;const f=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.int=(lo,hi)=>lo+Math.floor(f()*(hi-lo+1));f.pick=A=>A[Math.floor(f()*A.length)];return f};
const fm=x=>String(Math.round(x*1e6)/1e6);
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1};
// 分数 n/d を TeX に（d>0 にそろえて約分）
const fr=(n,d=1)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d);n/=g;d/=g;if(d===1)return String(n);return (n<0?'-':'')+`\\frac{${Math.abs(n)}}{${d}}`};
// 小数（0.2 など）を分数に
const toF=x=>{let d=1;while(Math.abs(Math.round(x*d)-x*d)>1e-9&&d<1e6)d*=10;let n=Math.round(x*d);const g=gcd(n,d);return [n/g,d/g]};
const coef=(c,s)=>c===1?s:c===-1?'-'+s:c+s; // 係数1は省略
const sg=(x,first)=>x<0?'-'+fm(-x):(first?'':'+')+fm(x);
// 複素数 [re,im]（整数）を TeX に
const cx=([a,b])=>{if(!b)return String(a);const im=(Math.abs(b)===1?'':Math.abs(b))+'j';if(!a)return (b<0?'-':'')+im;return a+(b<0?'-':'+')+im};
const ptex=(c,v='z')=>{let s='';c.forEach((x,i)=>{if(!x)return;const t=i===0?'':i===1?`${v}^{-1}`:`${v}^{-${i}}`;const ax=Math.abs(x);const body=t?(ax===1?'':ax)+t:String(ax);s+=(x<0?'-':s?'+':'')+body});return s||'0'};

/* ===== 値替え問題ジェネレータ =====
   どれも (乱数) => {base, title, q, steps:[{why,m}|{t}], final:[tex], trap} を返す。
   base は元になった例題（'ch3-11' なら例題3-11）。 */
const G={};

// フーリエ変換：e^{-at}u(t)（例題10-5）
G.ftexp=(r,short)=>{const a=r.pick([2,3,4,5]);const ea=`e^{-${a}t}`;
 const steps=[
  {why:'フーリエ変換の定義式を書く。',m:S`X(\omega)=\int_{-\infty}^{\infty}x(t)e^{-j\omega t}dt`},
  {why:'u(t) は t < 0 で 0、t ≥ 0 で 1。0 の区間は積分しても 0 なので、積分は 0 から ∞ だけ残る。',m:S`X(\omega)=\int_{0}^{\infty}${ea}e^{-j\omega t}dt`},
  {why:`指数法則 eᴬ·eᴮ = eᴬ⁺ᴮ で1つにまとめる。−${a}t − jωt = −(${a} + jω)t。`,m:S`=\int_0^\infty e^{-(${a}+j\omega)t}dt`},
  {why:`積分公式 ∫e^{−ct}dt = −(1/c)e^{−ct} を、c = ${a} + jω として使う。`,m:S`=\left[-\frac{1}{${a}+j\omega}e^{-(${a}+j\omega)t}\right]_0^\infty`},
  {why:`上限 t → ∞：e^{−${a}t} → 0 で、e^{−jωt} は大きさ1のまま回るだけなので、掛けると 0。下限 t = 0：e⁰ = 1。「上限 − 下限」= 0 − 1。`,m:S`=-\frac{1}{${a}+j\omega}(0-1)=\frac{1}{${a}+j\omega}`}];
 if(short)return {steps,final:[S`X(\omega)=\int_0^\infty e^{-(${a}+j\omega)t}dt=\frac{1}{${a}+j\omega}`],q:S`$x(t)=${ea}u(t)$ のフーリエ変換を求めよ。`};
 steps.push(
  {why:`振幅 = 分子の大きさ ÷ 分母の大きさ。複素数 ${a} + jω の大きさは √(${a}² + ω²)。`,m:S`|X(\omega)|=\frac{1}{\sqrt{${a}^2+\omega^2}}=\frac{1}{\sqrt{${a*a}+\omega^2}}`},
  {why:`位相 = 分子の角度 − 分母の角度。分子 1 は実数なので角度 0、分母 ${a} + jω の角度は tan⁻¹(ω/${a})。`,m:S`\theta(\omega)=0-\tan^{-1}\frac{\omega}{${a}}=-\tan^{-1}\frac{\omega}{${a}}`},
  {why:'ω = 0 を代入する。',m:S`|X(0)|=\frac{1}{\sqrt{${a*a}}}=\frac{1}{${a}}`});
 return {base:'ch10-5',title:`e^{−${a}t}u(t) のフーリエ変換と振幅・位相`,
  q:S`$x(t)=${ea}u(t)$ のフーリエ変換 $X(\omega)$ を求めよ。また振幅スペクトル $|X(\omega)|$、位相スペクトル $\theta(\omega)$ を求め、$|X(0)|$ の値を答えよ。`,steps,
  final:[S`X(\omega)=\int_0^\infty e^{-(${a}+j\omega)t}dt=\left[-\frac{e^{-(${a}+j\omega)t}}{${a}+j\omega}\right]_0^\infty=\frac{1}{${a}+j\omega}`,S`|X(\omega)|=\frac{1}{\sqrt{${a*a}+\omega^2}},\quad\theta(\omega)=-\tan^{-1}\frac{\omega}{${a}},\quad|X(0)|=\frac1{${a}}`],
  trap:'t → ∞ で e^{−(a+jω)t} が 0 になる理由（e^{−at} → 0、e^{−jωt} は大きさ1）と、「0 − 1」のマイナスとマイナスで符号がプラスになるところ。'}};

// 矩形パルス（例題10-8）
G.rect=r=>{const A=r.pick([1,2,3]),T=r.pick([1,2,4]),h=T/2,hs=h===1?'':fm(h),As=A===1?'':A;
 const z={0.5:S`2\pi`,1:S`\pi`,2:S`\frac{\pi}{2}`}[h];
 const steps=[
  {why:'フーリエ変換の定義式を書く。',m:S`X(\omega)=\int_{-\infty}^{\infty}x(t)e^{-j\omega t}dt`},
  {why:`x(t) は |t| ≤ ${fm(h)} の間だけ ${A}、外は 0。0 の区間は積分しても 0 なので区間は −${fm(h)}〜${fm(h)} だけ。定数 ${A} は積分の外に出す。`,m:S`X(\omega)=${As}\int_{-${fm(h)}}^{${fm(h)}}e^{-j\omega t}dt`},
  {why:'積分公式 ∫e^{−ct}dt = −(1/c)e^{−ct} を c = jω で使う。',m:S`=${As}\left[-\frac{1}{j\omega}e^{-j\omega t}\right]_{-${fm(h)}}^{${fm(h)}}`},
  {why:`上限 t = ${fm(h)} を入れたもの − 下限 t = −${fm(h)} を入れたもの。`,m:S`=-\frac{${A}}{j\omega}\left(e^{-j${hs}\omega}-e^{j${hs}\omega}\right)`},
  {why:'前のマイナスをカッコの中に入れて、引き算の順番を入れ替える：−(B − C) = C − B。',m:S`=\frac{${A}}{j\omega}\left(e^{j${hs}\omega}-e^{-j${hs}\omega}\right)`},
  {why:'オイラーの公式 e^{jθ} = cosθ + j sinθ、e^{−jθ} = cosθ − j sinθ を引き算すると cos が消えて 2j sinθ が残る。',m:S`e^{j${hs}\omega}-e^{-j${hs}\omega}=(\cos ${hs}\omega+j\sin ${hs}\omega)-(\cos ${hs}\omega-j\sin ${hs}\omega)=2j\sin ${hs}\omega`},
  {why:'代入すると分子と分母の j が約分で消える。',m:S`X(\omega)=\frac{${A}\cdot2j\sin ${hs}\omega}{j\omega}=\frac{${2*A}\sin ${hs}\omega}{\omega}`},
  {why:`sinc の形 sin x / x にするため、分母を ${hs||'1·'}ω にそろえる。${2*A}/ω = ${2*A*h}/(${fm(h)}ω) なので係数は ${2*A*h}（= 高さ × 幅 = ${A} × ${T}）。`,m:S`X(\omega)=${A*T}\cdot\frac{\sin ${hs}\omega}{${hs}\omega}=${A*T}\,\mathrm{sinc}(${hs}\omega)`},
  {why:'ω → 0 のとき sin x / x → 1。だから X(0) は 高さ × 幅 ＝ パルスの面積。',m:S`X(0)=${A*T}`},
  {why:`X(ω) = 0 になるのは sin ${hs}ω = 0 のとき。正で最初に来るのは ${hs}ω = π。`,m:S`${hs}\omega=\pi\ \Rightarrow\ \omega=${z}`}];
 return {base:'ch10-8',title:`高さ${A}・幅${T}の矩形パルスのフーリエ変換`,
  q:S`$x(t)=\begin{cases}${A}&(|t|\le ${fm(h)})\\0&(|t|>${fm(h)})\end{cases}$ のフーリエ変換 $X(\omega)$ を求め、sinc 関数 $\mathrm{sinc}\,x=\frac{\sin x}{x}$ で表せ。また $X(0)$ と、$X(\omega)=0$ となる最小の正の $\omega$ を答えよ。`,steps,
  final:[S`X(\omega)=${As}\int_{-${fm(h)}}^{${fm(h)}}e^{-j\omega t}dt=\frac{${A}}{j\omega}\left(e^{j${hs}\omega}-e^{-j${hs}\omega}\right)=\frac{${2*A}\sin ${hs}\omega}{\omega}`,S`X(\omega)=${A*T}\,\mathrm{sinc}(${hs}\omega),\quad X(0)=${A*T},\quad\omega=${z}`],
  trap:'e^{jθ} − e^{−jθ} = 2j sinθ の「2j」。j を落とすと最後に j が約分できなくなる。積分区間を −T/2〜T/2 に絞る理由も書けるように。'}};

// フーリエ級数：矩形波（例題10-1）
G.fsq=r=>{const A=r.pick([2,3,4,6]);
 const pi=(n,d)=>{const g=gcd(n,d);n/=g;d/=g;const s=n<0?'-':'';n=Math.abs(n);return s+S`\frac{${n}}{${d===1?'':d}\pi}`};
 return {base:'ch10-1',title:`高さ${A}の矩形波のフーリエ係数`,
  q:S`周期 $T_0=2\pi$ の矩形波 $f(t)=\begin{cases}${A}&(|t|\lt\frac{\pi}{2})\\0&(\frac{\pi}{2}\lt|t|\le\pi)\end{cases}$ のフーリエ係数 $a_0,\ a_n,\ b_n$ を求め、$a_1,a_2,a_3$ の値を答えよ。`,
  steps:[
  {why:'基本角周波数 ω₀ = 2π/T₀。T₀ = 2π なので ω₀ = 1。だから cos(nω₀t) = cos(nt)。',m:S`\omega_0=\frac{2\pi}{T_0}=\frac{2\pi}{2\pi}=1`},
  {why:'a₀ の公式：a₀ = (1/T₀)∫f(t)dt（1周期の平均）。f = 0 の区間は積分しても 0 なので −π/2〜π/2 だけ。',m:S`a_0=\frac{1}{2\pi}\int_{-\pi/2}^{\pi/2}${A}\,dt=\frac{1}{2\pi}\cdot${A}\cdot\left(\frac\pi2-\left(-\frac\pi2\right)\right)=\frac{${A}\pi}{2\pi}=${fr(A,2)}`},
  {why:'aₙ の公式：aₙ = (2/T₀)∫f(t)cos(nω₀t)dt。2/T₀ = 2/(2π) = 1/π。',m:S`a_n=\frac{1}{\pi}\int_{-\pi/2}^{\pi/2}${A}\cos(nt)\,dt=\frac{${A}}{\pi}\left[\frac{\sin(nt)}{n}\right]_{-\pi/2}^{\pi/2}`},
  {why:'上限 − 下限。sin は奇関数なので sin(−x) = −sin x。引き算が足し算になって2倍。',m:S`\sin\frac{n\pi}{2}-\sin\left(-\frac{n\pi}{2}\right)=\sin\frac{n\pi}{2}+\sin\frac{n\pi}{2}=2\sin\frac{n\pi}{2}`},
  {why:'まとめる。',m:S`a_n=\frac{${A}}{n\pi}\cdot2\sin\frac{n\pi}{2}=\frac{${2*A}}{n\pi}\sin\frac{n\pi}{2}`},
  {why:'n = 1, 2, 3 を代入。sin(π/2) = 1、sin π = 0、sin(3π/2) = −1。',m:S`a_1=${pi(2*A,1)},\quad a_2=0,\quad a_3=${pi(-2*A,3)}`},
  {why:'bₙ：f(t) は左右対称（偶関数）、sin(nt) は奇関数。偶 × 奇 = 奇関数で、−π〜π のような対称な区間で積分すると 0。',m:S`b_n=0`}],
  final:[S`a_0=\frac{1}{2\pi}\int_{-\pi/2}^{\pi/2}${A}\,dt=${fr(A,2)}`,S`a_n=\frac{${A}}{\pi}\left[\frac{\sin nt}{n}\right]_{-\pi/2}^{\pi/2}=\frac{${2*A}}{n\pi}\sin\frac{n\pi}{2},\qquad b_n=0`,S`a_1=${pi(2*A,1)},\ a_2=0,\ a_3=${pi(-2*A,3)}`],
  trap:'sin(nπ/2) − sin(−nπ/2) で、sin(−x) = −sin x を使って「引き算が足し算になる」ところ。bₙ = 0 の理由（偶関数 × 奇関数）も一言書けるように。'}};

// 逆フーリエ変換：2πδ(ω−ω0)
G.invft=r=>{const w=r.pick([2,3,5]);return {steps:[
  {why:'逆フーリエ変換の定義式を書く。',m:S`x(t)=\frac{1}{2\pi}\int_{-\infty}^{\infty}X(\omega)e^{j\omega t}d\omega`},
  {why:'X(ω) を代入。2π と 1/(2π) が約分で消える。',m:S`x(t)=\frac{1}{2\pi}\int_{-\infty}^{\infty}2\pi\delta(\omega-${w})e^{j\omega t}d\omega=\int_{-\infty}^{\infty}\delta(\omega-${w})e^{j\omega t}d\omega`},
  {why:`δ(ω − ${w}) は ω = ${w} の1点だけ立っている。積分すると「相方の関数に ω = ${w} を入れた値」だけが残る（ふるい分け性質）。`,m:S`x(t)=e^{j${w}t}`}],
 final:[S`x(t)=\frac{1}{2\pi}\int2\pi\delta(\omega-${w})e^{j\omega t}d\omega=e^{j${w}t}`],q:S`$X(\omega)=2\pi\delta(\omega-${w})$ を逆フーリエ変換せよ。`}};

// ラプラス変換（例題1-3, 1-4）
G.lap=(r,short)=>{const k=short?'exp':r.pick(['exp','cos','sin']);
 if(k==='exp'){const a=r.pick([2,3,5]);const steps=[
  {why:'ラプラス変換（片側）の定義式を書く。',m:S`X(s)=\int_0^\infty x(t)e^{-st}dt`},
  {why:'x(t) を代入。t ≥ 0 では u(t) = 1。指数法則でまとめる。',m:S`=\int_0^\infty e^{-${a}t}e^{-st}dt=\int_0^\infty e^{-(s+${a})t}dt`},
  {why:`積分公式 ∫e^{−ct}dt = −(1/c)e^{−ct} を c = s + ${a} で使う。`,m:S`=\left[-\frac{1}{s+${a}}e^{-(s+${a})t}\right]_0^\infty`},
  {why:`s = σ + jω とおくと、t → ∞ で 0 になるのは σ + ${a} > 0、つまり σ > −${a} のとき（これが収束領域）。下限 t = 0 は e⁰ = 1。`,m:S`=-\frac{1}{s+${a}}(0-1)=\frac{1}{s+${a}}\qquad(\sigma>-${a})`}];
  return {base:'ch1-3',title:`e^{−${a}t}u(t) のラプラス変換`,q:S`$x(t)=e^{-${a}t}u(t)$ のラプラス変換 $X(s)$ と収束領域を求めよ。`,steps,
   final:[S`X(s)=\int_0^\infty e^{-(s+${a})t}dt=\frac{1}{s+${a}}\qquad(\sigma>-${a})`],trap:'収束条件。e^{−(σ+a)t} → 0 になるのは σ + a > 0、つまり σ > −a（σ > a ではない）。'}}
 const w=r.pick([2,3,4,5]),cos=k==='cos';
 return {base:'ch1-4',title:`${cos?'cos':'sin'}(${w}t)u(t) のラプラス変換`,q:S`$x(t)=${cos?'\\cos':'\\sin'}(${w}t)u(t)$ のラプラス変換 $X(s)$ を求めよ。`,
  steps:[
  {why:'オイラーの公式から、cos と sin を指数関数で書き直す（指数関数なら変換表 e^{at}u(t) ↔ 1/(s−a) が使える）。',m:cos?S`\cos ${w}t=\frac{e^{j${w}t}+e^{-j${w}t}}{2}`:S`\sin ${w}t=\frac{e^{j${w}t}-e^{-j${w}t}}{2j}`},
  {why:`e^{at}u(t) ↔ 1/(s − a) を a = j${w} と a = −j${w} で使う（線形性で1項ずつ）。`,m:cos?S`X(s)=\frac12\left(\frac{1}{s-j${w}}+\frac{1}{s+j${w}}\right)`:S`X(s)=\frac{1}{2j}\left(\frac{1}{s-j${w}}-\frac{1}{s+j${w}}\right)`},
  {why:`通分する。分母 (s − j${w})(s + j${w}) = s² − (j${w})² = s² − j²·${w*w} = s² + ${w*w}（j² = −1）。`,m:cos?S`=\frac12\cdot\frac{(s+j${w})+(s-j${w})}{s^2+${w*w}}=\frac12\cdot\frac{2s}{s^2+${w*w}}`:S`=\frac{1}{2j}\cdot\frac{(s+j${w})-(s-j${w})}{s^2+${w*w}}=\frac{1}{2j}\cdot\frac{2j\cdot${w}}{s^2+${w*w}}`},
  {why:cos?'2 が約分で消える。':'2j が約分で消える。',m:cos?S`X(s)=\frac{s}{s^2+${w*w}}`:S`X(s)=\frac{${w}}{s^2+${w*w}}`}],
  final:[cos?S`X(s)=\frac12\left(\frac{1}{s-j${w}}+\frac{1}{s+j${w}}\right)=\frac{s}{s^2+${w*w}}`:S`X(s)=\frac{1}{2j}\left(\frac{1}{s-j${w}}-\frac{1}{s+j${w}}\right)=\frac{${w}}{s^2+${w*w}}`],
  trap:`分母の (s − j${w})(s + j${w}) = s² + ${w*w}。j² = −1 なので「−」が「+」になる。${cos?'cos は分子 s':'sin は分子 ω₀ = '+w}。`}};

// z変換：aⁿu[n]（例題2-3）
G.zexp=r=>{const a=r.pick([0.5,0.8,0.4,-0.5,0.25,2]),c=r.pick([1,2,3]),cs=c===1?'':c,aa=fm(Math.abs(a)),ap=a<0?`(${fm(a)})`:`(${fm(a)})`;
 const den=S`z${a<0?'+':'-'}${aa}`,den1=S`1${a<0?'+':'-'}${aa}z^{-1}`;
 return {base:'ch2-3',title:`${c===1?'':c}(${fm(a)})ⁿu[n] のz変換とROC`,q:S`$x[n]=${cs}${ap}^nu[n]$ のz変換 $X(z)$ と収束領域（ROC）を求めよ。`,
  steps:[
  {why:'z変換の定義式を書く。',m:S`X(z)=\sum_{n=-\infty}^{\infty}x[n]z^{-n}`},
  {why:'u[n] は n < 0 で 0。0 の項は足しても 0 なので、和は n = 0 から。',m:S`X(z)=\sum_{n=0}^{\infty}${cs}${ap}^nz^{-n}`},
  {why:'z^{−n} = (z^{−1})ⁿ。aⁿ と (z^{−1})ⁿ はどちらも n 乗なので、(a z^{−1})ⁿ にまとめられる。',m:S`=${cs}\sum_{n=0}^{\infty}\left(${fm(a)}z^{-1}\right)^n`},
  {why:`等比級数の公式 Σqⁿ = 1/(1 − q)（|q| < 1 のときだけ使える）。q = ${fm(a)}z^{−1}。`,m:S`=\frac{${c}}{${den1}}`},
  {why:'分子と分母に z を掛けて z^{−1} を消す（z·z^{−1} = 1）。',m:S`X(z)=\frac{${cs}z}{${den}}`},
  {why:`収束の条件 |q| < 1 を z について解く：|${fm(a)}z^{−1}| < 1 → ${aa}/|z| < 1 → |z| > ${aa}。`,m:S`\text{ROC}:\ |z|>${aa}`},
  {t:`半径 ${aa} の円の外側。右側信号（n ≥ 0 でずっと続く信号）のROCは円の外側、という性質とも合っている。`}],
  final:[S`X(z)=\sum_{n=0}^{\infty}${cs}\left(${fm(a)}z^{-1}\right)^n=\frac{${c}}{${den1}}=\frac{${cs}z}{${den}}`,S`\text{ROC}:\ |${fm(a)}z^{-1}|\lt1\ \Rightarrow\ |z|>${aa}`],
  trap:`収束条件 |a z^{−1}| < 1 を |z| > |a| に直すところ。向きを逆（|z| < |a|）にしないように。${a<0?'a が負のときは z − (−'+aa+') = z + '+aa+' になる符号にも注意。':''}`}};

// z変換：2つの右側信号の和（例題2-9）
G.zsum=r=>{const P=[[0.5,0.25],[0.5,-0.5],[0.8,0.4],[0.5,0.2],[0.6,0.3]];const [a,b]=r.pick(P);
 const zm=x=>x<0?`z+${fm(-x)}`:`z-${fm(x)}`;const s=a+b,p=a*b;
 return {base:'ch2-9',title:`(${fm(a)})ⁿu[n] + (${fm(b)})ⁿu[n] を1つの有理式に`,q:S`$x[n]=(${fm(a)})^nu[n]+(${fm(b)})^nu[n]$ のz変換を1つの有理式にまとめ、ROCを求めよ。`,
  steps:[
  {why:'線形性：足し算の信号は、それぞれをz変換して足せばいい。',m:S`X(z)=\mathcal Z[(${fm(a)})^nu[n]]+\mathcal Z[(${fm(b)})^nu[n]]`},
  {why:'変換表 aⁿu[n] ↔ z/(z − a)（|z| > |a|）を2回使う。',m:S`X(z)=\frac{z}{${zm(a)}}+\frac{z}{${zm(b)}}`},
  {why:'通分。分母どうしを掛けたものを共通の分母にする。',m:S`=\frac{z(${zm(b)})+z(${zm(a)})}{(${zm(a)})(${zm(b)})}`},
  {why:`分子を展開：z² ${sg(-b)}z + z² ${sg(-a)}z = 2z² ${sg(-s)}z。分母を展開：z² − (${fm(a)} + ${fm(b)})z + ${fm(a)}·${fm(b)}。`,m:S`X(z)=\frac{2z^2${sg(-s)}z}{z^2${sg(-s)}z${sg(p)}}`},
  {why:`ROC は両方のROCの共通部分。|z| > ${fm(Math.abs(a))} かつ |z| > ${fm(Math.abs(b))} → 大きい方の外側。`,m:S`\text{ROC}:\ |z|>${fm(Math.max(Math.abs(a),Math.abs(b)))}`}],
  final:[S`X(z)=\frac{z}{${zm(a)}}+\frac{z}{${zm(b)}}=\frac{2z^2${sg(-s)}z}{(${zm(a)})(${zm(b)})}`,S`\text{ROC}:\ |z|>${fm(Math.max(Math.abs(a),Math.abs(b)))}`],
  trap:'ROC は「両方が収束するところ」＝共通部分。小さい方の円の外側ではなく、大きい方の円の外側。'}};

// z変換：有限長信号（例題2-6）
G.finite=r=>{const v=[r.int(1,4),r.int(1,4),r.int(1,4)];const n0=r.pick([0,0,-1]);
 const term=(x,n)=>{const p=n===0?'':n===-1?'z':n===1?'z^{-1}':`z^{-${n}}`;return (x===1&&p?'':x)+p};
 const X=v.map((x,i)=>term(x,n0+i)).join('+');
 const ns=v.map((_,i)=>n0+i);
 return {base:'ch2-6',title:`有限長信号 {${v.join(', ')}} のz変換`,
  q:S`$x[n]=\{${v.join(',\\ ')}\}$（左から $n=${ns.join(',')}$）のz変換 $X(z)$ と収束領域を求めよ。`,
  steps:[
  {why:'z変換の定義式を書く。',m:S`X(z)=\sum_{n=-\infty}^{\infty}x[n]z^{-n}`},
  {why:`x[n] が 0 でないのは n = ${ns.join(', ')} の3つだけ。0 の項は足しても 0 なので、3項だけ書き出す。`,m:S`X(z)=x[${ns[0]}]z^{${-ns[0]}}+x[${ns[1]}]z^{${-ns[1]}}+x[${ns[2]}]z^{${-ns[2]}}`},
  {why:'値を代入。z⁰ = 1。',m:S`X(z)=${X}`},
  {why:n0===0?'z^{−1}, z^{−2} は 1/z, 1/z² のこと。z = 0 だと 0 で割ることになって ∞ になる。それ以外の z では有限個の足し算なので必ず有限。':'z の項（z¹）は |z| → ∞ で ∞ になる。z^{−1} の項は z = 0 で ∞ になる。それ以外は有限個の足し算なので必ず有限。',m:n0===0?S`\text{ROC}:\ |z|>0\ (z\ne0)`:S`\text{ROC}:\ 0\lt|z|\lt\infty`}],
  final:[S`X(z)=\sum_n x[n]z^{-n}=${X}`,n0===0?S`\text{ROC}:\ z\ne0\ (|z|>0)`:S`\text{ROC}:\ 0\lt|z|\lt\infty`],
  trap:'z の指数は −n。n = 2 なら z^{−2}、n = −1 なら z^{+1}。符号を逆にしやすい。'}};

// 推移定理（例題3-8 レポート）
G.shift=r=>{const c=r.pick([2,3,4,5]),a=r.pick([0.2,0.4,0.5,0.6,0.8]),k=r.pick([1,2,3]);
 const res=k===1?S`\frac{${c}}{z-${fm(a)}}`:k===2?S`\frac{${c}}{z(z-${fm(a)})}`:S`\frac{${c}}{z^2(z-${fm(a)})}`;
 return {base:'ch3-8',title:`${c}(${fm(a)})^{n−${k}}u[n−${k}] のz変換`,q:S`$x[n]=${c}(${fm(a)})^{n-${k}}u[n-${k}]$ のz変換を求めよ。`,
  steps:[
  {why:`「ずらす前」の信号を v[n] = (${fm(a)})ⁿu[n] とおく。x[n] は v[n] を ${k} だけ右（遅れる方）にずらして ${c} 倍したもの。u も一緒に n − ${k} になっているのがポイント。`,m:S`x[n]=${c}\,v[n-${k}],\qquad v[n]=(${fm(a)})^nu[n]`},
  {why:'v[n] のz変換は変換表 aⁿu[n] ↔ z/(z − a)。',m:S`V(z)=\frac{z}{z-${fm(a)}}\qquad(|z|>${fm(a)})`},
  {why:`推移定理：k だけ遅らせると z^{−k} が掛かる。今は k = ${k}。`,m:S`\mathcal Z[v[n-${k}]]=z^{-${k}}V(z)`},
  {why:`代入して ${c} 倍。z^{−${k}}·z = z^{${1-k}}。`,m:S`X(z)=${c}z^{-${k}}\cdot\frac{z}{z-${fm(a)}}=${res}`},
  {why:'ROC は v[n] と同じ（ずらしても円の外側のまま）。',m:S`\text{ROC}:\ |z|>${fm(a)}`}],
  final:[S`X(z)=${c}z^{-${k}}\mathcal Z[(${fm(a)})^nu[n]]=${c}z^{-${k}}\frac{z}{z-${fm(a)}}=${res}\quad(|z|>${fm(a)})`],
  trap:'推移定理が使えるのは u[n−k] も一緒にずれているとき。z^{−k}·z の指数計算（−k + 1）もミスしやすい。'}};

// z領域の微分 n aⁿu[n]（例題3-9 レポート）
G.nan=r=>{const a=r.pick([0.2,0.25,0.4,0.6,0.8]);
 return {base:'ch3-9',title:`n(${fm(a)})ⁿu[n] のz変換`,q:S`$x[n]=n(${fm(a)})^nu[n]$ のz変換を、z領域の微分の性質を使って求めよ。`,
  steps:[
  {why:'z領域の微分の性質：n を掛けると「−z × (z で微分)」になる。',m:S`n\,x[n]\ \leftrightarrow\ -z\frac{dX(z)}{dz}`},
  {why:'n を掛ける前の信号 (a)ⁿu[n] のz変換は変換表から。',m:S`\mathcal Z[(${fm(a)})^nu[n]]=\frac{z}{z-${fm(a)}}`},
  {why:`商の微分 (f/g)' = (f'g − fg')/g²。f = z（f' = 1）、g = z − ${fm(a)}（g' = 1）。`,m:S`\frac{d}{dz}\frac{z}{z-${fm(a)}}=\frac{1\cdot(z-${fm(a)})-z\cdot1}{(z-${fm(a)})^2}=\frac{-${fm(a)}}{(z-${fm(a)})^2}`},
  {why:'−z を掛ける。マイナス × マイナスでプラスになる。',m:S`X(z)=-z\cdot\frac{-${fm(a)}}{(z-${fm(a)})^2}=\frac{${fm(a)}z}{(z-${fm(a)})^2}`},
  {why:'ROC は元の信号と同じ。',m:S`\text{ROC}:\ |z|>${fm(a)}`}],
  final:[S`X(z)=-z\frac{d}{dz}\left(\frac{z}{z-${fm(a)}}\right)=-z\cdot\frac{-${fm(a)}}{(z-${fm(a)})^2}=\frac{${fm(a)}z}{(z-${fm(a)})^2}\quad(|z|>${fm(a)})`],
  trap:'分子の (z − a) − z = −a の計算と、最後の −z × (−a) でプラスになるところ。'}};

// 畳み込み（例題3-10 レポート）
G.conv=r=>{let h,x;do{h=[r.pick([1,2]),r.int(-2,2),r.int(-1,3)];x=[r.int(1,3),r.pick([-1,1,2])]}while(!h[2]||!h[1]);
 const y=[0,0,0,0];x.forEach((xv,i)=>h.forEach((hv,j)=>y[i+j]+=xv*hv));
 const pr=(p)=>p<0?`(${p})`:p;
 const r0=h.map(v=>x[0]*v),r1=h.map(v=>x[1]*v);
 return {base:'ch3-10',title:`h = {${h.join(',')}}、x = {${x.join(',')}} の出力`,
  q:S`インパルス応答 $h[n]=\{${h.join(',')}\}$（$n=0,1,2$）のLTIシステムに入力 $x[n]=\{${x.join(',')}\}$（$n=0,1$）を加えた。z領域の掛け算で出力 $y[n]$ を求め、時間領域の畳み込み和と一致することを確かめよ。`,
  steps:[
  {why:'書き出しでz変換（n 番目の値に z^{−n} を付けて足す）。',m:S`H(z)=${ptex(h)},\qquad X(z)=${ptex(x)}`},
  {why:'畳み込み定理：時間領域の畳み込みは z領域では掛け算 Y(z) = X(z)H(z)。',m:S`Y(z)=(${ptex(x)})(${ptex(h)})`},
  {why:`X の ${x[0]} を H の全部の項に掛ける。`,m:S`${pr(x[0])}\cdot(${ptex(h)})=${ptex(r0)}`},
  {why:`X の ${x[1]===1?'':x[1]===-1?'−':x[1]}z^{−1} を H の全部の項に掛ける。z^{−1}·z^{−1} = z^{−2}、z^{−1}·z^{−2} = z^{−3} で次数が1つずつ上がる。`,m:S`${ptex([0,x[1]])}\cdot(${ptex(h)})=${ptex([0,...r1])}`},
  {why:`足して、同じべきどうしまとめる。z^{−1}：${r0[1]} + (${r1[0]}) = ${y[1]}、z^{−2}：${r0[2]} + (${r1[1]}) = ${y[2]}。`,m:S`Y(z)=${ptex(y)}`},
  {why:'係数を読むと y[n]。',m:S`y[n]=\{${y.join(',')}\}\quad(n=0,1,2,3)`},
  {why:'時間領域で確認：y[n] = Σ x[k]h[n−k]（x は k = 0, 1 だけ）。',m:S`\begin{aligned}y[0]&=x[0]h[0]=${pr(x[0])}\cdot${pr(h[0])}=${y[0]}\\y[1]&=x[0]h[1]+x[1]h[0]=${pr(x[0])}\cdot${pr(h[1])}+${pr(x[1])}\cdot${pr(h[0])}=${y[1]}\\y[2]&=x[0]h[2]+x[1]h[1]=${pr(x[0])}\cdot${pr(h[2])}+${pr(x[1])}\cdot${pr(h[1])}=${y[2]}\\y[3]&=x[1]h[2]=${pr(x[1])}\cdot${pr(h[2])}=${y[3]}\end{aligned}`},
  {t:'一致。出力の長さは 3 + 2 − 1 = 4。'}],
  final:[S`Y(z)=(${ptex(x)})(${ptex(h)})=${ptex(y)}`,S`y[n]=\{${y.join(',')}\}`],
  trap:'マイナスの値があるときの符号。1項ずつカッコを付けて掛けると安全。'}};

// 部分分数展開（例題3-11, 3-12 レポート）
G.pf=r=>{const P=[[0.2,0.8],[0.25,0.75],[0.2,0.4],[0.4,0.8],[0.5,0.75],[0.25,0.5],[0.3,0.8],[0.2,0.7]];const [p1,p2]=r.pick(P);const ring=r()<0.5;
 const [dn,dd]=toF(p2-p1);const F=fr(dd,dn),mF=fr(-dd,dn),d=fm(p2-p1);
 return {base:ring?'ch3-12':'ch3-11',title:`極 ${fm(p1)} と ${fm(p2)}、ROC ${ring?fm(p1)+' < |z| < '+fm(p2):'|z| > '+fm(p2)}`,
  q:S`$X(z)=\dfrac{z}{(z-${fm(p1)})(z-${fm(p2)})}$、ROC が $${ring?S`${fm(p1)}\lt|z|\lt${fm(p2)}`:`|z|>${fm(p2)}`}$ のとき、部分分数展開で $x[n]$ を求めよ。展開係数の求め方も示すこと。`,
  steps:[
  {why:'手順1：X(z) のままではなく X(z)/z を作る（最後に z を掛けて、変換表の z/(z − a) の形にするため）。',m:S`\frac{X(z)}{z}=\frac{1}{(z-${fm(p1)})(z-${fm(p2)})}=\frac{A_1}{z-${fm(p1)}}+\frac{A_2}{z-${fm(p2)}}`},
  {why:`A₁：両辺に (z − ${fm(p1)}) を掛けて z = ${fm(p1)} を代入。A₂ の項は (z − ${fm(p1)}) が掛かって 0 になる。`,m:S`A_1=\frac{1}{z-${fm(p2)}}\Big|_{z=${fm(p1)}}=\frac{1}{${fm(p1)}-${fm(p2)}}=\frac{1}{-${d}}=${mF}`},
  {why:`A₂：(z − ${fm(p2)}) を掛けて z = ${fm(p2)} を代入。`,m:S`A_2=\frac{1}{z-${fm(p1)}}\Big|_{z=${fm(p2)}}=\frac{1}{${fm(p2)}-${fm(p1)}}=\frac{1}{${d}}=${F}`},
  {why:`1/${d} は小数のままより分数にしておく（${d} = ${dn}/${dd} なので、逆数は ${dn===1?dd:dd+'/'+dn}）。z を掛けて X(z) に戻す。`,m:S`X(z)=${mF}\cdot\frac{z}{z-${fm(p1)}}+${F}\cdot\frac{z}{z-${fm(p2)}}`},
  ring?{why:`ROC ${fm(p1)} < |z| < ${fm(p2)} は、極 ${fm(p1)} から見ると外側 → 右側信号 aⁿu[n]。極 ${fm(p2)} から見ると内側 → 左側信号 −aⁿu[−n−1]。`,m:S`\frac{z}{z-${fm(p1)}}\to(${fm(p1)})^nu[n],\qquad\frac{z}{z-${fm(p2)}}\to-(${fm(p2)})^nu[-n-1]`}
      :{why:`ROC |z| > ${fm(p2)} は、極 ${fm(p1)} から見ても極 ${fm(p2)} から見ても外側 → 両方とも右側信号 aⁿu[n]。`,m:S`\frac{z}{z-${fm(p1)}}\to(${fm(p1)})^nu[n],\qquad\frac{z}{z-${fm(p2)}}\to(${fm(p2)})^nu[n]`},
  ring?{why:'係数を付けて足す。A₂ の項は、左側信号の「−」が掛かってマイナスになる。',m:S`x[n]=${mF}(${fm(p1)})^nu[n]-${F}(${fm(p2)})^nu[-n-1]`}
      :{why:'係数を付けて足す。共通の係数でくくる。',m:S`x[n]=${mF}(${fm(p1)})^nu[n]+${F}(${fm(p2)})^nu[n]=${F}\bigl((${fm(p2)})^n-(${fm(p1)})^n\bigr)u[n]`}],
  final:[S`A_1=\frac{1}{${fm(p1)}-${fm(p2)}}=${mF},\qquad A_2=\frac{1}{${fm(p2)}-${fm(p1)}}=${F}`,S`X(z)=${mF}\frac{z}{z-${fm(p1)}}+${F}\frac{z}{z-${fm(p2)}}`,ring?S`x[n]=${mF}(${fm(p1)})^nu[n]-${F}(${fm(p2)})^nu[-n-1]`:S`x[n]=${F}\bigl((${fm(p2)})^n-(${fm(p1)})^n\bigr)u[n]`],
  trap:ring?'ROC がドーナツ型のときは、極ごとに「ROCがその極の外側か内側か」を判定する。内側の極は左側信号 −aⁿu[−n−1]（マイナスと u[−n−1] を忘れない）。':'A₁ の分母 p₁ − p₂ は負になる。符号ミスが一番多いところ。'}};

// 4点DFT（例題11-2、資料12 p.28 の行列）
const W4V=['1','-j','-1','j'];
G.dft4=(r,opt={})=>{let x;do{x=opt.x||[0,1,2,3].map(()=>r.int(opt.sparse?0:-1,opt.sparse?2:4));if(opt.sparse){const k=r.int(1,3);x=[r.int(1,3),0,0,0];x[k]=r.int(1,3)}}while(x.every(v=>!v)&&!opt.x);
 const X=[[x[0]+x[1]+x[2]+x[3],0],[x[0]-x[2],x[3]-x[1]],[x[0]-x[1]+x[2]-x[3],0],[x[0]-x[2],x[1]-x[3]]];
 const p=v=>v<0?`(${v})`:v;
 const E=[x[0]+x[2],x[0]-x[2]],O=[x[1]+x[3],x[1]-x[3]];
 const steps=[
  {why:'N = 4 の回転因子。角度は −2π/4 = −π/2（時計回りに90°）。cos(π/2) = 0、sin(π/2) = 1。',m:S`W_4=e^{-j\frac{2\pi}{4}}=\cos\frac{\pi}{2}-j\sin\frac{\pi}{2}=-j`},
  {why:'W のべき乗を先に全部出しておく。(−j)² = j² = −1、(−j)³ = −j³ = −(−j) = j。W⁴ = 1 で1周するので、それ以上は「4で割った余り」だけ見ればいい。',m:S`W_4^0=1,\quad W_4^1=-j,\quad W_4^2=-1,\quad W_4^3=j`},
  {why:'DFTの定義 X[k] = Σ x[n]W^{kn} を行列で書く。k 行 n 列の成分が W^{kn}（例：k = 2, n = 3 → 6乗）。',m:S`\begin{bmatrix}X[0]\\X[1]\\X[2]\\X[3]\end{bmatrix}=\begin{bmatrix}W^0&W^0&W^0&W^0\\W^0&W^1&W^2&W^3\\W^0&W^2&W^4&W^6\\W^0&W^3&W^6&W^9\end{bmatrix}\begin{bmatrix}x[0]\\x[1]\\x[2]\\x[3]\end{bmatrix}`},
  {why:'指数を4で割った余りに直して（W⁴ = W⁰ = 1、W⁶ = W² = −1、W⁹ = W¹ = −j）、値を入れる。x の値も代入。',m:S`\begin{bmatrix}X[0]\\X[1]\\X[2]\\X[3]\end{bmatrix}=\begin{bmatrix}1&1&1&1\\1&-j&-1&j\\1&-1&1&-1\\1&j&-1&-j\end{bmatrix}\begin{bmatrix}${x.join('\\\\')}\end{bmatrix}`},
  {why:'1行目 × ベクトル：全部 1 を掛けて足す（＝全部の和、直流成分）。',m:S`X[0]=${p(x[0])}+${p(x[1])}+${p(x[2])}+${p(x[3])}=${cx(X[0])}`},
  {why:'2行目 × ベクトル：1, −j, −1, j を順に掛けて足す。j が付かない項（実部）と付く項（虚部）に分けて計算。',m:S`X[1]=${p(x[0])}-j\cdot${p(x[1])}-${p(x[2])}+j\cdot${p(x[3])}=(${x[0]}-${p(x[2])})+j(${x[3]}-${p(x[1])})=${cx(X[1])}`},
  {why:'3行目 × ベクトル：1, −1, 1, −1 を掛ける（符号が交互）。',m:S`X[2]=${p(x[0])}-${p(x[1])}+${p(x[2])}-${p(x[3])}=${cx(X[2])}`},
  {why:'4行目 × ベクトル：1, j, −1, −j を掛ける。',m:S`X[3]=${p(x[0])}+j\cdot${p(x[1])}-${p(x[2])}-j\cdot${p(x[3])}=(${x[0]}-${p(x[2])})+j(${x[1]}-${p(x[3])})=${cx(X[3])}`},
  {t:`チェック：x が実数なので X[3] は X[1] の共役（j の符号だけ逆）になる。${cx(X[1])} ↔ ${cx(X[3])}。`},
  {why:'【資料12 p.28 の形（FFT）でも解ける】列を入れ替えて、偶数番目 {x[0], x[2]} と奇数番目 {x[1], x[3]} に分ける。偶数側・奇数側はそれぞれ2点DFT（足して・引くだけ）。',m:S`\begin{bmatrix}1&1\\1&-1\end{bmatrix}\begin{bmatrix}${x[0]}\\${x[2]}\end{bmatrix}=\begin{bmatrix}${E[0]}\\${E[1]}\end{bmatrix},\qquad\begin{bmatrix}1&1\\1&-1\end{bmatrix}\begin{bmatrix}${x[1]}\\${x[3]}\end{bmatrix}=\begin{bmatrix}${O[0]}\\${O[1]}\end{bmatrix}`},
  {why:'奇数側には回転因子 W⁰, W¹, W², W³ = 1, −j, −1, j を掛けて足す（下半分は上半分の使い回し）。',m:S`\begin{aligned}X[0]&=${E[0]}+1\cdot${p(O[0])}=${cx(X[0])}\\X[1]&=${E[1]}+(-j)\cdot${p(O[1])}=${cx(X[1])}\\X[2]&=${E[0]}+(-1)\cdot${p(O[0])}=${cx(X[2])}\\X[3]&=${E[1]}+j\cdot${p(O[1])}=${cx(X[3])}\end{aligned}`}];
 return {base:'ch11-2',title:`x = {${x.join(', ')}} の4点DFT`,x,X,
  q:S`$x[n]=\{${x.join(',')}\}$（$n=0,1,2,3$、$N=4$）のDFT $X[k]$（$k=0,1,2,3$）を、回転因子 $W_4$ の行列を使って求めよ。`,
  steps,final:[S`W_4=e^{-j\pi/2}=-j`,S`\begin{bmatrix}X[0]\\X[1]\\X[2]\\X[3]\end{bmatrix}=\begin{bmatrix}1&1&1&1\\1&-j&-1&j\\1&-1&1&-1\\1&j&-1&-j\end{bmatrix}\begin{bmatrix}${x.join('\\\\')}\end{bmatrix}=\begin{bmatrix}${X.map(cx).join('\\\\')}\end{bmatrix}`],
  trap:'2行目と4行目の ±j の位置。2行目は 1, −j, −1, j、4行目は 1, j, −1, −j（2行目の j の符号を逆にしたもの）。'}};

// 回転因子の値（定義式とセット）
G.wval=r=>{const k=r.pick([1,2,3,5,6,7]);const C=['1',S`\frac{\sqrt2}{2}`,'0',S`-\frac{\sqrt2}{2}`,'-1',S`-\frac{\sqrt2}{2}`,'0',S`\frac{\sqrt2}{2}`];const Sn=['0',S`\frac{\sqrt2}{2}`,'1',S`\frac{\sqrt2}{2}`,'0',S`-\frac{\sqrt2}{2}`,'-1',S`-\frac{\sqrt2}{2}`];
 const V=['1',S`\frac{\sqrt2}{2}-j\frac{\sqrt2}{2}`,'-j',S`-\frac{\sqrt2}{2}-j\frac{\sqrt2}{2}`,'-1',S`-\frac{\sqrt2}{2}+j\frac{\sqrt2}{2}`,'j',S`\frac{\sqrt2}{2}+j\frac{\sqrt2}{2}`];
 const ang=[0,S`\frac{\pi}{4}`,S`\frac{\pi}{2}`,S`\frac{3\pi}{4}`,S`\pi`,S`\frac{5\pi}{4}`,S`\frac{3\pi}{2}`,S`\frac{7\pi}{4}`][k];
 return {q:S`その式を使って $W_8^{${k}}$ の値を $a+jb$ の形で求めよ。`,steps:[
  {why:`N = 8 を代入して ${k} 乗する。指数法則 (e^{A})^k = e^{kA}。`,m:S`W_8^{${k}}=\left(e^{-j\frac{2\pi}{8}}\right)^{${k}}=e^{-j\frac{2\pi\cdot${k}}{8}}=e^{-j${ang}}`},
  {why:'オイラーの公式 e^{−jθ} = cosθ − j sinθ。',m:S`=\cos${ang}-j\sin${ang}`},
  {why:`cos${k===2?'(π/2)':'('+k+'π/4)'} = ${C[k].replace(/\\frac\{\\sqrt2\}\{2\}/g,'√2/2')}、sin${k===2?'(π/2)':'('+k+'π/4)'} = ${Sn[k].replace(/\\frac\{\\sqrt2\}\{2\}/g,'√2/2')} を入れる（単位円で角度 ${k}×45°）。`,m:S`W_8^{${k}}=${V[k]}`}],
  final:[S`W_8^{${k}}=e^{-j${ang}}=\cos${ang}-j\sin${ang}=${V[k]}`]}};

// FFTの計算量（例題12-6）
G.fftcount=r=>{const m=r.pick([6,7,8,10,11]),N=2**m;const d=N*N,f=N/2*m,ratio=Math.round(d/f*10)/10;const L=v=>v.toLocaleString('en-US').replace(/,/g,'{,}');
 return {base:'ch12-6',title:`N = ${N} の計算量`,q:S`$N=${N}$ 点のDFTを直接計算した場合と、基数2のFFTで計算した場合の複素乗算回数をそれぞれ求めよ。また、FFTは何倍速いか答えよ。`,
  steps:[
  {why:'N を 2 の累乗で表す（log₂N = 「2を何回掛けたら N か」）。',m:S`N=${N}=2^{${m}}\ \Rightarrow\ \log_2N=${m}`},
  {why:'直接計算の乗算回数は N²（X[k] 1個に N 回 × k が N 通り）。',m:S`N^2=${N}^2=${L(d)}`},
  {why:'FFT の乗算回数は (N/2)log₂N（1段あたりバタフライ N/2 個 × 段数 log₂N）。',m:S`\frac{N}{2}\log_2N=\frac{${N}}{2}\times${m}=${N/2}\times${m}=${L(f)}`},
  {why:'割り算で倍率を出す。',m:S`\frac{${L(d)}}{${L(f)}}\approx${ratio}\ \text{倍}`}],
  final:[S`\text{DFT}:\ N^2=${L(d)}\ \text{回}`,S`\text{FFT}:\ \frac N2\log_2N=${N/2}\times${m}=${L(f)}\ \text{回}`,S`\text{約}\ ${ratio}\ \text{倍}`],
  trap:'FFT は N log₂N ではなく (N/2)log₂N（乗算）。加算は N log₂N なので混ざりやすい。'}};

// ビット反転（例題12-4）
G.bitrev=r=>{const pool=[1,2,3,5,6,7,9,10,11,13,14];const a=[];while(a.length<3){const v=r.pick(pool);if(!a.includes(v))a.push(v)}a.sort((p,q)=>p-q);
 const b=v=>v.toString(2).padStart(4,'0'),rv=v=>parseInt(b(v).split('').reverse().join(''),2);
 const ord=[...Array(16).keys()].map(rv);
 return {base:'ch12-4',title:'N = 16 のビット反転',q:S`$N=16$ の基数2 FFT（時間間引き）では、入力をビット反転の順に並べ替える。$x[${a[0]}],\ x[${a[1]}],\ x[${a[2]}]$ はそれぞれ何番目（0から数える）に置かれるか。`,
  steps:[
  {why:'N = 16 = 2⁴ なので、番号を 4桁の2進数で書く。',m:S`${a.map(v=>`${v}=(${b(v)})_2`).join(',\\quad ')}`},
  {why:'4桁を左右反転する（ビット反転）。',m:S`${a.map(v=>S`(${b(v)})_2\to(${b(rv(v))})_2`).join(',\\quad ')}`},
  {why:'10進数に戻す（8, 4, 2, 1 の重み）。',m:S`${a.map(v=>S`x[${v}]\to${rv(v)}\ \text{番目}`).join(',\\quad ')}`},
  {t:`参考：16点の入力順は ${ord.join(', ')}。`}],
  final:[S`${a.map(v=>S`${v}=(${b(v)})_2\to(${b(rv(v))})_2=${rv(v)}`).join(',\\ ')}`],
  trap:'N = 16 なら必ず4桁で書く（3 = 11 ではなく 0011）。桁数をそろえないと反転結果がずれる。'}};

/* ===== 模擬テストの出題プール ===== */
window.MOCK={G,RNG,W4V,cx,
 // [章, 公式名（複数可）, 問題文, 続きの計算(ジェネレータ名)]
 defs:[
  ['ch10',['フーリエ変換'],'フーリエ変換 $F(\\omega)$ の定義式を書きなさい。','ftexp'],
  ['ch10',['逆フーリエ変換'],'逆フーリエ変換の定義式を書きなさい。','invft'],
  ['ch10',['三角関数のフーリエ級数','直流成分','cos 成分','sin 成分'],'周期 $T_0$ の関数 $f(t)$ のフーリエ級数と、係数 $a_0,a_n,b_n$ の式を書きなさい。','fsq'],
  ['ch10',['複素フーリエ級数','複素フーリエ係数'],'複素フーリエ級数と、複素フーリエ係数 $F(n)$ の式を書きなさい。',null],
  ['ch1',['ラプラス変換（片側）'],'（片側）ラプラス変換の定義式を書きなさい。','lap'],
  ['ch1',['両側ラプラス変換','s の分解'],'両側ラプラス変換の定義式を書き、$s$ を実部と虚部に分けて表しなさい。',null],
  ['ch2',['両側z変換'],'z変換（両側）の定義式を書きなさい。','finite'],
  ['ch2',['片側z変換'],'片側z変換の定義式を書きなさい。','zexp'],
  ['ch3',['定義（複素積分）'],'逆z変換の定義式（複素積分の形）を書きなさい。',null],
  ['ch11',['DFT'],'$N$ 点の離散フーリエ変換（DFT）の定義式を書きなさい。','dft4s'],
  ['ch11',['逆DFT'],'逆離散フーリエ変換（IDFT）の定義式を書きなさい。',null],
  ['ch11',['回転因子'],'$N$ 点DFTの回転因子 $W_N$ の定義式を書きなさい。','wval'],
  ['ch11',['DTFT'],'離散時間フーリエ変換（DTFT）の定義式を書きなさい。',null],
  ['ch1',['伝達関数'],'伝達関数 $H(s)$ の定義式を書きなさい。',null]
 ],
 // 例題そのまま（証明・導出・レポートは除く）
 ex:{ch0:['1','2'],ch1:['1','2','5','7'],ch2:['1','2','3','4','5','6','7'],ch3:['1','2','3','4','5','6','7','13'],ch10:['1','2','5','6','7','8','11'],ch11:['1','2','3','4','5','8','9'],ch12:['3','4','5','6']},
 exGen:['ftexp','rect','fsq','lap','zexp','finite','dft4','fftcount','bitrev'],
 // レポート問題（資料10の表3.1の導出は出ないので外す）
 rep:{ch0:['3'],ch1:['3','4','6','8','9'],ch2:['8','9','10'],ch3:['8','9','10','11','12']},
 repGen:['zsum','shift','nan','conv','pf']
};
G.dft4s=r=>{const o=G.dft4(r,{sparse:true});return {q:S`その式を使って $x[n]=\{${o.x.join(',')}\}$（$N=4$）のDFTを求めよ。`,steps:o.steps.slice(0,9),final:o.final}};
})();
/* ===== 覚える変換対まとめ（#pairs） [x, X, 条件, ひとこと] ===== */
(function(){const S=String.raw;
window.PAIRS=[
 {id:'ft',name:'フーリエ変換',sub:'資料10・表3.1（結果は暗記。導出は出ない）',L:S`g(t)`,R:S`G(\omega)`,rows:window.FT31.map(r=>[r[0],r[1],r[2],r[3]]).concat([[S`\text{矩形パルス}\ (|t|\le\tfrac T2\text{ で }1)`,S`T\,\mathrm{sinc}\dfrac{\omega T}{2}=\dfrac{2\sin(\omega T/2)}{\omega}`,'','例題10-8。ω = 0 で T（＝面積）、最初の0は ω = 2π/T。']])},
 {id:'lap',name:'ラプラス変換',sub:'資料01（後期）',L:S`f(t)`,R:S`F(s)`,rows:[
  [S`\delta(t)`,S`1`,'すべての s','フーリエと同じく 1。'],
  [S`u(t)`,S`\dfrac{1}{s}`,'σ > 0','フーリエ変換は存在しないけど、ラプラスなら出せる。'],
  [S`t\,u(t)`,S`\dfrac{1}{s^2}`,'σ > 0','t を掛けると分母の s が1乗ふえる。'],
  [S`e^{-at}u(t)`,S`\dfrac{1}{s+a}`,'σ > −a','s → jω にするとフーリエの 1/(a+jω)。'],
  [S`\cos(\omega_0t)u(t)`,S`\dfrac{s}{s^2+\omega_0^2}`,'σ > 0','cos は分子が s。'],
  [S`\sin(\omega_0t)u(t)`,S`\dfrac{\omega_0}{s^2+\omega_0^2}`,'σ > 0','sin は分子が ω₀。'],
  [S`e^{-at}\cos(\omega_0t)u(t)`,S`\dfrac{s+a}{(s+a)^2+\omega_0^2}`,'σ > −a','cos の式の s を全部 s + a にずらしたもの（s推移）。']]},
 {id:'z',name:'z変換',sub:'資料02 p.39「代表的なz変換対」（逆z変換で何回も使う）',L:S`x[n]`,R:S`X(z)`,rows:[
  [S`\delta[n]`,S`1`,'すべての z','n = 0 の1項だけ。'],
  [S`\delta[n-k]`,S`z^{-k}`,'|z| > 0（k > 0）','k だけ遅れると z^{−k}。'],
  [S`u[n]`,S`\dfrac{z}{z-1}`,'|z| > 1','下の aⁿu[n] で a = 1 にしたもの。'],
  [S`a^nu[n]`,S`\dfrac{z}{z-a}=\dfrac{1}{1-az^{-1}}`,'|z| > |a|','右側信号 → ROC は円の外側。一番使う。'],
  [S`-a^nu[-n-1]`,S`\dfrac{z}{z-a}`,'|z| < |a|','式は右側と同じ！ ROC（円の内側）とマイナスと u[−n−1] で区別する。'],
  [S`na^nu[n]`,S`\dfrac{az}{(z-a)^2}`,'|z| > |a|','n を掛けると −z d/dz。重解の逆z変換で使う。']]},
 {id:'dft',name:'DFT',sub:'資料11の例題で出た結果',L:S`x[n]`,R:S`X[k]`,rows:[
  [S`\delta[n]`,S`1`,'すべての k','全部の周波数に同じ強さ。'],
  [S`\delta[n-n_0]`,S`W^{kn_0}=e^{-j\frac{2\pi}{N}kn_0}`,'','ずらすと回転因子が掛かる（大きさは1のまま）。'],
  [S`\cos\dfrac{2\pi mn}{N}`,S`X[m]=X[N-m]=\dfrac N2,\ \text{他は }0`,'','2本だけ立つ。高さは N/2。']]}
];
window.PAIR3=[ // 3つの変換を横に並べる
 [S`\text{インパルス}`,S`1`,S`1`,S`1`],
 [S`\text{ステップ}`,S`\pi\delta(\omega)+\frac{1}{j\omega}`,S`\frac1s`,S`\frac{z}{z-1}`],
 [S`\text{指数}`,S`\frac{1}{a+j\omega}`,S`\frac{1}{s+a}`,S`\frac{z}{z-a}`]];
})();
