import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { initTattoos3D } from "./tattoos3d.js";
import { project, subscribe } from "../state.js";

export function initViewer() {
  const container = document.getElementById("viewer-container");

  // Konfiguracja sceny i kamery
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 100);
  camera.position.set(0, 1, 3.5);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.5;

  container.prepend(renderer.domElement);

  // Oświetlenie sceny
  const ambientLight = new THREE.HemisphereLight(0xffffff, 0x777788, 2.5);
  scene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xffffff, 3);
  mainLight.position.set(3, 5, 4);
  scene.add(mainLight);

  const fillLight = new THREE.DirectionalLight(0xffffff, 1.5);
  fillLight.position.set(-3, 2, -4);
  scene.add(fillLight);

  // Sterowanie kamerą
  const controls = new OrbitControls(camera, renderer.domElement);

  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = true;
  controls.screenSpacePanning = true;

  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN,
  };

  controls.minDistance = 0.4;
  controls.maxDistance = 8;

  const loader = new GLTFLoader();

  const MODELS = {
    man: `${import.meta.env.BASE_URL}models/man.glb`,
    woman: `${import.meta.env.BASE_URL}models/woman.glb`,
  };

  let defaultDistance = 3.5;
  let modelLoaded = false;
  let currentModel = null;
  let requestedModel = null;
  let loadVersion = 0;

  const tattoos3D = initTattoos3D(scene, camera, renderer, null, controls);

  // Usuwanie modelu i zwalnianie jego zasobów
  function disposeModel(model) {
    if (!model) return;

    scene.remove(model);

    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();

    model.traverse((object) => {
      if (!object.isMesh) return;

      if (object.geometry) {
        geometries.add(object.geometry);
      }

      const meshMaterials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      meshMaterials.forEach((material) => {
        if (!material) return;

        materials.add(material);

        Object.values(material).forEach((value) => {
          if (value?.isTexture) textures.add(value);
        });
      });
    });

    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
  }

  // Dopasowanie rozmiaru modelu i ustawienie kamery
  function fitModel(model) {
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    if (size.y <= 0) {
      throw new Error("Model ma nieprawidłowe wymiary.");
    }

    const scale = 1.8 / size.y;
    model.scale.multiplyScalar(scale);

    box.setFromObject(model);
    box.getCenter(center);

    model.position.sub(center);
    model.updateMatrixWorld(true);

    controls.target.set(0, 0, 0);

    const fittedBox = new THREE.Box3().setFromObject(model);
    const fittedSize = fittedBox.getSize(new THREE.Vector3());

    const verticalFov = THREE.MathUtils.degToRad(camera.fov);

    const horizontalFov =
      2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);

    const distance =
      Math.max(
        fittedSize.y / (2 * Math.tan(verticalFov / 2)),
        fittedSize.x / (2 * Math.tan(horizontalFov / 2)),
      ) * 1.35;

    defaultDistance = distance;

    camera.position.set(0, 0, distance);
    camera.near = 0.01;
    camera.far = Math.max(100, distance * 10);
    camera.updateProjectionMatrix();

    controls.update();
  }

  // Wczytywanie wybranej sylwetki
  async function loadModel(type) {
    if (!MODELS[type]) return;

    const version = ++loadVersion;

    requestedModel = type;
    modelLoaded = false;

    tattoos3D.setBodyModel(null);

    disposeModel(currentModel);
    currentModel = null;

    let model = null;

    try {
      const gltf = await loader.loadAsync(MODELS[type]);

      model = gltf.scene;

      // Pominięcie modelu, jeśli użytkownik wybrał już inny
      if (version !== loadVersion) {
        disposeModel(model);
        return;
      }

      // Ujednolicenie orientacji obu sylwetek
      if (type === "woman") {
        model.rotation.y += Math.PI;
      }

      fitModel(model);

      scene.add(model);

      currentModel = model;
      modelLoaded = true;

      tattoos3D.setBodyModel(model);

      console.log("Model załadowany:", type);
    } catch (error) {
      disposeModel(model);

      if (version !== loadVersion) return;

      currentModel = null;
      requestedModel = null;
      modelLoaded = false;

      tattoos3D.setBodyModel(null);

      console.error("Nie udało się załadować modelu:", error);

      alert("Nie udało się załadować wybranej sylwetki.");
    }
  }

  // Gotowe ustawienia widoku
  const viewButtons = document.querySelectorAll(".view-buttons [data-view]");

  function changeView(view) {
    if (!modelLoaded) return;

    const distance = defaultDistance;

    const target = new THREE.Vector3(0, 0, 0);
    const position = new THREE.Vector3(0, 0, distance);

    switch (view) {
      case "arm":
        target.set(0.45, 0.35, 0);
        position.set(0.45, 0.35, distance * 0.35);
        break;

      case "back":
        position.set(0, 0, -distance);
        break;

      case "leg":
        target.set(0.18, -0.5, 0);
        position.set(0.18, -0.5, distance * 0.4);
        break;

      case "reset":
        position.set(0, 0, distance);
        break;
    }

    camera.position.copy(position);
    controls.target.copy(target);
    controls.update();
  }

  viewButtons.forEach((button) => {
    button.addEventListener("click", () => {
      changeView(button.dataset.view);
    });
  });

  // Eksport aktualnego widoku do pliku PNG
  function exportImage() {
    if (!modelLoaded) {
      alert("Poczekaj na załadowanie modelu.");
      return;
    }

    const previousBackground = scene.background;

    try {
      // Przygotowanie sceny do eksportu
      scene.background = new THREE.Color("#16161c");
      tattoos3D.setSelectionVisible(false);

      renderer.render(scene, camera);

      const image = renderer.domElement.toDataURL("image/png");

      // Przygotowanie nazwy pliku
      const safeName = (project.name.trim() || "projekt").replace(
        /[\\/:*?"<>|]+/g,
        "-",
      );

      const link = document.createElement("a");
      link.href = image;
      link.download = safeName + ".png";

      link.click();
    } catch (error) {
      console.error("Błąd eksportu obrazu:", error);
      alert("Nie udało się wyeksportować obrazu.");
    } finally {
      // Przywrócenie poprzedniego wyglądu sceny
      scene.background = previousBackground;
      tattoos3D.setSelectionVisible(true);

      renderer.render(scene, camera);
    }
  }

  // Dopasowanie renderera do rozmiaru kontenera
  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
  }

  const resizeObserver = new ResizeObserver(resize);

  resizeObserver.observe(container);
  resize();

  // Reakcja na zmianę modelu w stanie projektu
  function syncModel() {
    if (project.model && project.model !== requestedModel) {
      loadModel(project.model);
    }
  }

  subscribe(syncModel);
  syncModel();

  function animate() {
    requestAnimationFrame(animate);

    controls.update();
    renderer.render(scene, camera);
  }

  animate();

  return {
    exportImage,
  };
}
