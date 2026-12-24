'use client';

import { type ThreeEvent, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import {
  type ReactNode,
  type SyntheticEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import {
  type ScreenCorners,
  screenProjectionMatrix,
} from './screen-projection';

type Surface = 'inner' | 'outer';
type ScreenContent = ReactNode | ((visible: boolean) => ReactNode);

export interface DuoModelProps {
  angle: number;
  color: 'white' | 'night';
  innerTexture: THREE.Texture;
  outerTexture: THREE.Texture;
  innerContent?: ScreenContent;
  outerContent?: ScreenContent;
  interactive?: boolean;
  /** Draws the maker's logo on the rear glass. */
  logo?: boolean;
  reducedMotion?: boolean;
  onPower?: () => void;
  onScreenTap?: (surface: Surface, uv: { x: number; y: number }) => void;
  onAngleChange?: (angle: number) => void;
}

// Dimensions use 20 mm per unit. The fold is a visual reconstruction,
// with a continuous developable display rather than two textured planes.
const HALF_WIDTH = 4.115;
const HEIGHT = 5.89;
const DEPTH = 0.26;
const BEND_HALF = 0.0225 * (Math.PI / 2);
const PANEL_WIDTH = HALF_WIDTH - BEND_HALF;
const SCREEN_HALF = HALF_WIDTH - 0.11;
const SCREEN_HEIGHT = HEIGHT - 0.22;

function roundedShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function panelShape(inset = 0) {
  const shape = new THREE.Shape();
  const x0 = inset;
  const x1 = PANEL_WIDTH - inset;
  const bottom = -HEIGHT / 2 + inset;
  const top = HEIGHT / 2 - inset;
  const inner = 0.035;
  const outer = Math.max(0.06, 0.58 - inset);
  shape.moveTo(x0 + inner, bottom);
  shape.lineTo(x1 - outer, bottom);
  shape.quadraticCurveTo(x1, bottom, x1, bottom + outer);
  shape.lineTo(x1, top - outer);
  shape.quadraticCurveTo(x1, top, x1 - outer, top);
  shape.lineTo(x0 + inner, top);
  shape.quadraticCurveTo(x0, top, x0, top - inner);
  shape.lineTo(x0, bottom + inner);
  shape.quadraticCurveTo(x0, bottom, x0 + inner, bottom);
  return shape;
}

function plane(width: number, height: number, radius: number) {
  const geometry = new THREE.ShapeGeometry(
    roundedShape(width, height, radius),
    20
  );
  const positions = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let index = 0; index < positions.count; index += 1) {
    uv.setXY(
      index,
      positions.getX(index) / width + 0.5,
      positions.getY(index) / height + 0.5
    );
  }
  return geometry;
}

function solid(
  width: number,
  height: number,
  radius: number,
  depth: number,
  bevel = 0.01
) {
  const geometry = new THREE.ExtrudeGeometry(
    roundedShape(width, height, radius),
    {
      depth: depth - bevel * 2,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 8,
      curveSegments: 40,
      steps: 1,
    }
  );
  geometry.translate(0, 0, -depth / 2 + bevel);
  return geometry;
}

function makeDisplay(
  halfWidth = SCREEN_HALF,
  height = SCREEN_HEIGHT,
  cornerRadius = 0.515,
  surfaceOffset = 0.017
) {
  const columns: number[] = [];
  for (let column = 0; column <= 54; column += 1) {
    const progress = 1 - Math.cos((column / 54) * (Math.PI / 2));
    columns.push(-halfWidth + (halfWidth - BEND_HALF) * progress);
  }
  // This band is only 1.4 mm wide. Eight curved segments keep its maximum
  // closed-state chord error below 0.01 mm without subpixel sliver triangles.
  for (let column = 1; column <= 8; column += 1) {
    columns.push(-BEND_HALF + (2 * BEND_HALF * column) / 8);
  }
  for (let column = 1; column <= 54; column += 1) {
    const progress = Math.sin((column / 54) * (Math.PI / 2));
    columns.push(BEND_HALF + (halfWidth - BEND_HALF) * progress);
  }
  const rows = 24;
  const count = columns.length * (rows + 1);
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const indices: number[] = [];
  for (let column = 0; column < columns.length; column += 1) {
    const x = columns[column];
    const radius = cornerRadius;
    const corner = Math.max(0, Math.abs(x) - (halfWidth - radius));
    const yLimit =
      height / 2 -
      radius +
      Math.sqrt(Math.max(0, radius * radius - corner * corner));
    for (let row = 0; row <= rows; row += 1) {
      const index = column * (rows + 1) + row;
      const y = -yLimit + (2 * yLimit * row) / rows;
      position[index * 3] = x;
      position[index * 3 + 1] = y;
      position[index * 3 + 2] = surfaceOffset;
      normal[index * 3 + 2] = 1;
      uv[index * 2] = x / (halfWidth * 2) + 0.5;
      uv[index * 2 + 1] = y / height + 0.5;
      if (column < columns.length - 1 && row < rows) {
        const next = index + rows + 1;
        indices.push(index, next, index + 1, next, next + 1, index + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(position, 3).setUsage(THREE.DynamicDrawUsage)
  );
  geometry.setAttribute(
    'normal',
    new THREE.BufferAttribute(normal, 3).setUsage(THREE.DynamicDrawUsage)
  );
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 7);
  return { geometry, columns, rows, surfaceOffset };
}

function foldDisplay(
  display: ReturnType<typeof makeDisplay>,
  fold: number,
  anchorX: number,
  anchorZ: number
) {
  const positions = display.geometry.getAttribute('position');
  const normals = display.geometry.getAttribute('normal');
  const radius = fold > 0.00001 ? BEND_HALF / fold : 1;
  for (let column = 0; column < display.columns.length; column += 1) {
    const s = display.columns[column];
    const sign = Math.sign(s);
    const abs = Math.abs(s);
    const localFold = fold * Math.min(1, abs / BEND_HALF);
    const sin = Math.sin(localFold);
    const cos = Math.cos(localFold);
    let x = s;
    let z = 0;
    if (fold > 0.00001) {
      if (abs <= BEND_HALF) {
        x = sign * radius * sin;
        z = radius * (1 - cos);
      } else {
        x = sign * (anchorX + (abs - BEND_HALF) * cos);
        z = anchorZ + (abs - BEND_HALF) * sin;
      }
    }
    // The display sits above the frame, with analytic normals across its bend.
    const nx = -sign * sin;
    for (let row = 0; row <= display.rows; row += 1) {
      const index = column * (display.rows + 1) + row;
      positions.setX(index, x + nx * display.surfaceOffset);
      positions.setZ(index, z + cos * display.surfaceOffset);
      normals.setXYZ(index, nx, 0, cos);
    }
  }
  positions.needsUpdate = true;
  normals.needsUpdate = true;
}

function appleMark() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.22);
  shape.bezierCurveTo(-0.13, 0.32, -0.31, 0.23, -0.31, 0.02);
  shape.bezierCurveTo(-0.31, -0.19, -0.16, -0.37, -0.06, -0.29);
  shape.bezierCurveTo(0, -0.25, 0.04, -0.25, 0.11, -0.29);
  shape.bezierCurveTo(0.19, -0.34, 0.3, -0.15, 0.31, -0.07);
  shape.bezierCurveTo(0.16, -0.04, 0.15, 0.12, 0.29, 0.18);
  shape.bezierCurveTo(0.21, 0.3, 0.09, 0.3, 0, 0.22);
  const leaf = new THREE.Shape();
  leaf.moveTo(-0.015, 0.3);
  leaf.bezierCurveTo(-0.02, 0.43, 0.08, 0.49, 0.18, 0.5);
  leaf.bezierCurveTo(0.2, 0.39, 0.1, 0.28, -0.015, 0.3);
  return new THREE.ShapeGeometry([shape, leaf], 18);
}

const LENS_FRONT = 0.12;

function CameraLens({ x, y, night }: { x: number; y: number; night: boolean }) {
  const ring = night ? '#77828a' : '#e6e1d8';
  return (
    <group position={[x, y, -0.33]} rotation={[0, Math.PI, 0]}>
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.436, 0.446, LENS_FRONT * 2, 96]} />
        <meshStandardMaterial color={ring} metalness={1} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, LENS_FRONT]}>
        <torusGeometry args={[0.404, 0.034, 16, 96]} />
        <meshStandardMaterial color={ring} metalness={1} roughness={0.12} />
      </mesh>
      <mesh position={[0, 0, LENS_FRONT + 0.004]}>
        <circleGeometry args={[0.375, 96]} />
        <meshPhysicalMaterial
          color="#050607"
          metalness={0.2}
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.02}
        />
      </mesh>
      {/* Barrel rings under the glass, darker towards the middle. */}
      {[
        [0.3, 0.312, '#17181a', 0.4],
        [0.225, 0.29, '#090a0c', 0.3],
        [0.2, 0.21, '#22252a', 0.3],
      ].map(([inner, outer, color, roughness], index) => (
        <mesh
          key={String(color)}
          position={[0, 0, LENS_FRONT + 0.006 + index * 0.001]}
        >
          <ringGeometry args={[Number(inner), Number(outer), 72]} />
          <meshStandardMaterial
            color={String(color)}
            metalness={0.8}
            roughness={Number(roughness)}
          />
        </mesh>
      ))}
      <mesh position={[0, 0, LENS_FRONT + 0.01]}>
        <circleGeometry args={[0.2, 64]} />
        <meshPhysicalMaterial
          color="#0d1526"
          metalness={0.6}
          roughness={0.12}
          clearcoat={1}
        />
      </mesh>
      <mesh position={[0, 0, LENS_FRONT + 0.011]}>
        <circleGeometry args={[0.085, 48]} />
        <meshBasicMaterial color="#020305" />
      </mesh>
      {/* Coating reflections of two softboxes. */}
      <mesh
        position={[-0.1, 0.13, LENS_FRONT + 0.012]}
        rotation={[0, 0, 0.6]}
        scale={[1, 0.45, 1]}
      >
        <circleGeometry args={[0.055, 32]} />
        <meshBasicMaterial color="#a9c4ee" transparent opacity={0.34} />
      </mesh>
      <mesh position={[0.09, -0.12, LENS_FRONT + 0.012]}>
        <circleGeometry args={[0.022, 24]} />
        <meshBasicMaterial color="#c49be0" transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

function LiveScreen({
  children,
  surface,
  enabled,
  angle,
  currentAngle,
  device,
  width,
  height,
  onVisibilityChange,
}: {
  children: ScreenContent;
  surface: Surface;
  enabled: boolean;
  angle: number;
  currentAngle: { current: number };
  device: { current: THREE.Group | null };
  width: number;
  height: number;
  onVisibilityChange: (visible: boolean) => void;
}) {
  const anchor = useRef<THREE.Group>(null);
  const surfaceElement = useRef<HTMLDivElement>(null);
  const facing = useRef(false);
  const [frontVisible, setFrontVisible] = useState(false);
  const vectors = useMemo(
    () => ({
      normal: new THREE.Vector3(),
      point: new THREE.Vector3(),
      camera: new THREE.Vector3(),
      corner: new THREE.Vector3(),
      direction: new THREE.Vector3(),
      raycaster: new THREE.Raycaster(),
    }),
    []
  );
  const pixelWidth = surface === 'inner' ? 900 : 450;
  const pixelHeight = 630;
  const shown = enabled && frontVisible;

  useFrame(({ camera, size, invalidate }) => {
    camera.updateMatrixWorld();
    const settled = Math.abs(currentAngle.current - angle) < 0.06;
    const endpoint =
      surface === 'inner'
        ? currentAngle.current >= 179.5
        : currentAngle.current <= 0.5;
    let front = false;
    if (enabled && settled && endpoint && anchor.current) {
      anchor.current.updateWorldMatrix(true, false);
      vectors.point.setFromMatrixPosition(anchor.current.matrixWorld);
      vectors.normal
        .set(0, 0, 1)
        .transformDirection(anchor.current.matrixWorld);
      camera.getWorldPosition(vectors.camera);
      vectors.direction.subVectors(vectors.point, vectors.camera);
      const distance = vectors.direction.length();
      vectors.direction.normalize();
      front = -vectors.normal.dot(vectors.direction) > 0.15;
      if (front && device.current) {
        // The DOM origin stays fixed, so test actual device geometry each frame.
        // Stop just before the screen plane to exclude its own glass backing.
        vectors.raycaster.set(vectors.camera, vectors.direction);
        vectors.raycaster.far = Math.max(0, distance - 0.004);
        front =
          vectors.raycaster.intersectObject(device.current, true).length === 0;
      }
      if (front && surfaceElement.current) {
        const worldMatrix = anchor.current.matrixWorld;
        const project = (x: number, y: number) => {
          vectors.corner.set(x, y, 0).applyMatrix4(worldMatrix).project(camera);
          return {
            x: ((vectors.corner.x + 1) * size.width) / 2,
            y: ((1 - vectors.corner.y) * size.height) / 2,
          };
        };
        const corners: ScreenCorners = [
          project(-width / 2, height / 2),
          project(width / 2, height / 2),
          project(width / 2, -height / 2),
          project(-width / 2, -height / 2),
        ];
        const matrix = screenProjectionMatrix(corners, pixelWidth, pixelHeight);
        if (matrix) surfaceElement.current.style.transform = matrix;
        else front = false;
      }
    }
    if (front !== facing.current) {
      facing.current = front;
      setFrontVisible(front);
      invalidate();
    }
  }, -0.5);

  useEffect(() => {
    onVisibilityChange(shown);
    if (!shown && surfaceElement.current?.contains(document.activeElement)) {
      (document.activeElement as HTMLElement | null)?.blur();
    }
    return () => onVisibilityChange(false);
  }, [shown, onVisibilityChange]);

  const stopSceneEvent = (event: SyntheticEvent) => event.stopPropagation();
  const cameraHole =
    surface === 'outer'
      ? `radial-gradient(circle 10px at ${pixelWidth - (0.29 * pixelWidth) / width}px ${(0.28 * pixelHeight) / height}px, transparent 9px, #000 10px)`
      : undefined;

  return (
    <group ref={anchor}>
      <Html
        calculatePosition={() => [0, 0]}
        zIndexRange={[4, 3]}
        pointerEvents="none"
        wrapperClass={`duo-os-projection duo-os-projection--${surface}`}
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
      >
        <div
          ref={surfaceElement}
          data-duo-live-screen={surface}
          data-screen-interactive={shown}
          data-visible={shown}
          aria-hidden={!shown}
          inert={!shown}
          style={{
            width: pixelWidth,
            height: pixelHeight,
            position: 'absolute',
            top: 0,
            left: 0,
            transformOrigin: '0 0',
            overflow: 'hidden',
            borderRadius: 60,
            clipPath: 'inset(0 round 60px)',
            visibility: shown ? 'visible' : 'hidden',
            opacity: shown ? 1 : 0,
            pointerEvents: shown ? 'auto' : 'none',
            backfaceVisibility: 'hidden',
            touchAction: 'auto',
            cursor: 'auto',
            maskImage: cameraHole,
            WebkitMaskImage: cameraHole,
          }}
          onPointerDown={stopSceneEvent}
          onPointerMove={stopSceneEvent}
          onPointerUp={stopSceneEvent}
          onPointerCancel={stopSceneEvent}
          onClick={stopSceneEvent}
          onDoubleClick={stopSceneEvent}
          onWheel={stopSceneEvent}
          onKeyDown={stopSceneEvent}
          onKeyUp={stopSceneEvent}
        >
          {typeof children === 'function' ? children(shown) : children}
        </div>
      </Html>
    </group>
  );
}

export function DuoModel({
  angle,
  color,
  innerTexture,
  outerTexture,
  innerContent,
  outerContent,
  interactive = true,
  logo = true,
  reducedMotion = false,
  onPower,
  onScreenTap,
  onAngleChange,
}: DuoModelProps) {
  const moving = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const hinge = useRef<THREE.Mesh>(null);
  const screenMesh = useRef<THREE.Mesh>(null);
  const glassMesh = useRef<THREE.Mesh>(null);
  const bezelMesh = useRef<THREE.Mesh>(null);
  const innerLive = useRef(false);
  const outerLive = useRef(false);
  const setInnerLive = useCallback((visible: boolean) => {
    innerLive.current = visible;
  }, []);
  const setOuterLive = useCallback((visible: boolean) => {
    outerLive.current = visible;
  }, []);
  const currentAngle = useRef(angle);
  const lastAngle = useRef(Number.NaN);
  const night = color === 'night';
  const metal = night ? '#535e67' : '#d2ccc1';
  const rear = night ? '#303a45' : '#e6e2da';
  const geometries = useMemo(() => {
    const body = new THREE.ExtrudeGeometry(panelShape(0.035), {
      depth: DEPTH - 0.07,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 5,
      curveSegments: 40,
      steps: 1,
    });
    body.translate(0, 0, -DEPTH + 0.035);
    return {
      body,
      blackGlass: new THREE.ShapeGeometry(panelShape(0.058), 24),
      rearGlass: new THREE.ShapeGeometry(panelShape(0.049), 24),
      outer: plane(PANEL_WIDTH - 0.21, HEIGHT - 0.21, 0.525),
      bump: solid(3.1, 1.04, 0.5, 0.1, 0.045),
      sideButton: solid(0.085, 0.63, 0.04, 0.033),
      port: plane(0.44, 0.086, 0.04),
      mark: appleMark(),
      flatDisplay: plane(SCREEN_HALF * 2, SCREEN_HEIGHT, 0.515).translate(
        0,
        0,
        0.017
      ),
      flatGlass: plane(SCREEN_HALF * 2, SCREEN_HEIGHT, 0.515).translate(
        0,
        0,
        0.019
      ),
      flatBezel: plane(
        (HALF_WIDTH - 0.057) * 2,
        HEIGHT - 0.108,
        0.545
      ).translate(0, 0, 0.008),
    };
  }, []);
  const display = useMemo(makeDisplay, []);
  const glass = useMemo(
    () => makeDisplay(SCREEN_HALF, SCREEN_HEIGHT, 0.515, 0.019),
    []
  );
  const bezel = useMemo(
    () => makeDisplay(HALF_WIDTH - 0.057, HEIGHT - 0.108, 0.545, 0.008),
    []
  );

  useEffect(
    () => () => {
      for (const geometry of Object.values(geometries)) geometry.dispose();
      display.geometry.dispose();
      glass.geometry.dispose();
      bezel.geometry.dispose();
    },
    [geometries, display, glass, bezel]
  );

  useFrame((_, delta) => {
    const target = THREE.MathUtils.clamp(angle, 0, 180);
    currentAngle.current = reducedMotion
      ? target
      : THREE.MathUtils.damp(
          currentAngle.current,
          target,
          10,
          Math.min(delta, 0.05)
        );
    const endpointTolerance = target === 180 ? 0.15 : 0.015;
    if (Math.abs(currentAngle.current - target) < endpointTolerance)
      currentAngle.current = target;
    if (currentAngle.current === lastAngle.current) return;
    lastAngle.current = currentAngle.current;
    const fold = ((180 - currentAngle.current) / 180) * (Math.PI / 2);
    const radius = fold > 0.00001 ? BEND_HALF / fold : 1;
    const anchorX = fold > 0.00001 ? radius * Math.sin(fold) : BEND_HALF;
    const anchorZ = fold > 0.00001 ? radius * (1 - Math.cos(fold)) : 0;
    if (left.current && right.current && moving.current) {
      left.current.position.set(-anchorX, 0, anchorZ);
      left.current.rotation.y = fold;
      right.current.position.set(anchorX, 0, anchorZ);
      right.current.rotation.y = -fold;
      moving.current.position.z = -(
        anchorZ +
        (PANEL_WIDTH / 2) * Math.sin(fold)
      );
    }
    if (hinge.current) {
      hinge.current.position.z = -0.126 + anchorZ * 0.5;
      hinge.current.scale.x = Math.max(0.55, 1 - Math.sin(fold) * 0.45);
    }
    // A flat display needs no subpixel hinge strips. Planar topology avoids
    // rasterization seams on bright screens at the fully unfolded endpoint.
    if (screenMesh.current && glassMesh.current && bezelMesh.current) {
      const flat = fold === 0;
      screenMesh.current.geometry = flat
        ? geometries.flatDisplay
        : display.geometry;
      glassMesh.current.geometry = flat ? geometries.flatGlass : glass.geometry;
      bezelMesh.current.geometry = flat ? geometries.flatBezel : bezel.geometry;
    }
    if (fold !== 0) {
      foldDisplay(display, fold, anchorX, anchorZ);
      foldDisplay(glass, fold, anchorX, anchorZ);
      foldDisplay(bezel, fold, anchorX, anchorZ);
    }
    moving.current?.updateWorldMatrix(true, true);
  }, -10);

  const tap = (surface: Surface, event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (surface === 'inner' ? innerLive.current : outerLive.current) return;
    if (event.delta > 5 || !event.uv) return;
    onScreenTap?.(surface, { x: event.uv.x, y: event.uv.y });
  };
  const toggle = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta < 5) onAngleChange?.(angle < 90 ? 180 : 0);
  };
  const power = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta < 5) onPower?.();
  };

  return (
    <group ref={moving}>
      <mesh ref={hinge} castShadow>
        <cylinderGeometry args={[0.105, 0.105, HEIGHT - 0.095, 32]} />
        <meshPhysicalMaterial color={metal} metalness={1} roughness={0.22} />
      </mesh>
      {(['left', 'right'] as const).map((side) => (
        <group key={side} ref={side === 'left' ? left : right}>
          <group scale={[side === 'left' ? -1 : 1, 1, 1]}>
            <mesh
              geometry={geometries.body}
              castShadow
              receiveShadow
              onDoubleClick={toggle}
            >
              <meshPhysicalMaterial
                color={metal}
                metalness={1}
                roughness={0.27}
                clearcoat={0.25}
                clearcoatRoughness={0.3}
              />
            </mesh>
            <mesh geometry={geometries.blackGlass} position={[0, 0, 0.009]}>
              <meshPhysicalMaterial
                color="#090c0d"
                metalness={0.24}
                roughness={0.15}
                clearcoat={1}
              />
            </mesh>
            <mesh
              geometry={geometries.rearGlass}
              position={[0, 0, -DEPTH - 0.005]}
            >
              <meshPhysicalMaterial
                color={side === 'left' ? '#080c0d' : rear}
                side={THREE.DoubleSide}
                metalness={0.05}
                roughness={0.42}
                clearcoat={side === 'left' ? 1 : 0.8}
                clearcoatRoughness={side === 'left' ? 0.08 : 0.2}
              />
            </mesh>
            {[-1.94, 1.94].map((y) => (
              <mesh key={y} position={[PANEL_WIDTH + 0.001, y, -DEPTH / 2]}>
                <boxGeometry args={[0.007, 0.032, DEPTH - 0.054]} />
                <meshStandardMaterial
                  color={night ? '#262e34' : '#d9dad4'}
                  roughness={0.65}
                />
              </mesh>
            ))}
            {(side === 'left' ? [0.96, -0.28] : [0.61]).map((y) => (
              <mesh
                key={y}
                geometry={geometries.sideButton}
                position={[PANEL_WIDTH + 0.012, y, -0.13]}
                rotation={[0, Math.PI / 2, 0]}
                onClick={side === 'right' ? power : undefined}
              >
                <meshPhysicalMaterial
                  color={metal}
                  metalness={1}
                  roughness={0.3}
                />
              </mesh>
            ))}
            {[1.24, 1.37, 1.5, 1.63, 1.76, 1.89, 2.02].map((x) => (
              <mesh key={x} position={[x, HEIGHT / 2 + 0.001, -0.13]}>
                <cylinderGeometry args={[0.025, 0.025, 0.005, 12]} />
                <meshBasicMaterial color="#131719" />
              </mesh>
            ))}
            {side === 'left' ? (
              // The cover display backs the left half, so the phone opens like a
              // book. The second flip undoes the group's mirroring.
              <group
                position={[PANEL_WIDTH / 2, 0, -DEPTH - 0.013]}
                rotation={[0, Math.PI, 0]}
                scale={[-1, 1, 1]}
              >
                {outerContent != null && (
                  <group position={[0, 0, 0.014]}>
                    <LiveScreen
                      surface="outer"
                      enabled={interactive && angle <= 0.5}
                      angle={angle}
                      currentAngle={currentAngle}
                      device={moving}
                      width={PANEL_WIDTH - 0.21}
                      height={HEIGHT - 0.21}
                      onVisibilityChange={setOuterLive}
                    >
                      {outerContent}
                    </LiveScreen>
                  </group>
                )}
                <mesh
                  geometry={geometries.outer}
                  onClick={(event) => tap('outer', event)}
                >
                  <meshBasicMaterial map={outerTexture} toneMapped={false} />
                </mesh>
                <mesh geometry={geometries.outer} position={[0, 0, 0.002]}>
                  <meshPhysicalMaterial
                    color="#c2d2da"
                    metalness={1}
                    roughness={0.19}
                    transparent
                    opacity={0.1}
                    depthWrite={false}
                  />
                </mesh>
                <mesh
                  position={[
                    (PANEL_WIDTH - 0.21) / 2 - 0.29,
                    (HEIGHT - 0.21) / 2 - 0.28,
                    0.006,
                  ]}
                >
                  <circleGeometry args={[0.083, 32]} />
                  <meshBasicMaterial color="#030609" />
                </mesh>
                <mesh
                  position={[
                    (PANEL_WIDTH - 0.21) / 2 - 0.295,
                    (HEIGHT - 0.21) / 2 - 0.275,
                    0.008,
                  ]}
                >
                  <circleGeometry args={[0.032, 24]} />
                  <meshPhysicalMaterial
                    color="#101b2e"
                    metalness={0.7}
                    roughness={0.08}
                  />
                </mesh>
              </group>
            ) : (
              <>
                <mesh
                  geometry={geometries.port}
                  position={[PANEL_WIDTH / 2, -HEIGHT / 2 - 0.002, -0.13]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <meshBasicMaterial color="#101517" />
                </mesh>
                <mesh position={[PANEL_WIDTH / 2, -HEIGHT / 2 - 0.005, -0.13]}>
                  <boxGeometry args={[0.28, 0.004, 0.012]} />
                  <meshStandardMaterial
                    color="#81888a"
                    metalness={1}
                    roughness={0.3}
                  />
                </mesh>
                {[0.94, 1.07, 1.2, 1.33, 2.75, 2.88, 3.01, 3.14].map((x) => (
                  <mesh key={x} position={[x, -HEIGHT / 2 - 0.001, -0.13]}>
                    <cylinderGeometry args={[0.025, 0.025, 0.005, 12]} />
                    <meshBasicMaterial color="#131719" />
                  </mesh>
                ))}
                <mesh
                  geometry={geometries.bump}
                  position={[PANEL_WIDTH - 1.69, 1.98, -0.298]}
                  castShadow
                >
                  <meshPhysicalMaterial
                    color={rear}
                    metalness={0.05}
                    roughness={0.3}
                    clearcoat={0.8}
                    clearcoatRoughness={0.2}
                  />
                </mesh>
                <CameraLens x={PANEL_WIDTH - 0.71} y={1.98} night={night} />
                <CameraLens x={PANEL_WIDTH - 1.7} y={1.98} night={night} />
                <mesh
                  position={[PANEL_WIDTH - 2.64, 1.78, -0.351]}
                  rotation={[0, Math.PI, 0]}
                >
                  <circleGeometry args={[0.102, 32]} />
                  <meshPhysicalMaterial
                    color="#e8dfc9"
                    emissive="#736653"
                    emissiveIntensity={0.12}
                    roughness={0.26}
                  />
                </mesh>
                <mesh
                  position={[PANEL_WIDTH - 2.64, 2.21, -0.351]}
                  rotation={[0, Math.PI, 0]}
                  scale={[1.45, 0.65, 1]}
                >
                  <circleGeometry args={[0.035, 16]} />
                  <meshBasicMaterial color="#434b4c" />
                </mesh>
                {logo && (
                  <mesh
                    geometry={geometries.mark}
                    position={[PANEL_WIDTH / 2, -0.08, -DEPTH - 0.011]}
                    rotation={[0, Math.PI, 0]}
                  >
                    <meshPhysicalMaterial
                      color={night ? '#64717b' : '#c4c7c0'}
                      metalness={0.53}
                      roughness={0.38}
                    />
                  </mesh>
                )}
              </>
            )}
          </group>
        </group>
      ))}
      {innerContent != null && (
        <group position={[0, 0, 0.027]}>
          <LiveScreen
            surface="inner"
            enabled={interactive && angle >= 179.5}
            angle={angle}
            currentAngle={currentAngle}
            device={moving}
            width={SCREEN_HALF * 2}
            height={SCREEN_HEIGHT}
            onVisibilityChange={setInnerLive}
          >
            {innerContent}
          </LiveScreen>
        </group>
      )}
      <mesh ref={bezelMesh} geometry={bezel.geometry}>
        <meshPhysicalMaterial
          color="#080c0d"
          metalness={0.3}
          roughness={0.2}
          clearcoat={1}
        />
      </mesh>
      <mesh
        ref={screenMesh}
        geometry={display.geometry}
        onClick={(event) => tap('inner', event)}
      >
        <meshBasicMaterial
          map={innerTexture}
          toneMapped={false}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-8}
        />
      </mesh>
      <mesh ref={glassMesh} geometry={glass.geometry}>
        <meshPhysicalMaterial
          color="#b9ccd8"
          metalness={0.9}
          roughness={0.3}
          transparent
          opacity={0.065}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
