import * as THREE from 'three';

// Add crisp wireframe edge lines onto any mesh (architectural outline look).
export function addEdges(mesh: THREE.Mesh, color: number, opacity = 0.5): THREE.LineSegments {
  const edges = new THREE.EdgesGeometry(mesh.geometry);
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity })
  );
  mesh.add(line);
  return line;
}

function disposeMaterial(material: THREE.Material): void {
  const mat = material as THREE.Material & { map?: THREE.Texture | null };
  if (mat.map) mat.map.dispose();
  material.dispose();
}

// Dispose every geometry, material and texture below a root object.
export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const node = obj as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (node.geometry) node.geometry.dispose();
    if (Array.isArray(node.material)) node.material.forEach(disposeMaterial);
    else if (node.material) disposeMaterial(node.material);
  });
}
