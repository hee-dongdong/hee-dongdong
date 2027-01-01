uniform float dusk;
varying vec4 ink;
varying float diameter;
varying float signal;
#ifndef TIPS
  varying float edge;
#endif

void main() {
  vec3 color = ink.rgb;
  float alpha = ink.a;
  #ifdef TIPS
    vec2 p = (gl_PointCoord - .5) * (1.64 * diameter + 1.);
    float radius = length(p);
    float circle = clamp(.5 * diameter - radius + .5, 0., 1.);
    float glow = 1. - smoothstep(.29, .81, radius / diameter);
    alpha *= min(1., circle + glow * (.08 + .18 * dusk + .38 * signal));
    color += .20 * (1. - smoothstep(0., .37, length(p / diameter + .15)));
  #else
    alpha *= min(diameter, clamp(.5 * diameter - abs(edge) + .5, 0., 1.));
  #endif
  gl_FragColor = vec4(color, alpha);
}
