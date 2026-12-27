import * as THREE from "three";

THREE.ColorManagement.enabled = false;

export const TEXTURE_KEYS = [
  "map",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "aoMap",
  "emissiveMap",
  "alphaMap",
  "bumpMap",
  "lightMap",
];

export function disposeObjectTree(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry) {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const key of TEXTURE_KEYS) {
          if (mat[key] && typeof mat[key].dispose === "function") {
            mat[key].dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

export const STUDIO_ENV_INTENSITY = 0.84;
export const STUDIO_EXPOSURE = 0.98;
export const STUDIO_SHADOW_OPACITY = 0.2;

export function createStudioWebGLRenderer({
  exposure = STUDIO_EXPOSURE,
  shadowMap = true,
} = {}) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = shadowMap;
  if (shadowMap) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  return renderer;
}

export function createStudioLights({ castShadow = true } = {}) {
  const lightRig = new THREE.Group();

  function addLight(color, intensity, x, y, z) {
    const l = new THREE.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    l.target.position.set(0, 0.9, 0);
    lightRig.add(l, l.target);
    return l;
  }

  const keyLight = addLight("#fff4e8", 0.92 * Math.PI, -1.84, 3.0, 2.62);
  const fillLight = addLight("#dfe8ff", 0.38 * Math.PI, 3.0, 1.4, 2.5);
  const rimRightLight = addLight("#ffffff", 0.6 * Math.PI, 2.2, 2.6, -2.6);
  const rimLeftLight = addLight("#ffffff", 0.36 * Math.PI, -2.6, 1.8, -2.2);

  if (castShadow) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    Object.assign(keyLight.shadow.camera, {
      left: -1.3,
      right: 1.3,
      top: 1.4,
      bottom: -1.4,
      near: 0.5,
      far: 9,
    });
    keyLight.shadow.bias = -0.0002;
    keyLight.shadow.normalBias = 0.018;
    keyLight.shadow.radius = 4;
  }

  return { lightRig, keyLight, fillLight, rimRightLight, rimLeftLight };
}

export function createFloorPlaneMesh(geometry, material, y, x = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  return mesh;
}

export function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);

  const envScene = new THREE.Scene();
  const sphereGeo = new THREE.SphereGeometry(10);
  const sphereMat = new THREE.MeshBasicMaterial({
    color: "#5d5b60",
    side: THREE.BackSide,
  });
  envScene.add(new THREE.Mesh(sphereGeo, sphereMat));

  const tempGeos = [sphereGeo];
  const tempMats = [sphereMat];

  // [rộng, cao, x, y, z, độ sáng]
  for (const [w, h, x, y, z, i] of [
    [5, 5, -4, 3, 4, 3],
    [1.2, 6, 5, 1.5, 1, 2.2],
    [5, 3, 0, 6, 0, 2.4],
    [1, 5, -3, 2, -5, 2],
    [8, 8, 0, -4, 0, 0.7],
  ]) {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(i, i, i),
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    envScene.add(m);
    tempGeos.push(geo);
    tempMats.push(mat);
  }

  const envRenderTarget = pmrem.fromScene(envScene, 0.04);

  tempGeos.forEach((g) => g.dispose());
  tempMats.forEach((m) => m.dispose());
  pmrem.dispose();

  return envRenderTarget;
}

export function createRadialFloorTexture(colorZero) {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");

  if (g) {
    const half = size / 2;
    const r = g.createRadialGradient(half, half, 0, half, half, half);
    r.addColorStop(0, colorZero);
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function tuneStudioGarmentMaterials(
  root,
  maxAniso = 4,
  enableShadows = true,
) {
  if (!root) return;
  root.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = enableShadows;
    node.receiveShadow = enableShadows;

    const mats = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of mats) {
      if (!mat) continue;
      mat.side = THREE.DoubleSide;
      if ("metalness" in mat) {
        mat.metalness = 0.6;
      }
      if (mat.normalScale && typeof mat.normalScale.set === "function") {
        mat.normalScale.set(0.85, 0.85);
      }
      mat.shadowSide = THREE.DoubleSide;
      for (const key of [
        "map",
        "normalMap",
        "roughnessMap",
        "metalnessMap",
        "aoMap",
      ]) {
        if (mat[key]) {
          mat[key].anisotropy = maxAniso;
          mat[key].needsUpdate = true;
        }
      }
      mat.needsUpdate = true;
    }
  });
}
