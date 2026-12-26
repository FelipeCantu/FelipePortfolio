/* ModeSavvy silk: one WebGL canvas behind the page copy. It draws two things:
   - the sheet: crimson satin over the whole screen with a dress-shaped opening cut in it (the page intro)
   - the ribbon: a length of the same satin that follows a list of points and moves with the scroll
   MS.makeSilk(canvas) returns null when WebGL2 is missing; the page then keeps its SVG hems. */
(function(){
'use strict';
const SEG=260, WID=26, PTS=9;

/* the dress in a 200 x 300 box. Its neckline and straps draw the M of ModeSavvy. */
const DRESS='M56 8 L68 8 C71 34 84 52 100 66 C116 52 129 34 132 8 L144 8 C141 34 143 50 150 64 C145 88 130 104 126 126 C139 172 171 226 196 274 C178 292 161 270 141 283 C122 295 112 276 97 285 C79 295 66 272 46 283 C30 292 17 286 4 274 C29 226 61 172 74 126 C70 104 55 88 50 64 C57 50 59 34 56 8 Z';

const SATIN=`
vec3 satin(vec3 N,float ao){
  vec3 L=normalize(vec3(-.45,.62,.64)), L2=normalize(vec3(.7,-.1,.55)), V=vec3(0.,0.,1.);
  float d=max(dot(N,L),0.), h=max(dot(N,normalize(L+V)),0.), h2=max(dot(N,normalize(L2+V)),0.);
  vec3 c=mix(vec3(.135,.012,.045),vec3(.565,.105,.205),smoothstep(.05,1.,d));
  c+=vec3(.80,.27,.30)*pow(h,18.)*.24+vec3(1.,.74,.66)*pow(h,80.)*.22;
  c+=vec3(.50,.08,.15)*pow(h2,12.)*.2;
  return c*ao;
}`;

const SHEET_VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const SHEET_FS=`#version 300 es
precision highp float;
uniform vec2 uRes,uC,uK;uniform float uT,uPull;uniform sampler2D uDress;out vec4 o;
${SATIN}
float H(vec2 p){
  p+=.16*vec2(sin(p.y*2.1+uT*.23),cos(p.x*1.7-uT*.19));
  float a=p.x*.82+p.y*.57;
  float q=a*4.2+1.5*sin(p.y*1.6-p.x*.7+uT*.31)+.7*sin(p.x*3.1+p.y*2.3-uT*.27);
  return .115*sin(q)+.05*sin(q*2.07+p.x*2.2+uT*.4)+.018*sin(q*4.3-p.y*5.+uT*.5);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 q=(px-uC)/uK+vec2(100.,205.);
  float f=0.;
  if(q.x>-20.&&q.x<220.&&q.y>-20.&&q.y<320.) f=texture(uDress,(q+20.)/vec2(240.,340.)).r;
  float w=max(fwidth(f),.004), hole=smoothstep(.5-w,.5+w,f);
  if(hole>.995){o=vec4(0.);return;}
  vec2 p=px/uRes.y; 
  /* the cloth is drawn in toward the cut, so folds radiate from it */
  vec2 r=(px-uC)/uRes.y; p-=r*uPull/(.35+dot(r,r)*3.);
  float e=.004, h=H(p);
  vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-h)/e,(H(p+vec2(0.,e))-h)/e,1.05));
  vec3 c=satin(N,1.);
  float rim=smoothstep(.16,.5,f);
  c*=1.-.55*rim*(1.-hole);
  c+=vec3(1.,.72,.62)*smoothstep(.40,.47,f)*(1.-smoothstep(.47,.5,f))*.5;
  c*=1.-.35*dot(px/uRes-.5,px/uRes-.5)*2.;
  o=vec4(c,1.)*(1.-hole);
}`;

const RIB_VS=`#version 300 es
in vec3 p;in vec3 n;in vec3 b;in vec2 uv;uniform vec2 uRes,uOff;uniform float uWide;
out vec3 vN,vB;out vec2 vUV;
void main(){vN=n;vB=b;vUV=uv;vec3 q=p+b*uv.y*uWide;
  vec2 c=(q.xy+uOff)/uRes*2.-1.;gl_Position=vec4(c.x,-c.y,-q.z/6000.,1.);}`;
const RIB_FS=`#version 300 es
precision highp float;
in vec3 vN,vB;in vec2 vUV;uniform float uT,uShadow;out vec4 o;
${SATIN}
void main(){
  float s=vUV.x,u=vUV.y/max(length(vB),1.);
  u=clamp(vUV.y,-1.,1.);
  if(uShadow>.5){float a=1.-smoothstep(.45,1.,abs(u));o=vec4(0.,0.,0.,a*.42);return;}
  vec3 N=normalize(vN),B=normalize(vB);
  if(N.z<0.)N=-N;
  float q=u*5.2+1.3*sin(s*3.1-uT*.35)+.6*sin(s*7.3+u*2.+uT*.3);
  float d=.62*cos(q)+.34*cos(q*2.1+s*4.-uT*.4)+.12*cos(q*4.7+s*9.);
  N=normalize(N-B*d*.62-vec3(B.y,-B.x,0.)*.16*sin(s*5.+q));
  N.y=-N.y;
  float edge=smoothstep(1.,.93,abs(u));
  vec3 c=satin(normalize(N),mix(.72,1.,edge));
  c+=vec3(1.,.66,.6)*(1.-smoothstep(.0,.025,abs(abs(u)-.95)))*.13;
  o=vec4(c,1.);
}`;

window.MS.makeSilk=function(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});
  if(!gl)return null;
  const prog=(vs,fs)=>{const p=gl.createProgram();
    [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
      if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);});
    gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
    for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a);}
    return {p,u};};
  let sheetP,ribP;
  try{sheetP=prog(SHEET_VS,SHEET_FS);ribP=prog(RIB_VS,RIB_FS);}catch(e){console.warn('silk',e.message);return null;}

  /* dress texture: the shape filled, then blurred in floats. The shader cuts at the half level, which keeps
     the edge smooth however large the opening grows. */
  const TW=480,TH=680,c=document.createElement('canvas');c.width=TW;c.height=TH;
  const x=c.getContext('2d',{willReadFrequently:true});x.setTransform(2,0,0,2,40,40);x.fillStyle='#fff';x.fill(new Path2D(DRESS));
  const px=x.getImageData(0,0,TW,TH).data;let A=new Float32Array(TW*TH),B=new Float32Array(TW*TH);
  for(let i=0;i<A.length;i++)A[i]=px[i*4+3]/255;
  const R=2,blur=(src,dst,n,m,a,b)=>{for(let q=0;q<m;q++)for(let p=0;p<n;p++){let v=0;for(let r=-R;r<=R;r++)v+=src[Math.min(n-1,Math.max(0,p+r))*a+q*b];dst[p*a+q*b]=v/(2*R+1);}};
  for(let k=0;k<3;k++){blur(A,B,TW,TH,1,TW);blur(B,A,TH,TW,TW,1);}
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,TW,TH,0,gl.RED,gl.FLOAT,A);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);

  const quad=gl.createVertexArray();gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const qa=gl.getAttribLocation(sheetP.p,'a');gl.enableVertexAttribArray(qa);gl.vertexAttribPointer(qa,2,gl.FLOAT,false,0,0);

  const STRIDE=11, rows=SEG+1, cols=WID+1, data=new Float32Array(rows*cols*STRIDE);
  const rib=gl.createVertexArray();gl.bindVertexArray(rib);
  const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
  [['p',3,0],['n',3,3],['b',3,6],['uv',2,9]].forEach(([k,n,o])=>{const l=gl.getAttribLocation(ribP.p,k);if(l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,STRIDE*4,o*4);});
  const idx=new Uint16Array(SEG*WID*6);let k=0;
  for(let i=0;i<SEG;i++)for(let j=0;j<WID;j++){const a=i*cols+j,b=a+cols;idx.set([a,b,a+1,a+1,b,b+1],k);k+=6;}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
  gl.bindVertexArray(null);

  let W=1,Hh=1,dpr=1,lost=false,clean=false;
  canvas.addEventListener('webglcontextlost',()=>{lost=true;canvas.style.display='none';});
  const size=()=>{W=canvas.clientWidth||innerWidth;Hh=canvas.clientHeight||innerHeight;
    dpr=Math.min(devicePixelRatio||1,W<900?2:1.5);canvas.width=Math.round(W*dpr);canvas.height=Math.round(Hh*dpr);};
  size();

  const C=new Float32Array(rows*5), cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  /* pose: PTS points of [x, y, half width, twist, depth]; x in screen widths, the rest in screen heights */
  function build(pose,t){
    for(let i=0;i<rows;i++){
      const f=i/SEG*(PTS-1), a=Math.min(PTS-2,Math.floor(f)), g=f-a;
      const P=pose[Math.max(0,a-1)],Q=pose[a],R=pose[a+1],S=pose[Math.min(PTS-1,a+2)];
      for(let m=0;m<5;m++)C[i*5+m]=cr(P[m],Q[m],R[m],S[m],g);
      C[i*5]*=W;C[i*5+1]*=Hh;C[i*5+2]=Math.max(.002,C[i*5+2])*Hh;C[i*5+4]*=Hh;
      C[i*5+1]+=Math.sin(t*.55+f*1.25)*Hh*.010;C[i*5]+=Math.cos(t*.43+f*1.6)*Hh*.008;
      C[i*5+3]+=Math.sin(t*.5+f*.9)*.10;
    }
    let s=0,o=0;
    for(let i=0;i<rows;i++){
      const a=Math.max(0,i-1)*5,b=Math.min(SEG,i+1)*5,c=i*5;
      let tx=C[b]-C[a],ty=C[b+1]-C[a+1],tz=C[b+4]-C[a+4];const l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;
      if(i)s+=Math.hypot(C[c]-C[c-5],C[c+1]-C[c-4])/Hh;
      const l2=Math.hypot(tx,ty)||1,nx=-ty/l2,ny=tx/l2,ct=Math.cos(C[c+3]),st=Math.sin(C[c+3]);
      const dx=nx*ct,dy=ny*ct,dz=st;
      const Nx=ty*dz-tz*dy,Ny=tz*dx-tx*dz,Nz=tx*dy-ty*dx,w=C[c+2];
      for(let j=0;j<cols;j++){const u=j/WID*2-1;
        data[o++]=C[c];data[o++]=C[c+1];data[o++]=C[c+4];
        data[o++]=Nx;data[o++]=Ny;data[o++]=Nz;
        data[o++]=dx*w;data[o++]=dy*w;data[o++]=dz*w;
        data[o++]=s;data[o++]=u;}
    }
  }
  return {
    size,
    /* sheet: null or {cx,cy,kx,ky,pull} in css pixels; pose: null or points */
    render(t,sheet,pose){
      if(lost||(!sheet&&!pose&&clean))return;
      gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      clean=!sheet&&!pose;
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      if(pose){
        build(pose,t);
        gl.useProgram(ribP.p);gl.bindVertexArray(rib);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferSubData(gl.ARRAY_BUFFER,0,data);
        gl.uniform2f(ribP.u.uRes,W,Hh);gl.uniform1f(ribP.u.uT,t);
        gl.disable(gl.DEPTH_TEST);gl.uniform1f(ribP.u.uShadow,1);gl.uniform1f(ribP.u.uWide,1.35);gl.uniform2f(ribP.u.uOff,0,Hh*.022);
        gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
        gl.enable(gl.DEPTH_TEST);gl.uniform1f(ribP.u.uShadow,0);gl.uniform1f(ribP.u.uWide,1);gl.uniform2f(ribP.u.uOff,0,0);
        gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);gl.disable(gl.DEPTH_TEST);
      }
      if(sheet){
        gl.useProgram(sheetP.p);gl.bindVertexArray(quad);
        gl.uniform2f(sheetP.u.uRes,canvas.width,canvas.height);gl.uniform1f(sheetP.u.uT,t);gl.uniform1f(sheetP.u.uPull,sheet.pull);
        gl.uniform2f(sheetP.u.uC,sheet.cx*dpr,sheet.cy*dpr);gl.uniform2f(sheetP.u.uK,Math.max(1e-4,sheet.kx)*dpr,Math.max(1e-4,sheet.ky)*dpr);
        gl.drawArrays(gl.TRIANGLES,0,3);
      }
      gl.bindVertexArray(null);
    }
  };
};
})();
