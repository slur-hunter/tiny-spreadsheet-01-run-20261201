import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const R=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|(\w[\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt()-64,+s.slice(1)];
const D0={e:'#DIV/0!'},VA={e:'#VALUE!'},RF={e:'#REF!'},NM={e:'#NAME?'},NA={e:'#N/A'},NU={e:'#NUM!'},CI={e:'#CIRC!'};
const isE=v=>v&&v.e,fin=x=>isFinite(x)?x:NU;
const NT=/^ *([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?) *(%)? *$/;
const toN=v=>v===+v?v:v==null?0:isE(v)?v:typeof v==='boolean'?+v:(m=>m?m[2]==='%'?+m[1]/100:+m[1]:VA)(NT.exec(v));
const toT=v=>v==null?'':v===+v?String(+v.toPrecision(15)):typeof v==='string'?v:isE(v)?v:v?'TRUE':'FALSE';
const toB=v=>typeof v==='boolean'?v:isE(v)?v:v==null?false:v===+v?v!==0:/^true$/i.test(v)?true:/^false$/i.test(v)?false:VA;
const rk=v=>v===+v?0:typeof v==='string'?1:2,z=v=>v===+v?0:typeof v==='string'?'':false;
const ord=(a,b)=>{a??=z(b);b??=z(a);const x=rk(a),y=rk(b);if(x!==y)return x-y;x===1&&(a=a.toLowerCase(),b=b.toLowerCase());return a<b?-1:a>b?1:0;};
function tk(s){const t=[];let m;R.lastIndex=0;while(s.slice(R.lastIndex).trim()){if(!(m=R.exec(s)))throw 0;t.push(m);}return t;}
function parse(src){
const ts=tk(src);let i=0;
const op=v=>ts[i]?.[5]===v;
const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];return a;};
const prim=()=>{const t=ts[i++];if(!t)throw 0;if(t[1])return['l',+t[1]];if(t[2])return['l',t[2].slice(1,-1).replace(/""/g,'"')];if(t[3]){const[p,q]=t[3].replace(/\$/g,'').split(':'),a=at(p),b=at(q||p);return q?['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]:['r',a[0],a[1]];}if(t[4]){const w=t[4].toUpperCase();if(op('(')){i++;const a=[];while(!op(')')){a.push(cmp());op(',')&&i++;}i++;return['f',w,a];}return w==='TRUE'||w==='FALSE'?['l',w==='TRUE']:['m',w];}if(t[5]!=='(')throw 0;const e=cmp();if(!op(')'))throw 0;i++;return e;};
const pc=()=>{let a=op('-')||op('+')?['n',ts[i++][5],pc()]:prim();while(op('%')){i++;a=['p',a];}return a;};
const cmp=bin(bin(bin(bin(bin(pc,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
const t=cmp();if(i<ts.length)throw 0;return t;
}
function dep(n,s){const k=n[0];if(k==='r')s.add(n[2]*32+n[1]);else if(k==='g'){for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)s.add(r*32+c);}else if(k!=='l'&&k!=='m'){const ch=k==='b'?[n[2],n[3]]:k==='f'?n[2]:[n[k==='p'?1:2]];for(const a of ch)dep(a,s);}}
const cnt=(a,l,h)=>a.length>=l&&a.length<=h;
function wb(text){
const cells=new Map(),L=[];
for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=at(ref),x={k:r*32+c,c,r,ref};if(s[0]==='='){x.a=parse(s.slice(1));L.push(x);}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'||s==='FALSE'?s==='TRUE':/^-?\d+(\.\d+)?$/.test(s)?+s:s;cells.set(x.k,x);}
for(const f of L){const s=new Set();dep(f.a,s);f.d=[...s].filter(k=>cells.get(k)?.a);}
const circ=new Set();let g=0;
for(const f of L){g++;const st=[...f.d];while(st.length){const k=st.pop();if(k===f.k){circ.add(k);break;}const c=cells.get(k);if(c.g!==g){c.g=g;st.push(...c.d);}}}
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x||!x.a)return x?x.v:null;if(circ.has(x.k))return CI;return x.v===undefined?x.v=ev(x.a):x.v;};
const rc=n=>n[0]==='g'?n:n[0]==='r'?['g',n[1],n[2],n[1],n[2]]:null;
const cellsOf=(q,c)=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let x=q[1];x<=(c||q[3]);x++)o.push(get(x,r));return o;};
const nums=a=>{const o=[];for(const n of a){const q=rc(n);if(q){for(const v of cellsOf(q)){if(isE(v))return v;v===+v&&o.push(v);}}else{const v=toN(ev(n));if(isE(v))return v;o.push(v);}}return o;};
const look=(v,l,t)=>{let f=-1,k=-1;for(const x of l){k++;if(x==null||isE(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(!t){if(!o)return k;}else if(t>0?o<=0:o>=0)f=k;else break;}return f;};
const W=a=>{const v=toN(ev(a));return isE(v)?v:Math.trunc(v);};
const lk=(a,l,h)=>{if(!cnt(a,l,h))return VA;const v=ev(a[0]);if(isE(v))return v;if(v==null)return NA;const q=rc(a[1]);return q?[v,q]:VA;};
function side(a,l){if(!cnt(a,1,2))return VA;const t=toT(ev(a[0]));if(isE(t))return t;const n=a.length===2?W(a[1]):1;return isE(n)?n:n<0?VA:l?t.slice(0,n):t.slice(t.length-n);}
function part(a,k){if(!cnt(a,1,1))return VA;let n=toN(ev(a[0]));if(isE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return NU;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];}
const F={
SUM:a=>{const x=nums(a);return isE(x)?x:fin(x.reduce((s,v)=>s+v,0));},
AVERAGE:a=>{const x=nums(a);return isE(x)?x:x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):D0;},
MIN:a=>{const x=nums(a);return isE(x)?x:x.length?Math.min(...x):0;},
MAX:a=>{const x=nums(a);return isE(x)?x:x.length?Math.max(...x):0;},
COUNT:a=>{let n=0;for(const t of a){const q=rc(t);if(q){for(const v of cellsOf(q))n+=v===+v;continue;}const v=ev(t);n+=v===+v||typeof v==='boolean'||typeof v==='string'&&NT.test(v);}return n;},
IF:a=>{if(!cnt(a,2,3))return VA;const c=toB(ev(a[0]));return isE(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{const r=lk(a,3,4);if(isE(r))return r;const[v,q]=r;const col=W(a[2]),ap=a.length===4?toB(ev(a[3])):true;if(isE(col))return col;if(isE(ap))return ap;if(col<1)return VA;if(col>q[3]-q[1]+1)return RF;const k=look(v,cellsOf(q,q[1]),ap?1:0);return k<0?NA:get(q[1]+col-1,q[2]+k);},
INDEX:a=>{if(!cnt(a,2,3))return VA;const q=rc(a[0]);if(!q)return VA;let r=W(a[1]),c=1;if(isE(r))return r;if(a.length===3){if(isE(c=W(a[2])))return c;}else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1;}if(r<1||c<1)return VA;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return RF;return get(q[1]+c-1,q[2]+r-1);},
MATCH:a=>{const r=lk(a,2,3);if(isE(r))return r;const[v,q]=r;let t=a.length===3?W(a[2]):1;if(isE(t))return t;t=Math.sign(t);if(q[2]!==q[4]&&q[1]!==q[3])return NA;const k=look(v,cellsOf(q),t);return k<0?NA:k+1;},
CONCAT:a=>{let s='';for(const n of a){const q=rc(n);for(const v of q?cellsOf(q):[ev(n)]){const t=toT(v);if(isE(t))return t;s+=t;}}return s;},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(!cnt(a,1,1))return VA;const t=toT(ev(a[0]));return isE(t)?t:t.length;},
DATE:a=>{if(!cnt(a,3,3))return VA;const p=a.map(W);for(const x of p)if(isE(x))return x;if(p[0]<1900||p[0]>9999)return NU;const ms=p[0]*12+p[1]-1,yy=Math.floor(ms/12),s=Date.UTC(yy,ms-yy*12,1)/864e5+25569+p[2]-1;return s<61||s>2958465?NU:s;},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function ev(n){const k=n[0],a=n[1],b=n[2],c=n[3];if(k==='b')return bin(a,ev(b),ev(c));if(k==='f')return Object.hasOwn(F,a)?F[a](b):NM;if(k==='r')return get(a,b);if(k==='l')return a;if(k==='g')return VA;if(k==='m')return NM;if(k==='n'){const v=ev(b),x=toN(v);return a==='+'?v:isE(x)?x:-x;}const x=toN(ev(a));return isE(x)?x:x/100;}
function bin(o,a,b){if(isE(a))return a;if(isE(b))return b;if(o==='&')return toT(a)+toT(b);if(o[0]>='<'&&o[0]<='>'){const c=ord(a,b);return o==='='?c===0:o==='<>'?c!==0:o[1]?o[0]==='<'?c<=0:c>=0:o[0]==='<'?c<0:c>0;}const x=toN(a);if(isE(x))return x;const y=toN(b);if(isE(y))return y;if(o==='^'){if(!x)return y?y<0?D0:0:NU;const p=Math.pow(x,y);return p!==p?NU:fin(p);}if(o==='/')return y===0?D0:fin(x/y);return fin(o==='+'?x+y:o==='-'?x-y:x*y);}
const fmt=v=>isE(v)?v.e:v===true?'TRUE':v===false?'FALSE':typeof v==='string'?JSON.stringify(v):v==null?'0':String(v);
return L.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
for(const id of readdirSync(I)){const o=O+'/'+id;mkdirSync(o,{recursive:true});writeFileSync(o+'/values.txt',wb(readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
