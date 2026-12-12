uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform vec2 uPlaneSize;
varying vec2 vUv;

void main() {
  // Équivalent de object-fit: cover
  vec2 ratio = vec2(
    min((uPlaneSize.x / uPlaneSize.y) / (uImageSize.x / uImageSize.y), 1.0),
    min((uPlaneSize.y / uPlaneSize.x) / (uImageSize.y / uImageSize.x), 1.0)
  );
  vec2 uv = vUv * ratio + (1.0 - ratio) * 0.5;
  gl_FragColor = texture2D(uTexture, uv);
  #include <colorspace_fragment>
}
