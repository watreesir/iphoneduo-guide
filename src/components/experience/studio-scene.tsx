'use client';

import { sceneBackground } from './scene-background';
import { useText } from '@/lib/guide/locales/provider';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from '@react-three/drei';
import {
  type ComponentRef,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  type Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  SRGBColorSpace,
  Spherical,
  Vector3,
} from 'three';
import type { Language } from '@/lib/guide/site';
import { DuoModel } from './duo-model';
import { PhoneOS } from './phone-os';
import type { PhoneSystem } from './phone-system';
import { createScreenTexture } from './screen-textures';
import type { FilmPose } from './film-timeline';
import type { ScreenCanvases } from './use-screen-capture';

export type StudioScene = 'studio' | 'gallery' | 'night';
export type StudioView = 'hero' | 'back' | 'detail';
export type SceneProps = {
  angle: number;
  cinema?: FilmPose;
  playing?: boolean;
  mediaVersion?: string;
  color: 'white' | 'night';
  scene: StudioScene;
  system: PhoneSystem;
  screens: ScreenCanvases | null;
  locale: Language;
  view: StudioView;
  viewKey: number;
  resting: boolean;
  autoRotate: boolean;
  reducedMotion: boolean;
  active: boolean;
  onReady: (capture: () => string) => void;
  onFailure: () => void;
  onAngleChange: (angle: number) => void;
};

const rooms = {
  studio: {
    background: sceneBackground('#f5f5f7', '#ece8e0'),
    key: '#ffffff',
    fill: '#e6eef8',
    rim: '#fff9f0',
  },
  gallery: {
    background: sceneBackground('#f8f4ed', '#f1e3cf'),
    key: '#fff0d9',
    fill: '#e4edf0',
    rim: '#ffe3b7',
  },
  night: {
    background: sceneBackground('#111c25', '#211f1b'),
    key: '#d6e6f7',
    fill: '#83d6ea',
    rim: '#ffcc98',
  },
};

function World(props: SceneProps) {
  const { angle, color, scene, system, screens, locale, reducedMotion } = props;
  const { camera, size, invalidate, gl, scene: worldScene } = useThree();
  const phone = useRef<Group>(null);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const movingCamera = useRef(true);
  const cameraPlaced = useRef(false);
  const currentFold = useRef(angle);
  const spherical = useMemo(() => new Spherical(), []);
  const destination = useRef(new Spherical());
  const t = useText();
  const target = useRef(new Vector3());
  const room = rooms[scene];
  const textures = useMemo(() => {
    if (screens) {
      const inner = new CanvasTexture(screens.inner);
      const outer = new CanvasTexture(screens.outer);
      for (const texture of [inner, outer]) {
        texture.colorSpace = SRGBColorSpace;
        texture.minFilter = LinearMipmapLinearFilter;
        texture.magFilter = LinearFilter;
        texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
        texture.generateMipmaps = true;
      }
      return { inner, outer };
    }
    const options = {
      app: 'home' as const,
      text: t,
      locale,
      page: 0,
      note: '',
      photo: 0,
    };
    return {
      inner: createScreenTexture({ ...options, outer: false }),
      outer: createScreenTexture({ ...options, outer: true }),
    };
  }, [screens, locale, gl, t]);

  useEffect(() => {
    textures.inner.needsUpdate = true;
    textures.outer.needsUpdate = true;
    invalidate();
  }, [textures, props.mediaVersion, invalidate]);

  useEffect(
    () => () => {
      textures.inner.dispose();
      textures.outer.dispose();
    },
    [textures]
  );
  useLayoutEffect(() => {
    const aspect = Math.max(size.width, 1) / Math.max(size.height, 1);
    const tangent = Math.tan(MathUtils.degToRad(36) / 2);
    // Follow the projected folding width so the outer display stays readable.
    const projectedWidth = props.cinema
      ? 9.1
      : 4.3 + 3.93 * Math.sin((angle * Math.PI) / 360);
    const distance = Math.max(
      ((props.cinema ? 8.8 : 5.89) * 0.5 * 1.16) / tangent,
      (projectedWidth * 0.5 * 1.16) / (tangent * aspect)
    );
    const position = new Vector3(
      props.view === 'detail' ? 0.65 : 0,
      props.view === 'detail' ? 0.55 : 0.2,
      props.view === 'back'
        ? -distance
        : props.view === 'detail'
          ? distance * 0.8
          : distance
    );
    destination.current.setFromVector3(position);
    target.current.set(0, props.view === 'detail' ? 0.35 : 0, 0);
    if (!cameraPlaced.current) {
      camera.position.copy(position).add(target.current);
      camera.lookAt(target.current);
      controls.current?.target.copy(target.current);
      controls.current?.update();
      cameraPlaced.current = true;
      movingCamera.current = false;
    } else {
      movingCamera.current = true;
    }
    invalidate();
  }, [
    angle,
    Boolean(props.cinema),
    size.width,
    size.height,
    props.view,
    props.viewKey,
    camera,
    invalidate,
  ]);

  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      props.onFailure();
    };
    canvas.addEventListener('webglcontextlost', lost);
    let frame2 = 0;
    const frame = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() =>
        props.onReady(() => {
          invalidate();
          gl.render(worldScene, camera);
          return canvas.toDataURL('image/png');
        })
      );
    });
    return () => {
      canvas.removeEventListener('webglcontextlost', lost);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(frame2);
    };
  }, [gl, camera, worldScene, props.onReady, props.onFailure, invalidate]);

  useFrame((_, delta) => {
    const rate = reducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 7);
    let changing = false;
    if (props.cinema) {
      textures.inner.needsUpdate = true;
      textures.outer.needsUpdate = true;
    }
    if (phone.current) {
      currentFold.current = MathUtils.lerp(currentFold.current, angle, rate);
      const rotY =
        ((1 - currentFold.current / 180) * Math.PI) / 2 +
        0.04 +
        (props.cinema?.turn ?? 0);
      const rotX = props.cinema?.tilt ?? (props.resting ? 0 : 0.03);
      const rotZ = props.cinema?.roll ?? 0;
      const y = props.resting ? -0.57 : 0.18;
      const group = phone.current;
      group.rotation.x = MathUtils.lerp(group.rotation.x, rotX, rate);
      group.rotation.y = rotY;
      group.rotation.z = MathUtils.lerp(group.rotation.z, rotZ, rate);
      group.position.y = MathUtils.lerp(group.position.y, y, rate);
      changing =
        Math.abs(currentFold.current - angle) > 0.001 ||
        Math.abs(group.position.y - y) > 0.001 ||
        Math.abs(group.rotation.x - rotX) > 0.001 ||
        Math.abs(group.rotation.z - rotZ) > 0.001;
    }
    if (movingCamera.current && controls.current) {
      const control = controls.current;
      spherical.setFromVector3(camera.position.clone().sub(control.target));
      const desired = destination.current;
      let thetaDelta = desired.theta - spherical.theta;
      thetaDelta = Math.atan2(Math.sin(thetaDelta), Math.cos(thetaDelta));
      spherical.theta += thetaDelta * rate;
      spherical.phi = MathUtils.lerp(spherical.phi, desired.phi, rate);
      spherical.radius = MathUtils.lerp(spherical.radius, desired.radius, rate);
      control.target.lerp(target.current, rate);
      camera.position.setFromSpherical(spherical).add(control.target);
      control.update();
      movingCamera.current =
        Math.abs(thetaDelta) +
          Math.abs(spherical.radius - desired.radius) +
          control.target.distanceTo(target.current) >
        0.002;
      changing ||= movingCamera.current;
    }
    // Update the same matrices before Drei's DOM projection and WebGL render.
    // Negative priority preserves R3F's renderer while ordering the simulation.
    camera.updateMatrixWorld();
    phone.current?.updateWorldMatrix(true, true);
    if (changing || props.autoRotate) invalidate();
  }, -20);

  return (
    <>
      <color attach="background" args={[room.background]} />
      <fog attach="fog" args={[room.background, 23, 48]} />
      <ambientLight intensity={scene === 'night' ? 0.35 : 0.8} />
      <spotLight
        position={[-7, 12, 8]}
        angle={0.65}
        penumbra={1}
        intensity={140}
        color={room.key}
      />
      <spotLight
        position={[8, 7, -3]}
        angle={0.7}
        penumbra={1}
        intensity={100}
        color={room.rim}
      />
      <directionalLight
        position={[-4, 1, 5]}
        intensity={1.3}
        color={room.fill}
      />
      <Environment
        key={scene}
        frames={1}
        resolution={512}
        environmentIntensity={0.85}
      >
        <color attach="background" args={['#444746']} />
        <Lightformer
          form="rect"
          intensity={4}
          color={room.key}
          scale={[8, 5]}
          position={[-5, 7, 4]}
          rotation={[Math.PI / 4, 0, 0]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3}
          color={room.fill}
          scale={[2, 10]}
          position={[-8, 0, -2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={5}
          color={room.rim}
          scale={[1.5, 12]}
          position={[7, 1, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#ffffff"
          scale={[12, 2]}
          position={[0, -4, 5]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2}
          color={room.key}
          scale={[6, 6]}
          position={[0, 3, -10]}
          target={[0, 0, 0]}
        />
      </Environment>
      <group ref={phone}>
        <DuoModel
          angle={angle}
          color={color}
          innerTexture={textures.inner}
          outerTexture={textures.outer}
          innerContent={
            props.cinema
              ? undefined
              : (active) => (
                  <PhoneOS system={system} active={active && props.active} />
                )
          }
          outerContent={
            props.cinema
              ? undefined
              : (active) => (
                  <PhoneOS
                    system={system}
                    outer
                    active={active && props.active}
                  />
                )
          }
          interactive={props.active && !props.cinema}
          reducedMotion={reducedMotion}
          onAngleChange={props.onAngleChange}
          onPower={system.toggleSleep}
        />
      </group>
      <ContactShadows
        position={[0, -3.505, 0]}
        opacity={scene === 'night' ? 0.56 : 0.26}
        scale={24}
        blur={2.5}
        far={10}
        resolution={512}
        color="#080e10"
        frames={Infinity}
      />
      <OrbitControls
        ref={controls}
        makeDefault
        enabled={!props.playing}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={6.5}
        maxDistance={28}
        minPolarAngle={0.16}
        maxPolarAngle={Math.PI * 0.87}
        rotateSpeed={0.65}
        zoomSpeed={0.65}
        autoRotate={props.autoRotate}
        autoRotateSpeed={0.65}
        onStart={() => {
          movingCamera.current = false;
        }}
      />
    </>
  );
}

export function StudioSceneCanvas(props: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.2, 11], fov: 36, near: 0.1, far: 150 }}
      dpr={[1, 1.75]}
      frameloop={
        props.active
          ? props.cinema && props.playing
            ? 'always'
            : 'demand'
          : 'never'
      }
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
        toneMapping: ACESFilmicToneMapping,
      }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.05;
      }}
      fallback={<span />}
    >
      <World {...props} />
    </Canvas>
  );
}
