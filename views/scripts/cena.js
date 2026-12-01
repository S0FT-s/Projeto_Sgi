import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();

const meuCanvas = document.getElementById('meuCanvas');
const renderer = new THREE.WebGLRenderer({ canvas: meuCanvas });
const width = 800;
const height = 600;
renderer.setSize(width, height);
renderer.shadowMap.enabled = true;


const camera = new THREE.PerspectiveCamera(70, width / height, 0.01, 1000);
camera.position.set(4, 3, 2);
camera.lookAt(0, 0, 0);

function renderize() {
    renderer.render(scene, camera);
}

// ORBIT
const controls = new OrbitControls(camera, renderer.domElement);
controls.addEventListener('change', renderize);

// LIGHT
const pointLight = new THREE.PointLight('white');
pointLight.position.set(3, 4, 0);
pointLight.intensity = 30;
pointLight.castShadow = true;              
scene.add(pointLight);

// MODEL
let cube = null;
let original = null;   // NEW: replaces old_material
const loader = new GLTFLoader();
loader.load('../../modelo/Trotinete.gltf', function (gltf) {
    gltf.scene.traverse(function (element) {
        if (element.isMesh) {
            element.castShadow = true;
            element.receiveShadow = true;

            if (element.name == 'Cubo') {
                cube = element;
                original = {
                    material: element.material,
                    color: element.material.color.clone(),
                    castShadow: element.castShadow,
                    visible: element.visible
                };
            }
        }
    });
    scene.add(gltf.scene);
    renderize();
});
