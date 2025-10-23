// Descripción: escena 3D con three.js que carga un modelo .glb (voxel) en src/assets/
// - Mantiene la estructura original del código base.
// - Añade integración del archivo GLB (capsule_corp.glb).
// - Mejora visualmente la iluminación, fondo y tamaño del panel Stats.
// - Sin alterar la lógica principal.

import * as THREE from 'three';
import Stats from 'three/addons/libs/stats.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let scene, renderer, camera, stats;
let model, clock;
let mixer = null;

init();

function init() {
    const container = document.getElementById('gameScreen');
    clock = new THREE.Clock();

    // Permite posicionamiento absoluto sin romper estructura
    container.style.position = container.style.position || 'relative';

    // Escena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1320);
    scene.fog = new THREE.Fog(0x0b1320, 24, 40);

    // Luces
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.2);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.6);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    dirLight.shadow.camera.top = 5;
    dirLight.shadow.camera.bottom = -5;
    dirLight.shadow.camera.left = -5;
    dirLight.shadow.camera.right = 5;
    dirLight.shadow.camera.near = 0.1;
    dirLight.shadow.camera.far = 50;
    scene.add(dirLight);

    // Suelo
    const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(100, 100),
        new THREE.MeshPhongMaterial({ color: 0x101820, depthWrite: false })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    scene.add(mesh);

    // Renderizador
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // Cámara
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(-1, 2, 3);

    // Controles orbitales
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.target.set(0, 1, 0);
    controls.update();

    // Panel de estadísticas (FPS)
    stats = new Stats();
    container.appendChild(stats.dom);

    // Ajuste visual del panel Stats
    (function styleStatsPanel() {
        try {
            const el = stats.dom;
            el.style.position = 'absolute';
            el.style.left = '3px';
            el.style.top = '3px';
            el.style.zIndex = '999';
            el.style.pointerEvents = 'none';
            el.style.transformOrigin = '0 0';

            // Escalado reducido (más pequeño)
            const scaleValue = 0.2; // puedes probar 0.35 si lo quieres aún más pequeño
            el.style.transform = `scale(${scaleValue})`;

            // Nitidez y contraste en pantallas HD
            el.style.imageRendering = 'pixelated';
            el.style.filter = 'contrast(115%) brightness(95%)';

            // Fondo sutil
            el.style.background = 'rgba(0, 0, 0, 0.4)';
            el.style.borderRadius = '6px';
            el.style.padding = '2px';
        } catch (e) {
            console.warn('No fue posible ajustar el panel de stats:', e);
        }
    })();

    // Cargar modelo voxel
    loadVoxelModel('./src/assets/capsule_corp.glb');

    // Evento resize
    window.addEventListener('resize', onWindowResize);

    // Inicia loop de renderizado
    animate();
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

/* Carga del modelo GLB voxel art */
function loadVoxelModel(path) {
    const loader = new GLTFLoader();
    loader.load(
        path,
        (gltf) => {
            model = gltf.scene || gltf.scenes[0];

            // Normaliza tamaño
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            box.getSize(size);
            const maxDim = Math.max(size.x, size.y, size.z);
            const scale = 1.6 / (maxDim || 1);
            model.scale.setScalar(scale);

            // Centra modelo
            box.setFromObject(model);
            const center = new THREE.Vector3();
            box.getCenter(center);
            model.position.sub(center);
            model.position.y += 0.8;

            // Sombra y material base
            model.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                    if (!child.material) {
                        child.material = new THREE.MeshStandardMaterial({ color: 0xffffff });
                    }
                }
            });

            scene.add(model);

            // Si hay animaciones, las activa
            if (gltf.animations && gltf.animations.length) {
                mixer = new THREE.AnimationMixer(model);
                gltf.animations.forEach((clip) => {
                    mixer.clipAction(clip).play();
                });
            }
        },
        undefined,
        (error) => {
            console.error('Error al cargar el modelo GLB:', error);
        }
    );
}

/* Animación: rota y hace flotar el modelo */
function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();

    if (mixer) {
        mixer.update(delta);
    } else if (model) {
        model.rotation.y += 0.25 * delta;
        model.position.y = 0.8 + Math.sin(Date.now() * 0.002) * 0.035;
    }

    renderer.render(scene, camera);
    stats.update();
}
