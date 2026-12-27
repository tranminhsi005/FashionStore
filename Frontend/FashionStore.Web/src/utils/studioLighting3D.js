import * as THREE from "three";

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

export function createStudioWebGLRenderer({
  exposure = 1.05,
  shadowMap = false,
} = {}) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = shadowMap;
  if (shadowMap) {
    renderer.shadowMap.type = THREE.PCFShadowMap;
  }
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  return renderer;
}

export function createStudioLights({
  hemiIntensity = 0.55,
  keyColor = 0xffffff,
  keyIntensity = 2.4,
  rimColor = 0xff5b1a,
  rimIntensity = 2.6,
  fillColor = 0x6f8fe8,
  fillIntensity = 0.9,
  castShadow = false,
} = {}) {
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xb9c4dd, hemiIntensity);

  const keyLight = new THREE.DirectionalLight(keyColor, keyIntensity);
  keyLight.position.set(3, 5.5, 4.5);
  keyLight.castShadow = castShadow;
  if (castShadow) {
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 2.8;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 5;
  }

  const rimLight = new THREE.DirectionalLight(rimColor, rimIntensity);
  rimLight.position.set(-4, 3, -4);

  const fillLight = new THREE.DirectionalLight(fillColor, fillIntensity);
  fillLight.position.set(4.5, 1.5, -3);

  return { hemiLight, keyLight, rimLight, fillLight };
}

export function createFloorPlaneMesh(geometry, material, y, x = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  return mesh;
}

export function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  const boxGeo = new THREE.BoxGeometry(26, 16, 26);
  const boxMat = new THREE.MeshBasicMaterial({
    color: 0xcfd6e4,
    side: THREE.BackSide,
  });
  envScene.add(new THREE.Mesh(boxGeo, boxMat));

  const tempGeos = [boxGeo];
  const tempMats = [boxMat];

  const addPanel = (w, h, x, y, z, hex, boost) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(hex).multiplyScalar(boost),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
    tempGeos.push(geo);
    tempMats.push(mat);
  };

  addPanel(10, 6, 0, 7.5, 2, 0xffffff, 5);
  addPanel(3, 9, 8, 2, 4, 0xffffff, 4);
  addPanel(2, 8, -8, 2, -3, 0xff5b1a, 6);
  addPanel(8, 4, 0, 1, -10, 0x2e54b8, 2.5);

  const envRenderTarget = pmrem.fromScene(envScene, 0.03);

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
      if ("envMapIntensity" in mat) {
        mat.envMapIntensity = 1;
      }
      if (typeof mat.metalness === "number") {
        mat.metalness = Math.min(mat.metalness, 0.35);
      }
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
