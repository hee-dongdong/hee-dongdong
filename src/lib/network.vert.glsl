uniform float dusk;
uniform float pulse;
uniform float strength;
uniform float scale;
uniform vec2 resolution;
attribute vec4 style;
#ifndef TIPS
  attribute vec3 axis;
  varying float edge;
#endif
varying vec4 ink;
varying float diameter;
varying float signal;

vec3 spectrum(float t) {
  vec3 mint = vec3(.00, .88, .55);
  vec3 cyan = vec3(.01, .70, .97);
  vec3 blue = vec3(.09, .29, .99);
  vec3 iris = vec3(.47, .12, .99);
  vec3 rose = vec3(.98, .09, .66);
  vec3 c = mix(mint, cyan, smoothstep(.02,.29,t));
  c = mix(c, blue, smoothstep(.27,.51,t));
  c = mix(c, iris, smoothstep(.51,.76,t));
  return mix(c, rose, smoothstep(.74,1.04,t));
}

void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.);
  gl_Position = projectionMatrix * view;
  float depth = smoothstep(-.76, .67, view.z + 8.);
  float distanceFromRoot = style.x;
  float wave = (distanceFromRoot - pulse) / .079;
  signal = strength * exp(-wave * wave);
  float tint = style.y;
  vec3 color = spectrum(tint);
  vec3 core = spectrum(.58 + (tint - .5)*.23);
  color = mix(core, color, smoothstep(.07,1.,distanceFromRoot));
  color = mix(color * vec3(.90,.82,.91), min(vec3(1.),color * .88 + vec3(.22,.23,.30)), dusk);
  float alpha = style.w * (.61 + .49 * depth);
  // Soften only the visible perimeter, keeping the pulse and core intact.
  float rim = smoothstep(.70, .98, length(gl_Position.xy)) * (1. - signal);
  diameter = scale * abs(style.z);
  #ifdef TIPS
    diameter = mix(diameter, 2.4 * scale, .45 * rim);
    diameter *= (.78 + .53 * depth) * (1. + .76 * signal);
    gl_PointSize = 1.64 * diameter + 1.;
    color = mix(color, spectrum(tint), .44);
    float accent = smoothstep(.84, .9, style.w);
    color = mix(color, spectrum(.19 + .15*sin(24.*tint)), .82 * accent);
    color = mix(color, color*.86 + .23, dusk);
    alpha += .11 + .07 * dusk;
  #else
    // A narrow strip follows each 3D curve. Expand it across the view-space
    // tangent so its width stays consistent when the branch turns edge-on.
    vec2 tangent = (normalMatrix * axis).xy;
    vec2 side = vec2(-tangent.y, tangent.x) / max(length(tangent),.00001);
    diameter *= .82 + .26 * depth + signal;
    edge = sign(style.z) * (diameter + 1.) * .5;
    gl_Position.xy += side * edge * 2. * gl_Position.w / resolution;
    alpha += .17 * dusk;
  #endif
  alpha *= 1. - .18 * rim;
  color = mix(color, mix(vec3(.0,.48,1.),vec3(.9,1.,1.),dusk), .88 * signal);
  ink = vec4(color, min(1., alpha + signal * .54));
}
