'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

class ModelErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(err) {
    console.warn('PolyModel fallback triggered:', err);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function LoadedGlbModel({ url, scale = 1 }) {
  const { scene } = useGLTF(url);

  const normalizedScene = useMemo(() => {
    const cloned = scene.clone(true);

    // Compute bounding box of the raw model
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;

    // Normalize largest dimension to ~3.2 units so tiny/huge PolyPizza models are visible
    const autoScale = (3.2 / maxDim) * scale;

    cloned.scale.setScalar(autoScale);

    // Recalculate box after scaling and place bottom at y = 0, centered on X/Z
    const scaledBox = new THREE.Box3().setFromObject(cloned);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);

    cloned.position.x -= scaledCenter.x;
    cloned.position.z -= scaledCenter.z;
    cloned.position.y -= scaledBox.min.y;

    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material.side = THREE.DoubleSide;
        }
      }
    });

    return cloned;
  }, [scene, scale]);

  return <primitive object={normalizedScene} />;
}

export function PolyModel({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  fallbackColor = '#eab308',
  fallbackSize = [2, 1.2, 4],
}) {
  const [fileExists, setFileExists] = useState(true);

  useEffect(() => {
    let active = true;
    if (!url) {
      setFileExists(false);
      return;
    }

    fetch(url, { method: 'HEAD' })
      .then((res) => {
        if (active) setFileExists(res.ok);
      })
      .catch(() => {
        if (active) setFileExists(false);
      });

    return () => {
      active = false;
    };
  }, [url]);

  const fallbackMesh = (
    <mesh castShadow receiveShadow position={[0, fallbackSize[1] / 2, 0]}>
      <boxGeometry args={fallbackSize} />
      <meshStandardMaterial color={fallbackColor} roughness={0.5} metalness={0.1} />
    </mesh>
  );

  return (
    <group position={position} rotation={rotation}>
      {fileExists ? (
        <ModelErrorBoundary fallback={fallbackMesh}>
          <React.Suspense fallback={fallbackMesh}>
            <LoadedGlbModel url={url} scale={scale} />
          </React.Suspense>
        </ModelErrorBoundary>
      ) : (
        fallbackMesh
      )}
    </group>
  );
}
