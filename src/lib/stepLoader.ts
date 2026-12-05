import * as THREE from 'three';

interface OcctMesh {
  name?: string;
  color?: [number, number, number];
  attributes: {
    position: { array: number[] };
    normal?: { array: number[] };
  };
  index: { array: number[] };
}

interface OcctImportResult {
  success: boolean;
  meshes: OcctMesh[];
}

interface OcctInstance {
  ReadStepFile: (
    content: Uint8Array,
    params: {
      linearUnit?: string;
      linearDeflectionType?: string;
      linearDeflection?: number;
      angularDeflection?: number;
    } | null
  ) => OcctImportResult;
}

declare global {
  interface Window {
    occtimportjs?: (moduleArg?: { locateFile?: (path: string) => string }) => Promise<OcctInstance>;
  }
}

let occtPromise: Promise<OcctInstance> | null = null;
const stepCache = new Map<string, OcctImportResult>();

function loadOcctScript(): Promise<void> {
  if (typeof window !== 'undefined' && window.occtimportjs) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-occt="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load STEP engine')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = '/occt/occt-import-js.js';
    script.async = true;
    script.dataset.occt = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load /occt/occt-import-js.js'));
    document.head.appendChild(script);
  });
}

async function getOcct(): Promise<OcctInstance> {
  if (!occtPromise) {
    occtPromise = (async () => {
      await loadOcctScript();
      if (!window.occtimportjs) {
        throw new Error('occtimportjs global not found after script load');
      }
      return window.occtimportjs({
        locateFile: (path: string) => `/occt/${path}`,
      });
    })();
  }
  return occtPromise;
}

export async function loadStepAsThreeGroup(fileUrl: string): Promise<{
  group: THREE.Group;
  meshCount: number;
  triangleCount: number;
}> {
  const encodedUrl = encodeURI(fileUrl);
  let result = stepCache.get(encodedUrl);

  if (!result) {
    const [occt, response] = await Promise.all([getOcct(), fetch(encodedUrl)]);
    if (!response.ok) {
      throw new Error(`Failed to fetch ${fileUrl} (HTTP ${response.status})`);
    }
    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    result = occt.ReadStepFile(bytes, {
      linearUnit: 'millimeter',
      linearDeflectionType: 'bounding_box_ratio',
      linearDeflection: 0.005,
      angularDeflection: 0.5,
    });
    if (!result?.success || !result.meshes?.length) {
      throw new Error(`No 3D meshes decoded from ${fileUrl}`);
    }
    stepCache.set(encodedUrl, result);
  }

  const rootGroup = new THREE.Group();
  let triangleCount = 0;

  for (const meshData of result.meshes) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(meshData.attributes.position.array, 3)
    );
    if (meshData.attributes.normal?.array?.length) {
      geometry.setAttribute(
        'normal',
        new THREE.Float32BufferAttribute(meshData.attributes.normal.array, 3)
      );
    } else {
      geometry.computeVertexNormals();
    }

    const indices = meshData.index.array;
    geometry.setIndex(indices);
    triangleCount += Math.floor(indices.length / 3);

    const color = meshData.color
      ? new THREE.Color(meshData.color[0], meshData.color[1], meshData.color[2])
      : new THREE.Color('#9ca3af');

    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.42,
      metalness: 0.35,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = meshData.name || 'step-part';
    rootGroup.add(mesh);
  }

  // Center and normalize scale so any STEP assembly fits cleanly in the viewport
  const box = new THREE.Box3().setFromObject(rootGroup);
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const targetSize = 3.2;
  const scale = targetSize / maxDim;

  const wrapper = new THREE.Group();
  rootGroup.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  rootGroup.scale.setScalar(scale);
  wrapper.add(rootGroup);

  return {
    group: wrapper,
    meshCount: result.meshes.length,
    triangleCount,
  };
}
