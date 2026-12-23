'use client';

import { sceneBackground } from './scene-background';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from '@react-three/drei';
import { type ComponentRef, useEffect, useMemo, useRef } from 'react';
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  Euler,
  type Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Quaternion,
  SRGBColorSpace,
  Vector3,
} from 'three';
import { DuoModel } from './duo-model';
import type { ScreenCanvases } from './use-screen-capture';

const RAD = Math.PI / 180;
const FOV = 30;
const BACKGROUND = sceneBackground('#ffffff', '#ece8e0');

interface Pose {
  /** Hinge opening in degrees; the first pose follows the slider instead. */
  angle?: number;
  yaw: number;
  pitch: number;
  roll: number;
  /** Which face the pose presents before yaw, pitch and roll are applied. */
  face: 'follow' | 'inner' | 'outer' | 'back';
  /** World size the camera frames, in model units. */
  frame: readonly [number, number];
}

// Same order as `poses` in reference-showcase.tsx.
const POSES: readonly Pose[] = [
  { yaw: 0, pitch: 3, roll: 0, face: 'follow', frame: [8.6, 7.2] },
  {
    angle: 152,
    yaw: 16,
    pitch: 5,
    roll: 0,
    face: 'inner',
    frame: [10, 7.4],
  },
  { angle: 180, yaw: -7, pitch: 4, roll: 90, face: 'inner', frame: [6.6, 9.2] },
  { angle: 0, yaw: 20, pitch: 4, roll: 0, face: 'outer', frame: [5.4, 7.2] },
  {
    angle: 112,
    yaw: -20,
    pitch: -30,
    roll: 90,
    face: 'inner',
    frame: [8.2, 7.2],
  },
  {
    angle: 58,
    yaw: 24,
    pitch: -20,
    roll: -90,
    face: 'outer',
    frame: [8.2, 6.6],
  },
  { angle: 128, yaw: -14, pitch: 5, roll: 0, face: 'back', frame: [8.4, 7.4] },
];

function faceTurn(face: Pose['face'], angle: number) {
  if (face === 'follow') return 90 - angle / 2 + 2;
  if (face === 'outer') return 90 + angle / 2;
  return face === 'back' ? 180 : 0;
}

export interface OwnSceneProps {
  view: number;
  fold: number;
  free: boolean;
  playing: boolean;
  screens: ScreenCanvases;
  mediaVersion?: string;
  reducedMotion: boolean;
  onReady: (canvas: HTMLCanvasElement) => void;
  onFailure: () => void;
  onHinge: (value: number) => void;
}

function World(props: OwnSceneProps) {
  const { view, fold, free, playing, screens, reducedMotion } = props;
  const { camera, gl, size, invalidate } = useThree();
  const phone = useRef<Group>(null);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const placed = useRef(false);
  const pose = POSES[view] ?? POSES[0];
  const angle = pose.angle ?? fold * 180;
  const hinge = useRef(angle);
  const scratch = useMemo(
    () => ({
      turn: new Quaternion(),
      base: new Quaternion(),
      euler: new Euler(),
      eye: new Vector3(),
      origin: new Vector3(),
    }),
    []
  );

  const textures = useMemo(() => {
    const make = (canvas: HTMLCanvasElement) => {
      const texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      texture.minFilter = LinearMipmapLinearFilter;
      texture.magFilter = LinearFilter;
      texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      texture.center.set(0.5, 0.5);
      return texture;
    };
    return { inner: make(screens.inner), outer: make(screens.outer) };
  }, [screens, gl]);
  useEffect(
    () => () => {
      textures.inner.dispose();
      textures.outer.dispose();
    },
    [textures]
  );
  useEffect(() => {
    // Screen content is drawn for a counter-clockwise turn. The tent rests the
    // other way up, on its edges with the hinge on top.
    textures.outer.rotation = pose.roll < 0 ? Math.PI : 0;
    textures.inner.needsUpdate = true;
    textures.outer.needsUpdate = true;
    invalidate();
  }, [textures, pose, props.mediaVersion, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      props.onFailure();
    };
    canvas.addEventListener('webglcontextlost', lost);
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => props.onReady(canvas));
    });
    return () => {
      canvas.removeEventListener('webglcontextlost', lost);
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [gl, props.onReady, props.onFailure]);

  useFrame((_, delta) => {
    if (playing) {
      textures.inner.needsUpdate = true;
      textures.outer.needsUpdate = true;
    }
    const step = Math.min(delta, 0.05);
    const settle = placed.current && !reducedMotion;
    const rate = settle ? 1 - Math.exp(-step * 7) : 1;
    // Same damping as DuoModel, so the body turns in step with its hinge.
    hinge.current = settle
      ? MathUtils.damp(hinge.current, angle, 10, step)
      : angle;
    if (Math.abs(hinge.current - angle) < 0.02) hinge.current = angle;
    props.onHinge(hinge.current / 180);

    scratch.turn.setFromEuler(
      scratch.euler.set(
        pose.pitch * RAD,
        pose.yaw * RAD,
        pose.roll * RAD,
        'YXZ'
      )
    );
    scratch.base.setFromEuler(
      scratch.euler.set(0, faceTurn(pose.face, hinge.current) * RAD, 0, 'XYZ')
    );
    scratch.turn.multiply(scratch.base);

    let moving = hinge.current !== angle;
    if (phone.current) {
      phone.current.quaternion.slerp(scratch.turn, rate);
      moving ||= phone.current.quaternion.angleTo(scratch.turn) > 0.001;
    }
    if (!free) {
      const aspect = Math.max(size.width, 1) / Math.max(size.height, 1);
      const tangent = Math.tan((FOV * RAD) / 2);
      const [width, height] = pose.frame;
      scratch.eye.set(
        0,
        0,
        Math.max(height / 2 / tangent, width / 2 / (tangent * aspect)) + 1.5
      );
      camera.position.lerp(scratch.eye, rate);
      camera.lookAt(scratch.origin);
      moving ||= camera.position.distanceTo(scratch.eye) > 0.002;
    }
    placed.current = true;
    if (moving) invalidate();
  }, -20);

  return (
    <>
      <color attach="background" args={[BACKGROUND]} />
      <ambientLight intensity={0.8} />
      <spotLight
        position={[-7, 12, 8]}
        angle={0.65}
        penumbra={1}
        intensity={140}
      />
      <directionalLight position={[-4, 1, 5]} intensity={1.3} />
      <Environment frames={1} resolution={256} environmentIntensity={0.85}>
        <color attach="background" args={['#444746']} />
        <Lightformer
          intensity={4}
          scale={[8, 5]}
          position={[-5, 7, 4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          intensity={3}
          scale={[2, 10]}
          position={[-8, 0, -2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          intensity={5}
          scale={[1.5, 12]}
          position={[7, 1, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          intensity={2}
          scale={[12, 2]}
          position={[0, -4, 5]}
          target={[0, 0, 0]}
        />
      </Environment>
      <group ref={phone}>
        <DuoModel
          angle={angle}
          color="white"
          innerTexture={textures.inner}
          outerTexture={textures.outer}
          interactive={false}
          logo={false}
          reducedMotion={reducedMotion}
        />
      </group>
      <ContactShadows
        position={[0, -3.9, 0]}
        opacity={0.22}
        scale={20}
        blur={2.6}
        far={9}
        resolution={256}
        color="#1c1a17"
      />
      <OrbitControls
        ref={controls}
        enabled={free}
        enablePan={false}
        dampingFactor={0.08}
        minDistance={8}
        maxDistance={34}
        rotateSpeed={0.65}
        zoomSpeed={0.65}
      />
    </>
  );
}

export function OwnScene(props: OwnSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 18], fov: FOV, near: 2, far: 60 }}
      dpr={[1, 2]}
      frameloop={props.playing ? 'always' : 'demand'}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        // Film export copies this canvas after each frame.
        preserveDrawingBuffer: true,
        toneMapping: ACESFilmicToneMapping,
      }}
    >
      <World {...props} />
    </Canvas>
  );
}
