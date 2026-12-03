'use client';

import React, { Suspense } from 'react';
import { useGLTF } from '@react-three/drei';

function LoadedGLTF({ url, position, rotation, scale }) {
  const { scene } = useGLTF(url);
  const clonedScene = React.useMemo(() => scene.clone(), [scene]);

  return (
    <primitive
      object={clonedScene}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow
      receiveShadow
    />
  );
}

class ModelErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function PolyModel({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  fallbackColor = '#f59e0b',
  fallbackSize = [2, 1.2, 4],
}) {
  const fallbackMesh = (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={fallbackSize} />
      <meshStandardMaterial color={fallbackColor} roughness={0.4} />
    </mesh>
  );

  if (!url) return fallbackMesh;

  return (
    <ModelErrorBoundary fallback={fallbackMesh}>
      <Suspense fallback={fallbackMesh}>
        <LoadedGLTF
          url={url}
          position={position}
          rotation={rotation}
          scale={scale}
        />
      </Suspense>
    </ModelErrorBoundary>
  );
}
