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

export const STUDIO_ENV_INTENSITY = 0.45;

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const _toCam = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();

export function createStudioWebGLRenderer({
  exposure = 0.82,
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
  hemiIntensity = 0.38,
  keyColor = 0xffffff,
  keyIntensity = 1.15,
  rimColor = 0xfff5ec,
  rimIntensity = 0.32,
  fillColor = 0xf0f4ff,
  fillIntensity = 0.35,
  castShadow = false,
} = {}) {
  const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x9aa4b8, hemiIntensity);

  const keyLight = new THREE.DirectionalLight(keyColor, keyIntensity);
  keyLight.position.set(0.35, 1.4, 4.2);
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
  rimLight.position.set(0, 2.0, -3.2);

  const fillLight = new THREE.DirectionalLight(fillColor, fillIntensity);
  fillLight.position.set(-2.8, 0.6, 2.2);

  return { hemiLight, keyLight, rimLight, fillLight };
}

// Keep key/fill/rim aligned to the active camera angle so rotating the model
// or orbiting around it always illuminates the visible face evenly from the front.
export function syncFrontalStudioLights(lights, camera, target) {
  if (!lights || !camera) return;
  const { keyLight, fillLight, rimLight } = lights;
  const tx = target?.x ?? 0;
  const ty = target?.y ?? 0;
  const tz = target?.z ?? 0;

  _toCam.set(camera.position.x - tx, camera.position.y - ty, camera.position.z - tz);
  if (_toCam.lengthSq() < 1e-4) {
    _toCam.set(0, 0, 1);
  }

  _forward.set(_toCam.x, 0, _toCam.z);
  if (_forward.lengthSq() < 1e-4) {
    _forward.set(0, 0, 1);
  } else {
    _forward.normalize();
  }

  _right.crossVectors(WORLD_UP, _forward);
  if (_right.lengthSq() < 1e-4) {
    _right.set(1, 0, 0);
  } else {
    _right.normalize();
  }

  if (keyLight) {
    keyLight.position.set(
      tx + _forward.x * 4.2 + _right.x * 0.35,
      ty + 1.4,
      tz + _forward.z * 4.2 + _right.z * 0.35,
    );
    keyLight.target.position.set(tx, ty, tz);
    keyLight.target.updateMatrixWorld();
  }

  if (fillLight) {
    fillLight.position.set(
      tx + _forward.x * 2.2 - _right.x * 2.8,
      ty + 0.6,
      tz + _forward.z * 2.2 - _right.z * 2.8,
    );
    fillLight.target.position.set(tx, ty, tz);
    fillLight.target.updateMatrixWorld();
  }

  if (rimLight) {
    rimLight.position.set(
      tx - _forward.x * 3.2,
      ty + 2.0,
      tz - _forward.z * 3.2,
    );
    rimLight.target.position.set(tx, ty, tz);
    rimLight.target.updateMatrixWorld();
  }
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
    color: 0x8c96a8,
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

  addPanel(10, 6, 0, 7.5, 2, 0xffffff, 1.35);
  addPanel(5, 8, 7, 2, 5, 0xf8f9fc, 1.1);
  addPanel(5, 8, -7, 2, 5, 0xf4f6fb, 0.95);
  addPanel(8, 4, 0, 1.5, -10, 0xd8e0ee, 0.7);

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
        mat.envMapIntensity = STUDIO_ENV_INTENSITY;
      }
      if (typeof mat.metalness === "number") {
        mat.metalness = Math.min(mat.metalness, 0.25);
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
