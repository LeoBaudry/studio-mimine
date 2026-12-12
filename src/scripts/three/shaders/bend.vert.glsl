// Plan unitaire (-0.5..0.5) mis à l'échelle de l'image DOM. uv.y = 0 en bas.
uniform float uBend;     // 1 = image en bas de l'écran, 0 = centre (image droite)
uniform float uVelocity; // vitesse de scroll lissée (-1..1)
varying vec2 vUv;

#define PI 3.14159265

void main() {
  vUv = uv;
  vec3 p = position;

  // Bord d'entrée (bas) plus déformé que le bord du haut.
  float lead = pow(1.0 - uv.y, 2.0);
  float bend = uBend + abs(uVelocity) * 0.4;

  // Le bas s'élargit (effet trapèze) et se courbe vers le bas au centre.
  p.x *= 1.0 + bend * lead * 0.35;
  p.y -= bend * lead * sin(uv.x * PI) * 0.18;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
