import * as THREE from '../../vendor/three.module.min.js';

const glassVS=`
varying vec3 outward;
varying vec3 toEye;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  toEye=-p.xyz;
  outward=normalMatrix*normal;
  gl_Position=projectionMatrix*p;
}`;

const glassFS=`
varying vec3 outward;
varying vec3 toEye;
uniform float time;
uniform float reveal;

float beam(vec3 ray,vec3 axis,float power){
  return pow(max(0.,dot(ray,normalize(axis))),power);
}

float windowLight(vec3 ray){
  float upper=smoothstep(.25,.57,ray.y)*(1.-smoothstep(.72,.97,ray.y));
  float left=exp(-abs(ray.x+.774)*18.)*upper;
  float vertical=exp(-abs(ray.x+.72)*120.)*upper;
  return (.16*left+.28*vertical)*smoothstep(-.25,.29,ray.z);
}

void main() {
  vec3 normalV=normalize(outward), eyeV=normalize(toEye);
  vec3 ray=reflect(-eyeV,normalV);
  float edge=clamp(1.-dot(normalV,eyeV),0.,1.);
  float fresnel=.04+.96*pow(edge,3.);
  float rim=pow(edge,12.);
  float strip=exp(-abs(ray.z+.42)*20.)*smoothstep(.28,.81,ray.y+ray.x*-.48);
  float glimmer=beam(ray,vec3(-.60,.76,-.18),126.);
  float lower=beam(ray,vec3(.53,-.61,-.55),38.);
  float east=beam(ray,vec3(.8,.36,-.7),49.);
  float west=beam(ray,vec3(-.71,.27,-.8),51.);
  float moon=beam(ray,vec3(-.69+.015*sin(time*.45),.74,-.17),2100.);
  vec3 blue=vec3(.44,.72,1.);
  vec3 rose=vec3(1.,.57,.68);
  vec3 light=mix(blue,rose,.5+.5*sin(ray.x*7.+ray.y*4.));
  vec3 col=vec3(.024,.04,.12)*(.1+.9*edge);
  col+=light*(.38*fresnel+.68*rim+.12*strip);
  col+=blue*(.22*east+.39*west)+rose*(.16*lower);
  col+=vec3(.91,.93,1.)*(.69*glimmer+.83*moon+windowLight(ray));
  float horizon=.19*pow(max(0.,1.-abs(ray.y+.58)),11.);
  col+=rose*horizon*edge;
  float alpha=clamp(.035+fresnel*.3+glimmer*.6+moon*.3,0.,1.);
  gl_FragColor=vec4(col*reveal,alpha*reveal);
}`;

export const sphereGeometry={radius:4.09,center:2.68,cut:-.32};
export function makeGlass() {
  const {radius,center,cut}=sphereGeometry;
  const arc=Math.acos((cut-center)/radius);
  const geometry=new THREE.SphereGeometry(radius,112,72,0,Math.PI*2,0,arc);
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,premultipliedAlpha:true,
    uniforms:{time:{value:0},reveal:{value:0}},
    vertexShader:glassVS,fragmentShader:glassFS,
  });
  const glass=new THREE.Mesh(geometry,material);
  glass.position.y=center;
  glass.renderOrder=10;
  return glass;
}
