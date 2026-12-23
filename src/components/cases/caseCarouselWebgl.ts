import {
  CanvasTexture, Color, Group, LinearFilter, Mesh, MeshBasicMaterial, OrthographicCamera,
  PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, Vector2, WebGLRenderer, WebGLRenderTarget,
} from 'three';

const PADDING = 0.44;
const MAX_PADDED_PIXELS = 3_200_000;
const MAX_IMAGE_DIMENSION = 1024;

const fragmentShader = /* glsl */ `
  uniform sampler2D strip;
  uniform vec2 viewportResolution;
  uniform vec2 padding;
  uniform vec3 background;
  uniform float lens;
  varying vec2 stripUv;

  vec3 sampleStrip(vec2 uv) {
    vec2 paddedUv = (uv * viewportResolution + padding) / (viewportResolution + 2.0 * padding);
    vec4 pixel = texture2D(strip, paddedUv);
    return pixel.rgb + (1.0 - pixel.a) * background;
  }

  void main() {
    float aspect = viewportResolution.x / viewportResolution.y;
    vec2 point = (stripUv - 0.5) * vec2(aspect, 1.0);
    float angle = radians(65.0);
    vec2 rotated = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * point;
    vec2 halfSize = vec2(0.565, 1.0) * max(1.0, aspect / (1440.0 / 1028.0));
    vec2 ellipse = rotated / halfSize;
    float distanceFromCenter = length(ellipse);

    vec3 color;
    if (distanceFromCenter <= 0.578 || distanceFromCenter >= 1.0 || lens <= 0.0) {
      color = sampleStrip(stripUv);
    } else {
      vec2 radial = normalize(point);
      vec2 tangent = vec2(-radial.y, radial.x);
      float azimuth = atan(ellipse.y, ellipse.x);
      float twist = 0.55 * sin(2.0 * azimuth) + 0.25 * sin(azimuth);
      float rim = smoothstep(0.578, 1.0, distanceFromCenter);
      float boundary = 1.0 - smoothstep(0.93, 1.0, distanceFromCenter);
      vec2 offset = tangent * twist * rim * boundary * 0.6 * min(length(point), 0.7825) * lens;
      offset.x /= aspect;
      vec2 spread = offset * (11.0 * 0.004) * smoothstep(0.55, 1.0, distanceFromCenter);

      vec3 weighted = vec3(0.0);
      vec3 weights = vec3(0.0);
      for (int i = 0; i < 12; i++) {
        float tap = float(i) / 11.0;
        vec3 channelDistance = (tap - vec3(0.0, 0.5, 1.0)) / 0.38;
        vec3 weight = exp(-channelDistance * channelDistance);
        weighted += weight * sampleStrip(stripUv + offset + (tap - 0.5) * spread);
        weights += weight;
      }
      color = weighted / weights;
    }

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const vertexShader = /* glsl */ `
  varying vec2 stripUv;
  void main() {
    stripUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

function coverTexture(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not prepare a carousel texture.');
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createCarouselWebgl(
  viewport: HTMLElement,
  surface: HTMLElement,
  firstTile: HTMLElement,
  images: readonly HTMLImageElement[],
  onFailure: () => void,
) {
  const textures = images.map(coverTexture);
  const canvas = document.createElement('canvas');
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, depth: false, stencil: false });
  } catch (error) {
    textures.forEach((texture) => texture.dispose());
    throw error;
  }
  renderer.setClearColor(0x000000, 0);

  const stripScene = new Scene();
  const stripCamera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  stripCamera.position.z = 2;
  const tileGeometry = new PlaneGeometry(1, 1);
  const backplate = new MeshBasicMaterial({ color: getComputedStyle(firstTile).backgroundColor, depthTest: false });
  const artwork = textures.map((map) => new MeshBasicMaterial({ map, depthTest: false }));
  const cards = [-1, 0, 1].flatMap((copy) => artwork.map((material, index) => {
    const frame = new Group();
    const background = new Mesh(tileGeometry, backplate);
    const image = new Mesh(tileGeometry, material);
    image.renderOrder = 1;
    frame.add(background, image);
    stripScene.add(frame);
    return { copy, index, frame, background, image };
  }));

  const target = new WebGLRenderTarget(1, 1, { minFilter: LinearFilter, depthBuffer: false });
  const screenScene = new Scene();
  const screenCamera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  screenCamera.position.z = 2;
  const screenGeometry = new PlaneGeometry(2, 2);
  const screenMaterial = new ShaderMaterial({
    vertexShader, fragmentShader, depthTest: false,
    uniforms: {
      strip: { value: target.texture },
      viewportResolution: { value: new Vector2() },
      padding: { value: new Vector2() },
      background: { value: new Color(getComputedStyle(viewport).backgroundColor) },
      lens: { value: 0 },
    },
  });
  screenScene.add(new Mesh(screenGeometry, screenMaterial));

  let shaderFailed = false;
  renderer.debug.onShaderError = () => { shaderFailed = true; };
  canvas.addEventListener('webglcontextlost', onFailure);
  surface.append(canvas);

  function resize(width: number, height: number, cardWidth: number, cardHeight: number) {
    const paddingX = width * PADDING;
    const paddingY = height * PADDING;
    const paddedWidth = width + 2 * paddingX;
    const paddedHeight = height + 2 * paddingY;
    const scale = Math.min(window.devicePixelRatio, 1.75,
      Math.sqrt(MAX_PADDED_PIXELS / (paddedWidth * paddedHeight)),
      renderer.capabilities.maxTextureSize / Math.max(paddedWidth, paddedHeight));
    renderer.setSize(Math.max(1, Math.floor(width * scale)), Math.max(1, Math.floor(height * scale)), false);
    target.setSize(Math.max(1, Math.floor(paddedWidth * scale)), Math.max(1, Math.floor(paddedHeight * scale)));

    stripCamera.left = -paddedWidth / 2;
    stripCamera.right = paddedWidth / 2;
    stripCamera.top = paddedHeight / 2;
    stripCamera.bottom = -paddedHeight / 2;
    stripCamera.updateProjectionMatrix();
    screenMaterial.uniforms.viewportResolution.value.set(width, height);
    screenMaterial.uniforms.padding.value.set(paddingX, paddingY);

    cards.forEach(({ background, image, index }) => {
      const aspect = images[index].naturalWidth / images[index].naturalHeight;
      const imageWidth = Math.min(cardWidth, cardHeight * aspect);
      background.scale.set(cardWidth, cardHeight, 1);
      image.scale.set(imageWidth, imageWidth / aspect, 1);
    });
  }

  function draw(lens: number, place: (frame: Group, index: number, copy: number) => void) {
    for (const { frame, index, copy } of cards) place(frame, index, copy);
    screenMaterial.uniforms.lens.value = lens;
    renderer.setRenderTarget(target);
    renderer.render(stripScene, stripCamera);
    renderer.setRenderTarget(null);
    renderer.render(screenScene, screenCamera);
    if (shaderFailed) throw new Error('Could not render the carousel shader.');
  }

  function dispose() {
    canvas.removeEventListener('webglcontextlost', onFailure);
    canvas.remove();
    stripScene.clear();
    screenScene.clear();
    tileGeometry.dispose();
    backplate.dispose();
    artwork.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
    screenGeometry.dispose();
    screenMaterial.dispose();
    target.dispose();
    renderer.dispose();
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
  }

  return { resize, draw, dispose };
}
