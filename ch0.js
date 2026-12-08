/* STAGE 0: フーリエ変換の復習（前期の範囲を、ラプラス変換に必要な分だけ） */
(function(){const S=String.raw;
window.CH.push({id:'ch0',no:0,title:'フーリエ変換の復習',
sub:'前期の内容を忘れててもOK。「信号を周波数に分ける」ってどういうこと？から始めて、ラプラス変換に入る準備をするステージ。',
story:[
{h:'そもそも「信号」ってなに？',body:S`<p>信号は「時間とともに変わる量」のこと。マイクが拾った音の電圧、回路の電流、気温の変化…ぜんぶ信号。</p><p>数式では、時刻 $t$ を入れると値が出てくる関数 $f(t)$ として書く。</p>`,
yougo:[['連続時間信号','時刻 t がとぎれなく続く信号。f(t) と書く'],['離散時間信号','一定間隔ごとにしか値がない信号。x[n] と書く（n は 0,1,2,… の番号）']]},
{h:'どんな信号も「いろんな速さの波」の足し合わせ',body:S`<p>ベースで低いE弦を弾くと「ブーン」と1つの音に聞こえるけど、実は 41Hz の波に加えて 82Hz、123Hz… の波（倍音）が重なってできてる。</p><p>フーリエの考え方は<b>「どんな信号も、いろんな周波数の波を、いろんな強さで足し合わせたもの」</b>ということ。だから「どの周波数の波がどれくらい入ってるか」の一覧表を作れば、信号の中身が分かる。その一覧表を作る道具がフーリエ変換。</p>`,
yougo:[['周波数','1秒間に何回振動するか（単位Hz）'],['角周波数 ω','1秒間に何ラジアン回るか。ω = 2π × 周波数。この授業ではほぼ ω を使う']]},
{h:'波を表す道具：e^{jωt}（くるくる回る矢印）',body:S`<p>信号処理では波を $\cos$ や $\sin$ じゃなくて $e^{j\omega t}$ で書く。オイラーの公式</p>$$e^{j\theta}=\cos\theta+j\sin\theta$$<p>を使うと、$e^{j\omega t}=\cos\omega t+j\sin\omega t$ 。これは複素平面の上で、長さ1の矢印が1秒に $\omega$ ラジアンの速さでくるくる回ってる様子を表してる。</p><p>なんでわざわざこれを使うかというと、<b>指数関数は掛け算・微分・積分がめちゃくちゃ楽</b>だから。例えば $e^{a}\cdot e^{b}=e^{a+b}$ で、微分しても形が変わらない。</p>`,
yougo:[['j','虚数単位。数学では i だけど電気では電流 i とかぶるので j と書く。j² = −1'],['複素平面','横軸が実部、縦軸が虚部の平面。複素数を点として描ける']]},
{h:'フーリエ変換＝「その周波数がどれだけ入ってるか」を測る',body:S`<p>フーリエ変換の式はこれ。</p>$$F(\omega)=\int_{-\infty}^{\infty}f(t)\,e^{-j\omega t}\,dt$$<p>やってることは「信号 $f(t)$ に、逆回りの矢印 $e^{-j\omega t}$ を掛けて、全時間で足し合わせる」。もし $f(t)$ の中に周波数 $\omega$ の成分が入っていたら、回転が打ち消し合って止まった成分が残り、積分が大きな値になる。入っていなければ、くるくる回ったまま足し合わさって 0 に近づく。</p><p>こうして周波数 $\omega$ ごとに「どれくらい入ってるか」を計算した結果が $F(\omega)$ 。これを<b>スペクトル</b>と呼ぶ。</p>`,
yougo:[['スペクトル','周波数ごとの成分の大きさの一覧。グラフにすると横軸が ω'],['∫（積分）','ここでは「全時間ぶん足し合わせる」と読めばOK']]},
{h:'逆フーリエ変換で元に戻せる',body:S`<p>一覧表 $F(\omega)$ から元の信号に戻す式もある。</p>$$f(t)=\frac{1}{2\pi}\int_{-\infty}^{\infty}F(\omega)\,e^{j\omega t}\,d\omega$$<p>「周波数 $\omega$ の波 $e^{j\omega t}$ を、強さ $F(\omega)$ で全部足し合わせると元の信号になる」という意味。前の場面の「信号＝波の足し合わせ」をそのまま式にしたもの。$\frac{1}{2\pi}$ は約束ごとの係数だと思っておけばOK。</p>`},
{h:'うれしい性質：畳み込みが掛け算になる',body:S`<p>システム（回路やフィルタ）の出力は、入力 $x(t)$ とインパルス応答 $h(t)$ の<b>畳み込み</b> $y(t)=x(t)*h(t)$ で計算する。これは積分を含む面倒な計算。</p><p>ところがフーリエ変換すると</p>$$Y(\omega)=X(\omega)\,H(\omega)$$<p>と、<b>ただの掛け算</b>になる。これがフーリエ変換が便利な最大の理由で、ラプラス変換・z変換にもそのまま受け継がれる。</p>`,
yougo:[['インパルス応答 h(t)','一瞬だけの入力（インパルス δ(t)）を入れたときの出力。システムの「性格」を全部持ってる'],['畳み込み','入力と h を、ずらしながら掛けて足す計算。記号は *']]},
{h:'でも弱点がある：積分が無限大になる信号はダメ',body:S`<p>フーリエ変換は積分なので、積分が収束しない（無限大になる）と計算できない。確実に計算できる条件（十分条件）は</p>$$\int_{-\infty}^{\infty}|f(t)|\,dt<\infty$$<p>これを<b>絶対可積分</b>という。「グラフの面積（の絶対値）が有限」という意味。</p><p>ところが、スイッチを入れた瞬間を表す<b>単位ステップ</b> $u(t)$ は、$t\ge0$ でずっと1なので面積が無限大。どんどん大きくなる $e^{2t}u(t)$ はもっとダメ。工学で一番使いたい信号が扱えない…。</p><p>この弱点を「減衰する重み」を掛けて解決したのが、次のステージの<b>ラプラス変換</b>。</p>`,
yougo:[['単位ステップ u(t)','t < 0 で 0、t ≥ 0 で 1 になる関数。スイッチ ON を表す'],['収束','計算結果がある有限の値に落ち着くこと。その反対が発散（無限大になる）']]}
],
formulas:[
{group:'道具',items:[
{name:'オイラーの公式',tex:S`e^{j\theta}=\cos\theta+j\sin\theta`,mean:'回る矢印を cos と sin に分解する式。符号を変えると e^{-jθ} = cosθ − j sinθ'},
{name:'cos と sin を指数で書く',tex:S`\cos\theta=\frac{e^{j\theta}+e^{-j\theta}}{2},\quad \sin\theta=\frac{e^{j\theta}-e^{-j\theta}}{2j}`,mean:'オイラーの公式2本を足したり引いたりして作る。ラプラス変換で cos, sin を計算するときに必須'},
{name:'指数関数の積分',tex:S`\int e^{ct}\,dt=\frac{1}{c}e^{ct}`,mean:'c が複素数でも成り立つ。変換の計算はほぼこれ1本'}]},
{group:'フーリエ変換',items:[
{name:'フーリエ変換',tex:S`F(\omega)=\int_{-\infty}^{\infty}f(t)e^{-j\omega t}\,dt`,mean:'信号 → 周波数ごとの成分表（スペクトル）'},
{name:'逆フーリエ変換',tex:S`f(t)=\frac{1}{2\pi}\int_{-\infty}^{\infty}F(\omega)e^{j\omega t}\,d\omega`,mean:'成分表 → 元の信号'},
{name:'存在の十分条件（絶対可積分）',tex:S`\int_{-\infty}^{\infty}|f(t)|\,dt<\infty`,mean:'これを満たせばフーリエ変換は必ず存在する。u(t) や e^{2t}u(t) は満たさない'},
{name:'畳み込み定理',tex:S`x(t)*h(t)\ \longleftrightarrow\ X(\omega)H(\omega)`,mean:'時間の世界の畳み込みは、周波数の世界では掛け算'},
{name:'よく出る変換対',tex:S`e^{-at}u(t)\ \longleftrightarrow\ \frac{1}{a+j\omega}\quad(a>0)`,mean:'a > 0（減衰する）ときだけ成り立つ。ラプラス変換版は 1/(s+a)'}]}
],
examples:[
{id:'1',title:'例題0-1：減衰する指数関数のフーリエ変換',src:'前期の基本例題（ラプラス変換の例題3の土台）',
q:S`$f(t)=e^{-at}u(t)\ (a>0)$ のフーリエ変換 $F(\omega)$ を求めよ。`,
yougo:[['e^{-at}u(t)','t ≥ 0 で e^{-at}（だんだん0に近づく）、t < 0 で 0 の信号']],
steps:[
{why:'まず使う公式を書く。フーリエ変換の定義そのまま。',m:S`F(\omega)=\int_{-\infty}^{\infty}f(t)\,e^{-j\omega t}\,dt`},
{why:'f(t) を代入する。u(t) は t < 0 で 0 なので、t < 0 の部分は「0 × 何か = 0」で消える。だから積分の下限が −∞ から 0 に変わる。t ≥ 0 では u(t) = 1 なので u(t) は書かなくてよくなる。',m:S`F(\omega)=\int_{0}^{\infty}e^{-at}\,e^{-j\omega t}\,dt`},
{why:'指数法則 e^{A}·e^{B} = e^{A+B} で1つにまとめる。肩は −at − jωt = −(a + jω)t。',m:S`F(\omega)=\int_{0}^{\infty}e^{-(a+j\omega)t}\,dt`},
{why:'指数関数の積分公式 ∫e^{ct}dt = (1/c)e^{ct} を使う。今は c = −(a+jω) なので 1/c = −1/(a+jω)。',m:S`F(\omega)=\left[-\frac{1}{a+j\omega}\,e^{-(a+j\omega)t}\right]_{0}^{\infty}`},
{why:'上限 t → ∞ を代入する。e^{-(a+jω)t} = e^{-at}·e^{-jωt} と分けると、e^{-jωt} は大きさがいつも1（回るだけ）で、e^{-at} は a > 0 なので 0 に近づく。だから全体も 0。',m:S`\lim_{t\to\infty}e^{-(a+j\omega)t}=\lim_{t\to\infty}e^{-at}\cdot e^{-j\omega t}=0`},
{why:'下限 t = 0 を代入する。e^{0} = 1。',m:S`e^{-(a+j\omega)\cdot 0}=e^{0}=1`},
{why:'[ ]の計算は「上限の値 − 下限の値」。上限は 0、下限は −1/(a+jω)×1。',m:S`F(\omega)=\left(-\frac{1}{a+j\omega}\cdot 0\right)-\left(-\frac{1}{a+j\omega}\cdot 1\right)=0+\frac{1}{a+j\omega}`},
{why:'まとめる。',m:S`F(\omega)=\frac{1}{a+j\omega}`}],
final:[S`F(\omega)=\int_0^\infty e^{-at}e^{-j\omega t}dt=\int_0^\infty e^{-(a+j\omega)t}dt`,S`=\left[-\frac{1}{a+j\omega}e^{-(a+j\omega)t}\right]_0^\infty=0-\left(-\frac{1}{a+j\omega}\right)=\frac{1}{a+j\omega}`],
trap:'上限 t → ∞ で 0 になる理由。a > 0 だから e^{-at} → 0 になる。a ≤ 0 だと 0 にならず、フーリエ変換は存在しない。ここがラプラス変換につながる大事なポイント。'},
{id:'2',title:'例題0-2：矩形パルスのフーリエ変換',src:'前期の基本例題（オイラーの公式の練習）',
q:S`$|t|\le\tau$ で $f(t)=1$、それ以外で $f(t)=0$ の矩形パルスのフーリエ変換を求めよ。`,
yougo:[['矩形パルス','ある区間だけ1で、あとは0の「箱」の形の信号'],['|t| ≤ τ','−τ ≤ t ≤ τ のこと']],
steps:[
{why:'定義の式を書く。',m:S`F(\omega)=\int_{-\infty}^{\infty}f(t)e^{-j\omega t}dt`},
{why:'f(t) = 0 の区間は積分しても 0 なので、f(t) = 1 の区間 −τ〜τ だけ残る。',m:S`F(\omega)=\int_{-\tau}^{\tau}1\cdot e^{-j\omega t}dt`},
{why:'∫e^{ct}dt = (1/c)e^{ct} で c = −jω。1/c = 1/(−jω) = −1/(jω)。',m:S`F(\omega)=\left[-\frac{1}{j\omega}e^{-j\omega t}\right]_{-\tau}^{\tau}`},
{why:'上限 t = τ を代入すると −(1/jω)e^{-jωτ}。下限 t = −τ を代入すると −(1/jω)e^{jωτ}（マイナス×マイナスで肩がプラスになる）。',m:S`F(\omega)=-\frac{1}{j\omega}e^{-j\omega\tau}-\left(-\frac{1}{j\omega}e^{j\omega\tau}\right)`},
{why:'−(−…) を + にして、1/(jω) でくくる。',m:S`F(\omega)=\frac{1}{j\omega}\left(e^{j\omega\tau}-e^{-j\omega\tau}\right)`},
{why:'オイラーの公式を2本書いて引き算する。e^{jθ} = cosθ + j sinθ、e^{-jθ} = cosθ − j sinθ。引くと cos が消えて 2j sinθ が残る。',m:S`e^{j\omega\tau}-e^{-j\omega\tau}=(\cos\omega\tau+j\sin\omega\tau)-(\cos\omega\tau-j\sin\omega\tau)=2j\sin\omega\tau`},
{why:'代入すると、分子の j と分母の j が約分できる。',m:S`F(\omega)=\frac{1}{j\omega}\cdot 2j\sin\omega\tau=\frac{2\sin\omega\tau}{\omega}`}],
final:[S`F(\omega)=\int_{-\tau}^{\tau}e^{-j\omega t}dt=\left[-\frac{1}{j\omega}e^{-j\omega t}\right]_{-\tau}^{\tau}=\frac{e^{j\omega\tau}-e^{-j\omega\tau}}{j\omega}`,S`=\frac{2j\sin\omega\tau}{j\omega}=\frac{2\sin\omega\tau}{\omega}`],
trap:'下限 t = −τ を代入したときの符号。e^{-jω(−τ)} = e^{+jωτ} になる。そのあと「上限 − 下限」でもう1回マイナスが付くので、符号ミスが一番多いところ。'},
{id:'3',title:'例題0-3：単位ステップのフーリエ変換が存在しない理由',src:'資料01 p.7〜8 ／ レポート01 問題1の前半',
q:S`単位ステップ $u(t)$ のフーリエ変換が通常の意味で存在しない理由を、収束条件を示して説明せよ。`,
steps:[
{why:'フーリエ変換が存在する（十分）条件をまず書く。「絶対可積分」。',m:S`\int_{-\infty}^{\infty}|f(t)|\,dt<\infty`},
{why:'f(t) = u(t) を入れる。t < 0 では u(t) = 0 なので積分は 0 から。t ≥ 0 では |u(t)| = 1。',m:S`\int_{-\infty}^{\infty}|u(t)|\,dt=\int_{0}^{\infty}1\,dt`},
{why:'1 を 0 から R まで積分すると R。R → ∞ にすると無限大。',m:S`\int_{0}^{\infty}1\,dt=\lim_{R\to\infty}\left[t\right]_0^R=\lim_{R\to\infty}R=\infty`},
{t:'面積が無限大なので絶対可積分の条件を満たさない。さらにフーリエ変換の積分 ∫₀^∞ e^{-jωt}dt を計算しようとしても、t → ∞ で e^{-jωt} は大きさ1のまま回り続けて、ある値に落ち着かない（収束しない）。だから通常の意味ではフーリエ変換は存在しない。'}],
final:[S`<p>フーリエ変換が存在する十分条件は $\int_{-\infty}^{\infty}|f(t)|dt<\infty$ （絶対可積分）である。$u(t)$ は $t\ge0$ で常に 1 なので $\int_{-\infty}^{\infty}|u(t)|dt=\int_0^\infty 1\,dt=\infty$ となり、条件を満たさない。また $\int_0^\infty e^{-j\omega t}dt$ は $t\to\infty$ で振動し続けて収束しないため、通常の意味でのフーリエ変換は存在しない。</p>`],
trap:'「十分条件」と「積分が収束しない」の2つをセットで書けると記述問題で満点を取りやすい。後半（ラプラス変換なら扱える理由）はステージ1で出てくる。'}
],
practice:[
{q:S`$f(t)=e^{-3t}u(t)$ のフーリエ変換は？`,choices:[S`\frac{1}{3+j\omega}`,S`\frac{1}{3-j\omega}`,S`\frac{3}{3+j\omega}`,S`\frac{1}{j\omega-3}`],ans:0,hint:'例題0-1で a = 3 にするだけ',
steps:[{why:'例題0-1の結果 e^{-at}u(t) ↔ 1/(a+jω) に a = 3 を代入する。a = 3 > 0 なので減衰して、ちゃんと存在する。',m:S`F(\omega)=\frac{1}{3+j\omega}`}]},
{q:S`$|t|\le 2$ で 1、それ以外で 0 の矩形パルスのフーリエ変換は？`,choices:[S`\frac{2\sin 2\omega}{\omega}`,S`\frac{\sin 2\omega}{\omega}`,S`\frac{2\cos 2\omega}{\omega}`,S`\frac{2\sin\omega}{2\omega}`],ans:0,hint:'例題0-2で τ = 2',
steps:[{why:'例題0-2の結果 2 sin(ωτ)/ω に τ = 2 を入れる。',m:S`F(\omega)=\frac{2\sin 2\omega}{\omega}`}]},
{q:'次のうち、フーリエ変換が（通常の意味で）存在しない信号はどれ？',choices:['$e^{-2t}u(t)$','$e^{2t}u(t)$','矩形パルス','$e^{-t}u(t)$'],ans:1,hint:'t → ∞ でどうなる？',
steps:[{why:'e^{2t}u(t) は t が大きくなるほど増えていく（発散する）。面積は当然無限大で、絶対可積分じゃない。',m:S`\int_0^\infty e^{2t}dt=\left[\tfrac12 e^{2t}\right]_0^\infty=\infty`},{t:'ほかの3つは減衰するか有限の長さなので、面積は有限。'}]},
{q:S`オイラーの公式から $e^{j\theta}+e^{-j\theta}$ を計算すると？`,choices:[S`2\cos\theta`,S`2j\sin\theta`,S`2\sin\theta`,S`0`],ans:0,
steps:[{why:'2本並べて足す。j sinθ どうしが打ち消し合う。',m:S`(\cos\theta+j\sin\theta)+(\cos\theta-j\sin\theta)=2\cos\theta`}],trap:'引き算だと 2j sinθ。足し算と引き算どっちで何が残るか、毎回書いて確かめるのが確実。'}
]});
})();
