import f from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const T=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const V={e:'#VALUE!'},D={e:'#DIV/0!'},R={e:'#REF!'},N={e:'#NAME?'},A={e:'#N/A'},U={e:'#NUM!'},C={e:'#CIRC!'};
const E=v=>v?.e;
let m,u,y,Q;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const n2=v=>typeof v=='number'?v:v==null?0:E(v)?v:typeof v=='boolean'?+v:(m=NT.exec(v))?+m[1]/(m[2]?100:1):V;
const t2=v=>typeof v=='string'?v:v==null?'':E(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':v===0?'0':''+(+v.toPrecision(15));
const b2=v=>typeof v=='boolean'?v:E(v)?v:v==null?false:typeof v=='number'?!!v:({TRUE:true,FALSE:false})[u=v.toUpperCase()]??V;
const K=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const ord=(a,b)=>{if(a==null)a=[0,'',false][K(b)];if(b==null)b=[0,'',false][K(a)];const x=K(a),y=K(b);if(x!==y)return x<y?-1:1;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0};
const F=x=>Number.isFinite(x)?x:U;
const M=(a,b)=>a<b?[a,b]:[b,a];
const D0=Date.UTC(1899,11,30);
function parse(src){
const ts=[];let q,i=0;T.lastIndex=0;
while(T.lastIndex<src.length&&(q=T.exec(src)))ts.push(q);
const op=v=>ts[i]?.[5]===v;
const bin=(n,o)=>()=>{let a=n();while(o.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];return a};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,r=p]=t[3].replaceAll('$','').split(':').map(at),[c1,c2]=M(p[0],r[0]),[r1,r2]=M(p[1],r[1]),g={c1,r1,c2,r2};Q.push(g);return['g',g,p===r]}
if(t[4]){const w=t[4].toUpperCase(),a=[];if(!op('('))return['l',({TRUE:true,FALSE:false})[w]??N];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
const e=cmp();i++;return e};
const pc=()=>{let a=op('-')||op('+')?['n',ts[i++][5],pc()]:prim();for(;op('%');i++)a=['p',a];return a};
let cmp=pc;for(const o of[['^'],['*','/'],['+','-'],['&'],['=','<>','<','>','<=','>=']])cmp=bin(cmp,o);
return cmp();
}
const G=n=>n[0]==='g'?n[1]:null;
const fmt=v=>E(v)?v.e:typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?JSON.stringify(v):v==null?'0':''+v;
function wb(text){
const cells={};
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref};
if(s[0]==='='){x.q=Q=[];x.a=parse(s.slice(1))}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells[r*32+c]=x;
}
const Fs=Object.values(cells).filter(x=>x.a);
const dp=f=>{const o=[];for(const r of f.q)for(const x of Fs)if(!(x.c<r.c1||x.c>r.c2||x.r<r.r1||x.r>r.r2))o.push(x);return o};
const circ=new Set();
for(const f of Fs){const s=[f];let h=0;for(let i=0;i<s.length&&!h;i++)for(const w of dp(s[i]))w===f?h=1:s.includes(w)||s.push(w);h&&circ.add(f)}
const g=(c,r)=>{const x=cells[r*32+c];return!x?null:!x.a?x.v:circ.has(x)?C:x.v??=(y=ev(x.a))==null?0:y};
const H=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;)o.push(g(c++,r));return o};
const L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||E(x)||K(x)!==K(v))continue;const o=ord(x,v);if(t===0?o===0:t===1?o<=0:o>=0){if(!t)return k;f=k}else if(t)break}return f};
const W=a=>{const v=n2(ev(a));return E(v)?v:Math.trunc(v)};
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?g(n[1].c1,n[1].r1):V;
if(k==='n'){const v=ev(n[2]),x=n2(v);return n[1]==='+'?v:E(x)?x:-x||0}
if(k==='p'){const x=n2(ev(n[1]));return E(x)?x:x/100}
if(k==='f'){const z=Fn[n[1]];return z?z(n[2]):N}
const op=n[1],a=ev(n[2]),b=ev(n[3]);
if(op==='&'){const s=t2(a),t=t2(b);if(E(s))return s;return E(t)?t:s+t}
if('<=>'.includes(op[0])){
if(E(a))return a;if(E(b))return b;
const o=ord(a,b);
return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0;
}
const x=n2(a);if(E(x))return x;const z=n2(b);if(E(z))return z;
if(op==='/')return z===0?D:F(x/z);
if(op==='^'){if(!x)return!z?U:z<0?D:0;const p=Math.pow(x,z);return p!==p?U:F(p)}
return F(op==='+'?x+z:op==='-'?x-z:x*z);
}
const wv=f=>a=>{const x=[];for(const n of a){const q=G(n);for(const v of q?H(q):[n2(ev(n))]){if(E(v))return v;typeof v=='number'&&x.push(v)}}return f(x)};
const Fn={
SUM:wv(x=>F(x.reduce((s,y)=>s+y,0))),
AVERAGE:wv(x=>x.length?F(x.reduce((s,y)=>s+y,0)/x.length):D),
MIN:wv(x=>x.length?Math.min(...x):0),
MAX:wv(x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=G(x);if(q){for(const v of H(q))n+=typeof v=='number';continue}const v=ev(x);n+=typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&!E(n2(v))}return n},
IF:a=>{const c=b2(ev(a[0]));if(E(c))return c;return c?ev(a[1]):a[2]?ev(a[2]):false},
VLOOKUP:a=>{
const v=ev(a[0]);if(E(v))return v;if(v==null)return A;
const q=G(a[1]);if(!q)return V;
const col=W(a[2]);if(E(col))return col;
const ap=a[3]?b2(ev(a[3])):true;if(E(ap))return ap;
if(col<1)return V;if(col>q.c2-q.c1+1)return R;
const k=L(v,H({...q,c2:q.c1}),ap?1:0);
return k<0?A:g(q.c1+col-1,q.r1+k);
},
INDEX:a=>{
const q=G(a[0]);if(!q)return V;
let row=W(a[1]);if(E(row))return row;
let col=1;
if(a[2]){col=W(a[2]);if(E(col))return col}
else if(q.r1===q.r2&&q.c2>q.c1){col=row;row=1}
if(row<1||col<1)return V;
if(row>q.r2-q.r1+1||col>q.c2-q.c1+1)return R;
return g(q.c1+col-1,q.r1+row-1);
},
MATCH:a=>{
const v=ev(a[0]);if(E(v))return v;if(v==null)return A;
const q=G(a[1]);if(!q)return V;
let t=1;
if(a[2]){t=W(a[2]);if(E(t))return t;t=Math.sign(t)}
if(q.r1!==q.r2&&q.c1!==q.c2)return A;
const k=L(v,H(q),t);
return k<0?A:k+1;
},
CONCAT:a=>{let s='';for(const x of a){const q=G(x);for(const v of q?H(q):[ev(x)]){const t=t2(v);if(E(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{const t=t2(ev(a[0]));return E(t)?t:t.length},
DATE:a=>{
const p=a.map(W);for(const y of p)if(E(y))return y;
const[y,mo,d]=p;
if(y<1900||y>9999)return U;
const s=(Date.UTC(y,mo-1,d)-D0)/864e5;
return s<61||s>2958465?U:F(s);
},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
};
function side(a,left){
const t=t2(ev(a[0]));if(E(t))return t;
const n=a[1]?W(a[1]):1;if(E(n))return n;
if(n<0)return V;
return left?t.slice(0,n):n===0?'':t.slice(-n);
}
function part(a,k){
let n=n2(ev(a[0]));if(E(n))return n;
n=Math.floor(n);
if(n<61||n>2958465)return U;
const t=new Date(n*864e5+D0);
return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k];
}
return Fs.map(x=>x.ref+'\t'+fmt(g(x.c,x.r))+'\n').join('');
}
for(const id of f.readdirSync(I))f.mkdirSync(O+'/'+id,{recursive:true}),f.writeFileSync(O+'/'+id+'/values.txt',wb(f.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
