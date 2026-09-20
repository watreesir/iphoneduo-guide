/* Duo Studio integration. Rendering modules and scene provenance: SOURCES.md. */
(() => {
  const channel = 'duo-reference-viewer';
  const report = (type, detail = {}) =>
    parent.postMessage({ channel, type, ...detail }, location.origin);
  const labels = [
    'PT_SliderLanding',
    'PT_Landscape',
    'PT_Portrait',
    'PT_Closed',
    'PT_Laptop',
    'PT_Tent',
    'PT_Durability',
  ];
  let scene;
  let lib;
  let selected = 0;
  let fold = 1 / 3;
  let disposed = false;
  let textures = null;
  let continuous = 0;
  const screens = [];
  const requestFrame = () => lib?.instance().tryRequestAnimationFrame();
  const weights = (value) => {
    const lower = value <= 1 / 3;
    const t = lower ? value * 3 : (value - 1 / 3) * 1.5;
    return [
      { label: lower ? 'PT_SliderClosed' : 'PT_SliderLanding', weight: 1 - t },
      { label: lower ? 'PT_SliderLanding' : 'PT_SliderOpen', weight: t },
    ];
  };
  function setFold(value, pointer = true) {
    if (!scene || !Number.isFinite(value)) return;
    fold = Math.max(0, Math.min(1, value));
    scene.hinge.sliderIsActive = true;
    scene.hinge.sliderProgress = fold;
    scene.hinge.sliderPointer = pointer;
    scene.ptWeights.setWeightTargets(weights(fold));
    requestFrame();
  }
  function setView(index) {
    if (!scene || !Number.isInteger(index) || index < 0 || index > 6) return;
    selected = index;
    scene.mainWeights.mixSpring.targetValue = 1;
    scene.hinge.sliderIsActive = index === 0;
    scene.ptWeights.setWeightTargets([{ label: labels[index], weight: 1 }]);
    if (index === 0) setFold(fold);
    requestFrame();
  }
  function setFree(free) {
    if (!scene) return;
    if (!free) return setView(selected);
    const camera = scene.getComponentByName('camera_360:InteractiveCamera');
    const open = scene.hinge.position > 0.6;
    const side =
      selected === 6 ? 'backRight' : selected === 5 ? 'frontLeft' : 'front';
    scene.hinge.sliderIsActive = false;
    camera.data.angles = open ? 'uKtkkwyBlvwChQg' : 'aPrkGWufFevjiao';
    scene.states.set('angles', '');
    scene.states.set('angles', side + (open ? '_Open' : ''));
    scene.mainWeights.mixSpring.targetValue = 0;
    requestFrame();
  }
  function refresh() {
    if (textures) {
      textures.inner.needsUpdate = true;
      textures.outer.needsUpdate = true;
    }
    requestFrame();
  }
  function setPlaying(playing) {
    cancelAnimationFrame(continuous);
    continuous = 0;
    if (!playing || document.hidden || disposed) return;
    const tick = () => {
      refresh();
      continuous = requestAnimationFrame(tick);
    };
    tick();
  }
  function setScreens(canvases) {
    if (!lib) return;
    if (
      textures?.inner.image === canvases?.inner &&
      textures?.outer.image === canvases?.outer
    ) {
      refresh();
      return;
    }
    textures?.inner.dispose();
    textures?.outer.dispose();
    textures = canvases
      ? {
          inner: new lib.THREE.CanvasTexture(canvases.inner),
          outer: new lib.THREE.CanvasTexture(canvases.outer),
        }
      : null;
    if (textures)
      for (const texture of Object.values(textures)) {
        texture.colorSpace = lib.THREE.SRGBColorSpace;
        texture.flipY = true;
        texture.generateMipmaps = true;
        texture.anisotropy = 4;
      }
    refresh();
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    setPlaying(false);
    textures?.inner.dispose();
    textures?.outer.dispose();
    scene?.destroy();
    scene = null;
  }
  async function init() {
    const req = window.duoModules;
    lib = req('YEMv/39/pw6MbIjSlRSe');
    window.Lotus = lib;
    lib.Lotus.settings.dprTest = () => Math.min(devicePixelRatio, 2);
    const chunks = {
      DetailChunk: 'rPr0FRAY05W5smljnBUZ',
      Wallpaper: 'iQR0xhrLkcgDNKF/CrlT',
      Wipe: '3KWH7xpHANxtsy7reUMs',
    };
    const scripts = {
      AnimationScrubber: 'kjH2WT2JtSgZLYUFj9jM',
      CameraMixerOffset: 'OJhHH5Nrn5Av8/a7vghL',
      FadeThroughBlack: 'QEikGNFzm1WGbKgdoGe8',
      Hinge: 'a6KkYNc7ItI2tZbDpVEF',
      StencilMasking: 'Xci3QsCa8MxXYXf24Gwn',
      WallpaperRenderer: '2g0qWaU7yu+645nbbw9b',
    };
    const OriginalWipe = req(chunks.Wipe).Wipe;
    class StudioWipe extends OriginalWipe {
      constructor(options) {
        super(options);
        const material = options.material;
        const render = material.onBeforeRender;
        const side = /outer/i.test(material.name) ? 'outer' : 'inner';
        screens.push({ material, side });
        material.onBeforeRender = function (...args) {
          if (!textures) return render.apply(this, args);
          const previous = this.emissiveMapTarget;
          const framing = this.uniforms.enableFraming.value;
          this.emissiveMapTarget = textures[side];
          this.uniforms.enableFraming.value = false;
          try {
            return render.apply(this, args);
          } finally {
            this.emissiveMapTarget = previous;
            this.uniforms.enableFraming.value = framing;
          }
        };
      }
    }
    class StudioScene extends lib.CustomScene {
      init() {
        lib.Lotus.chunks.initialize(
          Object.fromEntries(
            Object.entries(chunks).map(([name, id]) => [
              name,
              name === 'Wipe' ? StudioWipe : req(id)[name],
            ])
          )
        );
        lib.Lotus.scripts.initialize(
          Object.fromEntries(
            Object.entries(scripts).map(([name, id]) => [name, req(id)[name]])
          )
        );
        super.init();
      }
      create() {
        super.create();
        this.mainWeights = this.getComponentsByName(
          'weights_main'
        )[0].scripts.get('VariantWeightsMixer');
        this.ptWeights =
          this.getComponentsByName('weights_pt')[0].scripts.get(
            'VariantWeights'
          );
        this.hinge = this.getComponentByName('YvVAegQhHvoGyyp:Hinge');
        this.hinge.simulator.on('simulationUpdate', ({ position }) => {
          if (!this.hinge.sliderIsActive || this.hinge.sliderPointer) return;
          fold = Math.max(0, Math.min(1, position));
          this.ptWeights.setWeightTargets(weights(fold));
          report('fold', { value: fold });
        });
      }
    }
    const small = new URLSearchParams(location.search).get('small') === '1';
    scene = await lib.instance().loadScene({
      src: new URL(
        `assets/scenes/iPhoneDuo_US_${small ? 'S' : 'L'}_avif.lsd`,
        location.href
      ).href,
      element: document.getElementById('render'),
      SceneClass: StudioScene,
      assetsPath: new URL('assets', location.href).href,
    });
    if (disposed) {
      scene.destroy();
      return;
    }
    window.duoViewer = {
      setView,
      setFold,
      setFree,
      setScreens,
      setPlaying,
      refresh,
      dispose,
      getCanvas: () => document.querySelector('canvas'),
      getState: () => ({ selected, fold, hinge: scene.hinge.position }),
    };
    setView(0);
    document
      .querySelector('canvas')
      .addEventListener('webglcontextlost', () => report('error'));
    report('ready');
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) setPlaying(false);
    else refresh();
  });
  window.addEventListener('pagehide', dispose);
  window.addEventListener('keydown', (event) => {
    if (
      ['Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(
        event.key
      )
    ) {
      event.preventDefault();
      report('key', { key: event.key });
    }
  });
  init().catch((error) => {
    console.error('Duo Studio viewer:', error);
    report('error');
  });
})();
