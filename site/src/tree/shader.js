import {treeTipY} from './star.js';

export const vertexSource = `
attribute vec3 ink;
attribute vec4 shimmer;
attribute vec3 part;
uniform vec4 motion;     // elapsed, rotation, assembly, score front
uniform vec4 stages;     // foliage, galaxy, star, orbit
uniform vec4 sound;      // note, accent, energy, ripple
uniform vec4 drag;       // NDC cursor x/y, attraction, portrait compression
uniform vec4 lens;       // projected focal pixels, globe blend, entrance, orbit
varying vec3 light;
varying float gleam;
const float TIP = ` + treeTipY.toFixed(4) + `;
uniform float crystal;
const float PI2 = 6.28318531;

mat2 turn(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }

vec2 snowCrystal(float phase,float seed) {
  float index=floor(fract(phase*5.3)*6.);
  float side=fract(phase*1.732)<.5?-1.:1.;
  float salt=fract(phase*19.+seed*4.);
  float noise=(fract(phase*37.+seed*51.)-.5)*.037;
  vec2 p;
  if(salt<.30){
    p=vec2(.08+seed*3.19,noise+(salt<.14?.068*side:0.));
  }else if(salt<.89){
    float i=floor(fract(phase*12.2)*5.);
    float arm=.46+.44*i;
    float reach=i<.5?.66:.86-.074*i;
    p=vec2(arm,0.)+seed*reach*vec2(.72,.74*side)+vec2(noise,noise);
  }else{
    float x=fract(seed*2.);
    float corner=seed<.5?1.16:2.82;
    p=vec2(corner+.21-abs(x-.5)*.41+noise,side*x*.13);
  }
  return turn(index*PI2/6.)*p;
}

vec3 unfold(vec3 p, float phase, float seed) {
  float y=clamp(p.y/TIP,0.,1.);
  float k=motion.z;
  float join=smoothstep(.79,1.,y);
  float settle=smoothstep(.36*y,.70+.3*y,k);
  float spread=(1.-settle)*(1.-join*k);
  float radius=sqrt(seed)*3.7;
  float angle=phase*15.+radius*1.63+motion.x*.12;
  vec2 dust=radius*vec2(cos(angle),sin(angle));
  if(crystal>.001) dust=mix(dust,snowCrystal(phase,seed)*.836,crystal);
  float flutter=sin(phase*8.+motion.x*.89);
  p.xz=mix(p.xz,dust,spread);
  p.xz=turn((1.-k)*(1.3+2.3*y+phase*.23)*(1.-crystal))*p.xz;
  p.xz*=1.-.185*lens.y*(1.-k);
  float lift=k+(1.-k)*(.1+.37*(1.-y))*settle;
  p.y=mix(.033+(.046-.034*crystal)*flutter,p.y,lift);
  p.y+=sin(phase)*.42*spread*k*(1.-y);
  p.xz+=vec2(.018*flutter,.017*sin(phase+motion.x))*(1.-join);
  p=mix(p,vec3(position.x,position.y*k,position.z),join*smoothstep(.0,.5,k));
  return p;
}

void projectParticle(vec3 p,vec3 hue,float size,float intensity,float seed) {
  vec4 mv=modelViewMatrix*vec4(p,1.);
  vec4 clip=projectionMatrix*mv;
  if(drag.z>.003 && part.x<2.1 && position.y<TIP-.052 && seed>.44){
    vec2 delta=drag.xy-clip.xy/max(.01,clip.w);
    float suction=drag.z*smoothstep(.44,1.,seed);
    vec2 pinch=turn(motion.x*2.6+shimmer.z*14.)*vec2(.046*seed,.013);
    clip.xy+=(delta+pinch)*suction*clip.w;
    intensity*=1.+suction*.6;
  }
  gl_Position=clip;
  float factor=lens.x/max(1.,-mv.z);
  float diameter=size*factor;
  gl_PointSize=clamp(diameter,1.65,gleam>.5?66.:19.);
  float visibility=smoothstep(.23,1.8,-mv.z);
  light=hue*intensity*visibility*min(1.,diameter*.59);
  if(intensity<.002) gl_Position=vec4(3.,3.,3.,1.);
}

vec3 crown(vec3 p,float phase,float seed){
  vec3 local=p-vec3(0.,TIP,0.);
  float free=smoothstep(.0,.125,length(local.xy));
  local.xz=turn(.22*sin(motion.x*.95)+.06*sin(motion.y))*local.xz;
  local+=free*(1.-stages.z)*vec3(cos(phase),sin(phase),sin(phase*12.))*(1.1+seed);
  return vec3(0.,motion.z*TIP,0.)+local*(.82+.18*motion.z);
}

void main() {
  float kind=part.x, t=part.y, note=part.z;
  float clock=motion.x, spin=motion.y, height=motion.z;
  float size=shimmer.x, phase=shimmer.z, speed=shimmer.w;
  float seed=fract(phase*91.1713+speed*83.391);
  float pulse=.5+.5*sin(clock*(1.5+speed)+phase*4.);
  float twinkle=.72+.28*sin(clock*speed+phase)*sin(clock*speed*.37+phase*2.31);
  float intensity=shimmer.y*twinkle;
  vec3 p=position, hue=ink;
  float scale=drag.w;
  gleam=0.;
  float base=height*TIP;
  if (kind<.5 || (kind>3.5 && kind<4.5)) {
    p=unfold(p,phase,seed);
    float relative=position.y/TIP;
    float ray=1.-smoothstep(.0,.105,abs(relative-sound.w));
    p.xz=turn(spin)*p.xz;
    if(lens.y>.0 && crystal>.0){
      vec2 upright=vec2(2.68+p.z,-p.y);
      p.yz=mix(p.yz,upright,crystal*lens.y);
    }
    float front=smoothstep(-.84,.8,p.z/max(length(p.xz),.18));
    intensity*=stages.x*mix(.22,1.03,front)*(1.-.27*pow(max(relative,0.),1.6));
    intensity*=mix(.31,1.,smoothstep(.02,.63,height))*(1.+sound.z*.12+ray*.67);
    hue=mix(hue*vec3(.92,.46,.6),hue,front*.8+.12);
    hue=mix(hue,vec3(1.,.81,.49),ray*.62);
    hue=mix(hue,mix(vec3(.36,.67,1.),vec3(1.,.52,.87),seed),crystal);
    intensity=mix(intensity,shimmer.y*twinkle*(.47+sound.z*.12),crystal);
    size*=1.+.042*crystal;
    if(kind>3.5){
      gleam=1.;
      float blink=pow(pulse,7.);
      size*=3.7+blink*4.1;
      intensity*=.31+blink*2.18+sound.z*.4;
    }else if(seed<.045 && crystal<.9){
      gleam=2.;
      size*=5.1;
      intensity*=.075;
      hue*=vec3(1.,.42,.68);
    }
  } else if (kind<2.1) {
    float show=1.-smoothstep(motion.w-.004,motion.w+.002,t);
    float head=1.-smoothstep(.002,.045,abs(motion.w-t));
    float band=lens.z;
    p.y*=band;
    p.xz=turn(spin)*p.xz;
    float front=smoothstep(-.48,.85,p.z/max(length(p.xz),.08));
    intensity*=mix(.16,1.08,front)*show*smoothstep(.05,.9,band);
    if(kind<1.5){
      intensity*=1.45*(.87+.19*sin(t*22.-clock*1.7))+.9*head;
      hue=mix(hue,vec3(1.,.69,.33),head);
    }else{
      float litNote=(1.-step(.5,abs(note-sound.x)))*sound.y;
      hue=mix(hue,vec3(1.,.52,.12),litNote);
      size*=1.+litNote*.36;
      intensity*=1.1+litNote*.8;
    }
  } else if (kind<2.5) {
    p=crown(p,phase,seed);
    intensity*=stages.z*(1.12+.13*sound.z);
    scale=1.;
  } else if(kind<3.5) {
    p.xz=turn(-clock*.114+.28*spin)*p.xz*(1.-.31*lens.y);
    p.y+=sin(t*3.-clock*.42)*.025;
    intensity*=(1.-.67*lens.y)*(1.-.33*crystal)*stages.y*(.75+.15*pulse)*(1.-lens.y*.08);
    if(seed>.994){gleam=1.;size*=6.;intensity*=2.3;}
  } else {
    p.xz=turn(lens.w-2.*spin)*p.xz;
    p.y+=base-TIP;
    intensity*=stages.w*.79;
    if(t<.003){gleam=1.;size*=6.2;intensity*=1.4;}
    scale=1.;
  }
  p.xz*=scale;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  vec4 clip=projectionMatrix*mv;
  if(drag.z>.003 && kind<2.1 && seed>.44){
    vec2 delta=drag.xy-clip.xy/max(.01,clip.w);
    float suction=drag.z*smoothstep(.44,1.,seed);
    vec2 pinch=turn(clock*2.6+phase*14.)*vec2(.046*seed,.013);
    clip.xy+=(delta+pinch)*suction*clip.w;
    intensity*=1.+suction*.6;
  }
  gl_Position=clip;
  float factor=lens.x/max(1.,-mv.z);
  float diameter=size*factor;
  gl_PointSize=clamp(diameter,1.65,gleam>.5?66.:19.);
  float visibility=smoothstep(.23,1.8,-mv.z);
  light=hue*intensity*visibility*min(1.,diameter*.59);
  if(intensity<.002) gl_Position=vec4(3.,3.,3.,1.);
}`;

export const fragmentSource = `
varying vec3 light;
varying float gleam;
void main() {
  vec2 p=gl_PointCoord*2.-1.;
  float d=dot(p,p);
  if(d>1.) discard;
  float core=exp(-d*24.);
  float alpha=(core+.077*exp(-d*6.))*1.46;
  if(gleam>1.5) alpha=exp(-d*6.);
  else if(gleam>.5){
    vec2 edge=abs(p);
    float star=exp(-min(edge.x,edge.y)*80.)*pow(max(0.,1.-sqrt(d)),2.3);
    alpha=exp(-d*230.)+star*.64+.13*exp(-d*8.);
  }
  gl_FragColor=vec4(light*alpha,0.);
}`;
