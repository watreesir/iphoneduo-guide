'use client';

import { useEffect, useMemo } from 'react';
import {
  CatmullRomCurve3,
  DataTexture,
  ExtrudeGeometry,
  LatheGeometry,
  RepeatWrapping,
  RGBAFormat,
  Shape,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';

type RoomDetailsProps = {
  scene: 'studio' | 'gallery' | 'night';
};

const FLOOR = -3.52;
const roomMaterials = {
  studio: {
    ceramic: '#c5c6b7',
    cover: '#63766d',
    secondCover: '#aaa08b',
    wall: '#242b29',
    window: '#4b5b50',
    frame: '#252e2b',
    trim: '#454e47',
  },
  gallery: {
    ceramic: '#c8b89b',
    cover: '#887755',
    secondCover: '#b8a68a',
    wall: '#302a24',
    window: '#655342',
    frame: '#2e2924',
    trim: '#544637',
  },
  night: {
    ceramic: '#859b9e',
    cover: '#3b5660',
    secondCover: '#77898d',
    wall: '#142129',
    window: '#304652',
    frame: '#14232c',
    trim: '#2f424c',
  },
};

function roundedSlab(width: number, depth: number, height: number) {
  const r = 0.035;
  const x = -width / 2;
  const y = -depth / 2;
  const shape = new Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + depth - r);
  shape.quadraticCurveTo(x + width, y + depth, x + width - r, y + depth);
  shape.lineTo(x + r, y + depth);
  shape.quadraticCurveTo(x, y + depth, x, y + depth - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  const geometry = new ExtrudeGeometry(shape, {
    depth: height - 0.012,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 5,
    steps: 1,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, -height / 2 + 0.006, 0);
  return geometry;
}

function surfaceGrain() {
  const pixels = new Uint8Array(128 * 128 * 4);
  for (let i = 0; i < 128 * 128; i++) {
    const x = i % 128;
    const y = Math.floor(i / 128);
    const fleck = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    const noise = fleck - Math.floor(fleck);
    const thread = x % 2 === 0 || y % 2 === 0 ? 4 : 0;
    const value = 236 + Math.floor(noise * 15) + thread;
    pixels[i * 4] = value;
    pixels[i * 4 + 1] = value;
    pixels[i * 4 + 2] = value;
    pixels[i * 4 + 3] = 255;
  }
  const texture = new DataTexture(pixels, 128, 128, RGBAFormat);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}

export function RoomDetails({ scene }: RoomDetailsProps) {
  const palette = roomMaterials[scene];
  const resources = useMemo(() => {
    // A closed lathe profile makes both the exterior and the hollow inner lip.
    const profile = [
      [0, 0.035],
      [0.24, 0.035],
      [0.31, 0.045],
      [0.37, 0.1],
      [0.405, 0.2],
      [0.428, 0.76],
      [0.425, 0.855],
      [0.414, 0.885],
      [0.395, 0.891],
      [0.377, 0.876],
      [0.371, 0.845],
      [0.355, 0.245],
      [0.325, 0.18],
      [0.25, 0.146],
      [0, 0.146],
    ].map(([x, y]) => new Vector2(x, y));
    const handleCurve = new CatmullRomCurve3([
      new Vector3(-0.392, 0.732, 0),
      new Vector3(-0.62, 0.75, 0),
      new Vector3(-0.765, 0.585, 0),
      new Vector3(-0.708, 0.358, 0),
      new Vector3(-0.415, 0.285, 0),
    ]);
    return {
      cup: new LatheGeometry(profile, 72),
      handle: new TubeGeometry(handleCurve, 36, 0.056, 12, false),
      cover: roundedSlab(2.68, 1.88, 0.042),
      pages: roundedSlab(2.59, 1.8, 0.16),
      grain: surfaceGrain(),
    };
  }, []);

  useEffect(
    () => () => {
      resources.cup.dispose();
      resources.handle.dispose();
      resources.cover.dispose();
      resources.pages.dispose();
      resources.grain.dispose();
    },
    [resources]
  );

  return (
    <group>
      {/* The model uses 20 mm per unit: this is a 68 mm coffee cup. */}
      <group
        position={[-7.1, FLOOR - 0.0285, -7.5]}
        rotation={[0, -0.3, 0]}
        scale={3.8}
      >
        <mesh geometry={resources.cup}>
          <meshPhysicalMaterial
            color={palette.ceramic}
            map={resources.grain}
            roughness={0.3}
            metalness={0.025}
            clearcoat={0.38}
            clearcoatRoughness={0.28}
          />
        </mesh>
        <mesh geometry={resources.handle}>
          <meshPhysicalMaterial
            color={palette.ceramic}
            roughness={0.3}
            clearcoat={0.38}
            clearcoatRoughness={0.28}
          />
        </mesh>
        <mesh position={[0, 0.793, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.367, 64]} />
          <meshPhysicalMaterial
            color="#20180f"
            metalness={0.1}
            roughness={0.13}
            clearcoat={0.9}
            clearcoatRoughness={0.07}
          />
        </mesh>
        <mesh position={[0, 0.796, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.354, 0.005, 6, 64]} />
          <meshStandardMaterial color="#876447" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.46, 0.46, 0.025, 64]} />
          <meshStandardMaterial
            color={palette.secondCover}
            map={resources.grain}
            roughness={0.97}
          />
        </mesh>
      </group>

      {/* 142 × 100 mm notebooks sit well behind the device. */}
      <group
        position={[8.4, FLOOR, -7.8]}
        rotation={[0, -0.23, 0]}
        scale={2.65}
      >
        {[0, 1].map((index) => (
          <group
            key={index}
            position={[index * -0.14, index * 0.253, index * 0.035]}
            rotation={[0, index * 0.13, 0]}
          >
            <mesh geometry={resources.pages} position={[0, 0.122, 0]}>
              <meshStandardMaterial
                color="#cfc9b5"
                roughness={0.95}
                map={resources.grain}
              />
            </mesh>
            {[0.021, 0.225].map((height) => (
              <mesh
                key={height}
                geometry={resources.cover}
                position={[0, height, 0]}
              >
                <meshStandardMaterial
                  color={index === 0 ? palette.secondCover : palette.cover}
                  roughness={0.84}
                  map={resources.grain}
                  bumpMap={resources.grain}
                  bumpScale={0.015}
                />
              </mesh>
            ))}
            <mesh position={[-1.31, 0.124, 0]}>
              <boxGeometry args={[0.037, 0.21, 1.855]} />
              <meshStandardMaterial
                color={index === 0 ? palette.secondCover : palette.cover}
                roughness={0.82}
              />
            </mesh>
            {[0.079, 0.104, 0.143, 0.174].map((height) => (
              <mesh key={height} position={[0.015, height, 0.902]}>
                <boxGeometry args={[2.49, 0.0015, 0.002]} />
                <meshStandardMaterial color="#9d9a88" roughness={1} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[0.73, 0.305, 1.07]} rotation={[0.06, 0, -0.03]}>
          <boxGeometry args={[0.11, 0.008, 0.59]} />
          <meshStandardMaterial color="#b89761" roughness={0.78} />
        </mesh>
        <mesh position={[0.25, 0.505, -0.15]} rotation={[0, -0.13, 0]}>
          <boxGeometry args={[0.011, 0.002, 0.74]} />
          <meshStandardMaterial
            color="#c6b78f"
            metalness={0.4}
            roughness={0.46}
          />
        </mesh>
      </group>

      {/* Side architecture gives parallax without putting a wall behind the phone. */}
      <group position={[-10.3, FLOOR, -10.5]}>
        <mesh position={[-2.5, 10, -0.19]}>
          <boxGeometry args={[4.8, 20, 0.3]} />
          <meshStandardMaterial color={palette.wall} roughness={0.94} />
        </mesh>
        <mesh position={[0.55, 7.15, -0.15]}>
          <planeGeometry args={[1.05, 13.6]} />
          <meshStandardMaterial
            color={palette.window}
            roughness={0.93}
            emissive={palette.window}
            emissiveIntensity={scene === 'night' ? 0.08 : 0.025}
          />
        </mesh>
        <mesh position={[1.68, 10, -0.19]}>
          <boxGeometry args={[1.1, 20, 0.3]} />
          <meshStandardMaterial color={palette.wall} roughness={0.94} />
        </mesh>
        {[0.01, 1.09].map((x) => (
          <mesh key={x} position={[x, 7.15, 0.015]}>
            <boxGeometry args={[0.045, 13.7, 0.15]} />
            <meshStandardMaterial
              color={palette.frame}
              roughness={0.58}
              metalness={0.2}
            />
          </mesh>
        ))}
        {[0.3, 7.15, 14].map((y) => (
          <mesh key={y} position={[0.55, y, 0.015]}>
            <boxGeometry args={[1.14, 0.045, 0.15]} />
            <meshStandardMaterial
              color={palette.frame}
              roughness={0.58}
              metalness={0.2}
            />
          </mesh>
        ))}
        <mesh position={[0.55, 0.25, 0.065]}>
          <boxGeometry args={[1.25, 0.13, 0.34]} />
          <meshStandardMaterial color={palette.trim} roughness={0.8} />
        </mesh>
      </group>
      <group position={[10.5, FLOOR, -10.5]}>
        <mesh position={[2.8, 10, 0]}>
          <boxGeometry args={[4.8, 20, 0.24]} />
          <meshStandardMaterial color={palette.wall} roughness={0.94} />
        </mesh>
        <mesh position={[0.38, 10, 0.12]}>
          <boxGeometry args={[0.018, 20, 0.1]} />
          <meshStandardMaterial
            color={palette.trim}
            roughness={0.5}
            metalness={0.32}
          />
        </mesh>
      </group>
    </group>
  );
}
