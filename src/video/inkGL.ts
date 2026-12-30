// Port of the SVG ink filters. The shape texture packs the mask and its two
// strokes in R/G/B so both Gaussian passes can process all three at once.
// The margin covers 21px displacement plus the widest rim and its blur.
export const INK_PAD=48;
const vertex=`#version 300 es
out vec2 uv;
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=p;
 gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const common=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 outColor;
uniform float size,scale;
const float pad=${INK_PAD}.;
uniform sampler2D shape,grain;
uniform vec2 edge;
vec2 displaced(vec2 p){
 vec4 n=texture(grain,(p+350.-edge)/1600.);
 return p+42.*(n.rg/max(n.a,0.001)-.5);
}
`;
// Separable Gaussian convolution, in pixels of the original composition.
function gaussian(sigma:number,scale:number){
 const radius=Math.ceil(sigma*scale*3);
 const weights=Array.from({length:radius+1},(_,i)=>Math.exp(-.5*(i/(sigma*scale))**2));
 const sum=2*weights.reduce((a,b)=>a+b)-1;
 return weights.map(w=>w/sum);
}
function blur(scale:number){
 const bleed=gaussian(.55,scale),rim=gaussian(2.6,scale);
 return `vec3 blur(vec2 p,vec2 axis){
  vec3 c=sampleAt(p)*vec3(${bleed[0]},${rim[0]},${rim[0]});
  ${rim.slice(1).map((w,i)=>`c+=(sampleAt(p+axis*${i+1}.)+sampleAt(p-axis*${i+1}.))*vec3(${bleed[i+1]??'0.'},${w},${w});`).join('\n')}
  return c;
 }`;
}
const horizontal=(scale:number)=>common+`
vec3 sampleAt(vec2 p){return texture(shape,(displaced(p-pad)+pad)/size).rgb;}
${blur(scale)}
void main(){outColor=vec4(blur(uv*size,vec2(1./scale,0.)),1.);}`;
const vertical=(scale:number)=>common+`
uniform sampler2D wash,pigment,gold;
uniform vec2 water;
uniform vec3 ink;
uniform vec4 outerRim,innerRim;
vec3 sampleAt(vec2 p){return texture(shape,p/size).rgb;}
${blur(scale)}
vec4 over(vec4 dst,vec3 rgb,float a){return vec4(rgb*a,a)+(1.-a)*dst;}
void main(){
 vec2 pos=vec2(uv.x,1.-uv.y);
 vec2 p=pos*size-pad;
 vec3 coverage=blur(pos*size,vec2(0.,1./scale));
 vec4 base=texture(wash,(displaced(p)+pad)/size);
 float noise=texture(pigment,(p+350.-water)/1600.).a;
 vec4 layer=over(base,ink,max(0.,.48*noise-.13)*.65);
 vec4 leaf=texture(gold,pos);
 layer=(leaf+(1.-leaf.a)*layer)*coverage.r;
 layer=over(layer,outerRim.rgb,outerRim.a*coverage.g);
 layer=over(layer,innerRim.rgb,innerRim.a*coverage.b);
 outColor=layer*.84;
}`;

export function inkGL(size:number,scale:number,images:HTMLImageElement[]){
 const canvas=document.createElement('canvas'),pixels=size*scale;
 canvas.width=canvas.height=pixels;
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,failIfMajorPerformanceCaveat:true});
 if(!gl)return null;
 const close=()=>{if(!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext();};
 try{
  const program=(source:string)=>{
   const shaderProgram=gl.createProgram()!;
   for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,source]] as const){
    const shader=gl.createShader(type)!;
    gl.shaderSource(shader,code);gl.compileShader(shader);gl.attachShader(shaderProgram,shader);gl.deleteShader(shader);
   }
   gl.linkProgram(shaderProgram);
   if(!gl.getProgramParameter(shaderProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(shaderProgram)??'Filtre indisponible.');
   gl.useProgram(shaderProgram);
   const uniform=(key:string)=>gl.getUniformLocation(shaderProgram,key);
   gl.uniform1f(uniform('size'),size);gl.uniform1f(uniform('scale'),scale);
   ['shape','grain','wash','pigment','gold'].forEach((key,i)=>gl.uniform1i(uniform(key),i));
   return {shaderProgram,edge:uniform('edge'),ink:uniform('ink'),water:uniform('water'),rims:[uniform('outerRim'),uniform('innerRim')]};
  };
  const first=program(horizontal(scale)),final=program(vertical(scale));
  const bind=(unit:number,tex:WebGLTexture)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);};
  const upload=(source:TexImageSource)=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
  const texture=(source?:TexImageSource)=>{
   const tex=gl.createTexture()!;
   bind(0,tex);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   if(source)upload(source);
   else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,pixels,pixels,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   return tex;
  };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const noise=images.map(image=>texture(image)),shape=texture(),wash=texture(),gold=texture(),temp=texture();
  const framebuffer=gl.createFramebuffer();
  if(!framebuffer)throw Error('Mémoire graphique indisponible.');
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,temp,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE||gl.getError()!==gl.NO_ERROR)throw Error('Mémoire graphique indisponible.');
  let checkFirstDraw=true;
  return {
   close,canvas,
   start(layer:HTMLCanvasElement|null,edge:{x:number;y:number},water:{x:number;y:number},ink:number[],rims:readonly number[][]){
    if(layer){bind(2,wash);upload(layer);}
    for(const pass of [first,final]){
     gl.useProgram(pass.shaderProgram);gl.uniform2f(pass.edge,edge.x,edge.y);
    }
    gl.uniform2f(final.water,water.x,water.y);
    gl.uniform3fv(final.ink,ink);
    final.rims.forEach((location,i)=>gl.uniform4fv(location,rims[i]));
   },
   draw(index:number,mask:HTMLCanvasElement,nuggets:HTMLCanvasElement){
    gl.useProgram(first.shaderProgram);
    gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
    bind(0,shape);upload(mask);bind(1,noise[index]);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.useProgram(final.shaderProgram);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    bind(0,temp);bind(3,noise[index+2]);bind(4,gold);upload(nuggets);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(gl.isContextLost()||(checkFirstDraw&&gl.getError()!==gl.NO_ERROR))throw Error('Contexte graphique interrompu.');
    checkFirstDraw=false;
   }
  };
 }catch(error){console.warn(error);close();return null;}
}
