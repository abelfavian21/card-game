const NOISE = `
precision highp float;
uniform vec2 res; uniform float time;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
`

// Aliran air deras di atas kartu
export const FLOW = NOISE + `
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = vec2(uv.x * 5., uv.y * 4.);
  vec2 q = vec2(fbm(p + vec2(0., time*2.4)), fbm(p + vec2(4.3, time*3.1)));
  float n = fbm(p * vec2(1.6, .7) + q * 2.2 + vec2(0., time*4.));
  float caustic = pow(1. - abs(n * 2. - 1.), 7.);
  float foam = smoothstep(.62, .85, n);
  float edge = smoothstep(.55, 0., uv.y) * .5 + pow(abs(uv.x - .5) * 2., 3.) * .5;
  float a = clamp(caustic * .65 + foam * .5 + edge * .55, 0., .9);
  vec3 col = mix(vec3(0.,.3,.65), vec3(.2,.85,1.), n) + caustic * .7 + foam * .5;
  gl_FragColor = vec4(min(col, 1.) * a, a);
}`

// Pusaran air selayar
export const WHIRLPOOL = NOISE + `
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * res) / min(res.x, res.y);
  float r = length(p), a0 = atan(p.y, p.x);
  float ang = a0 + 2.6 / (r + .22) - time * 2.6;
  vec2 s = vec2(cos(ang), sin(ang));
  float n = fbm(s * 2.6 + vec2(r * 7. - time * 1.5, r * 3.));
  float n2 = fbm(s * 6. + vec2(r * 14. - time * 3., 2.));
  float foam = smoothstep(.55, .82, n) + pow(1. - abs(n2 * 2. - 1.), 8.) * .6;
  vec3 col = mix(vec3(0.,.05,.18), vec3(0.,.5,.75), n * 1.3);
  col = mix(col, vec3(.85,.98,1.), clamp(foam, 0., 1.));
  col *= smoothstep(0., .28, r);
  float alpha = smoothstep(1.15, .25, r) * .95;
  gl_FragColor = vec4(col * alpha, alpha);
}`
