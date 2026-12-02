import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xeeeeee);
const viewerBox = document.querySelector('.viewer-box');


const meuCanvas = document.getElementById('meuCanvas');
const renderer = new THREE.WebGLRenderer({ canvas: meuCanvas });
const width = viewerBox.clientWidth;
const height = viewerBox.clientHeight;

renderer.setSize(width, height);
renderer.shadowMap.enabled = true;
/*

TIRAR OS HELPERS SSSSSSSSSSSSSSSS

*/
// Adiciona a grelha e os eixos à cena
const gridHelper = new THREE.GridHelper(20, 20);
scene.add(gridHelper);

const axesHelper = new THREE.AxesHelper(5);
scene.add(axesHelper);



const camera = new THREE.PerspectiveCamera(70, width / height, 0.01, 1000);
camera.position.set(2, 2, 2);
camera.lookAt(0, 0, 0);

function renderize() {
    renderer.render(scene, camera);
}

// ORBIT
const controls = new OrbitControls(camera, renderer.domElement);
controls.addEventListener('change', renderize);

//LIGHT
const pointLight = new THREE.PointLight('white');
pointLight.position.set(3, 4, 0);
pointLight.intensity = 100;
pointLight.castShadow = false;              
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


//Parte Responsavel pelos angulos de vizualização

let btn_shadow = document.getElementById('btn_shadow');
let btn_front = document.getElementById('btn-front');
let btn_back = document.getElementById('btn-back');
let btn_left = document.getElementById('btn-left');
let btn_right = document.getElementById('btn-right');
let btn_reset = document.getElementById('btn-reset');

function removeActiveClasses(){
    btn_front.classList.remove("active");
    btn_back.classList.remove("active");
    btn_left.classList.remove("active");
    btn_right.classList.remove("active");
}
function changeActiveCamera(btn_to_activate){
    removeActiveClasses();
    btn_to_activate.classList.add("active");
}

btn_shadow.addEventListener('click', function toggleShadow(){
    pointLight.castShadow = !pointLight.castShadow;
    btn_shadow.checked = pointLight.castShadow;
    renderize();
});

btn_front.addEventListener('click', function SetCameraFront(){
    camera.position.set(2, 1, 0);
    camera.lookAt(0, 0, 0);
    changeActiveCamera(this);
    renderize();
});

btn_back.addEventListener('click', function SetCameraBack(){
    camera.position.set(-2, 1, 0);
    camera.lookAt(0, 0, 0);
    changeActiveCamera(this);
    renderize();
});

btn_left.addEventListener('click', function SetCameraLeft(){
    camera.position.set(0, 1, 2);
    camera.lookAt(0, 0, 0);
    changeActiveCamera(this);
    renderize();
});

btn_right.addEventListener('click', function SetCameraRigth(){
    camera.position.set(0, 1, -2);
    camera.lookAt(0, 0, 0);
    changeActiveCamera(this);
    renderize();
});

btn_reset.addEventListener('click',function Reset(){
    removeActiveClasses();
    pointLight.castShadow = false;
    btn_shadow.checked = pointLight.castShadow;
    camera.position.set(2, 2, 2);
    camera.lookAt(0, 0, 0);

    renderize();
});