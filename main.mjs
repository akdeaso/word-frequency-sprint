import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output',nm=fs.readdirSync(I)[0],buf=fs.readFileSync(I+'/'+nm),T=Int32Array,M=Math.imul;
// <=12 letters: exact two-part base-32 key (first 6 + rest), <=3 direct counters,
// 4-12 open-addressing table. >12: split + null-prototype counter. Candidate-only top-10.
const long=()=>{const m=Object.create(null),t=[];
 for(const w of buf.toString('latin1').split(/[^a-z]+/))if(w)m[w]=(m[w]||0)+1;
 for(const w in m){const c=m[w];if(t.length===10&&(c<t[9][1]||c===t[9][1]&&w>t[9][0]))continue;
  let j=t.length;t.push([w,c]);
  while(j>0&&(t[j-1][1]<c||t[j-1][1]===c&&t[j-1][0]>w)){t[j]=t[j-1];j--}
  t[j]=[w,c];if(t.length>10)t.pop()}
 return t.map(e=>e[0]+' '+e[1]).join('\n')+(t.length?'\n':'')};
const solve=()=>{const n=buf.length,b=new Uint8Array(buf.buffer,buf.byteOffset,n),dir=new T(32768),dd=new T(18278),out=[];
 let cap=1024;while(cap<n/24)cap*=2;
 let mask=cap-1,sh=32-Math.log2(cap),nd=0,ndd=0,i=0,K=new T(cap*2),C=new T(cap),D=new T(cap);
 const grow=()=>{const oK=K,oC=C,oD=D,on=nd;cap*=2;mask=cap-1;sh--;nd=0;K=new T(cap*2);C=new T(cap);D=new T(cap);
  for(let d=0;d<on;d++){const h0=oD[d],v=oK[h0*2],w=oK[h0*2+1];let h=M(v^w,2654435761)>>>sh;
   while(K[h*2])h=(h+1)&mask;K[h*2]=v;K[h*2+1]=w;C[h]=oC[h0];D[nd++]=h}};
 while(i<n){let c=b[i]-97;if(c>>>0>=26){i++;continue}
  let v=c+1,len=1,w=0;i++;
  while(len<6&&i<n){c=b[i]-97;if(c>>>0>=26)break;v=(v<<5)|(c+1);len++;i++}
  if(len===6){while(len<12&&i<n){c=b[i]-97;if(c>>>0>=26)break;w=(w<<5)|(c+1);len++;i++}
   if(len===12&&i<n&&(b[i]-97)>>>0<26)return long()}
  if(len<=3){if(!dir[v])dd[ndd++]=v;dir[v]++}
  else{let h=M(v^w,2654435761)>>>sh;
   while(1){const k=K[h*2];
    if(!k){K[h*2]=v;K[h*2+1]=w;C[h]=1;D[nd++]=h;if(nd*10>cap*7)grow();break}
    if(k===v&&K[h*2+1]===w){C[h]++;break}h=(h+1)&mask}}}
 const tot=nd+ndd,A=new T(tot*2),E=new T(tot);
 for(let d=0;d<ndd;d++){A[d*2]=dd[d];E[d]=dir[dd[d]]}
 for(let d=0;d<nd;d++){const h=D[d],j=ndd+d;A[j*2]=K[h*2];A[j*2+1]=K[h*2+1];E[j]=C[h]}
 const cand=j=>{const v=A[j*2],w=A[j*2+1];let len=w?6:0;for(let x=w||v;x;x>>=5)len++;
  return[len<6?v<<5*(6-len):v,len<=6?0:len<12?w<<5*(12-len):w,E[j],v,w,len]};
 if(tot<=10)for(let j=0;j<tot;j++)out.push(cand(j));
 else{const tc=new T(10);
  for(let j=0;j<tot;j++){const c=E[j];if(c>tc[9]){let q=9;while(q>0&&tc[q-1]<c){tc[q]=tc[q-1];q--}tc[q]=c}}
  const thr=tc[9],ties=[];let gr=0;
  for(let j=0;j<tot;j++)if(E[j]>thr){gr++;out.push(cand(j))}
  const need=10-gr;
  for(let j=0;j<tot;j++)if(E[j]===thr){const e=cand(j);
   if(ties.length===need){const u=ties[need-1];if(e[0]>u[0]||e[0]===u[0]&&e[1]>=u[1])continue}
   let q=ties.length;ties.push(e);
   while(q>0&&(ties[q-1][0]>e[0]||ties[q-1][0]===e[0]&&ties[q-1][1]>e[1])){ties[q]=ties[q-1];q--}
   ties[q]=e;if(ties.length>need)ties.pop()}
  out.push(...ties)}
 out.sort((a,c)=>c[2]-a[2]||a[0]-c[0]||a[1]-c[1]);
 return out.map(e=>{let s='',x=e[4];
   for(let l=e[5]-6;l>0;l--){s=String.fromCharCode((x&31)+96)+s;x>>=5}
   x=e[3];for(let l=e[5]<6?e[5]:6;l>0;l--){s=String.fromCharCode((x&31)+96)+s;x>>=5}
   return s+' '+e[2]}).join('\n')+(out.length?'\n':'')};
fs.writeFileSync(O+'/'+nm.replace(/\.in$/,'.out'),solve());
// Exact keys only: no word is ever counted by hash alone.
