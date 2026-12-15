import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
const mixer = new THREE.AnimationMixer(scene);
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
window.cena = scene; //E ISTO TMB BBBBBBBBBBBBBBB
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

//meti estas point lights para ver se realmente tava pintado o que queria--------------------------------------------------
const pointLight2 = new THREE.PointLight('white');
pointLight2.position.set(0, 1, 4);
pointLight2.intensity = 100;
pointLight2.castShadow = false;
scene.add(pointLight2);

const pointLight3 = new THREE.PointLight('white');
pointLight3.position.set(0, 1, -4);
pointLight3.intensity = 100;
pointLight3.castShadow = false;
scene.add(pointLight3);

const pointLight4 = new THREE.PointLight('white');
pointLight4.position.set(-3, -4, 0);
pointLight4.intensity = 100;
pointLight4.castShadow = false;
scene.add(pointLight4);

// MODEL & CORES
let paintable_parts = [];
let coresOriginais = new Map();
const loader = new GLTFLoader();
const actions = {};
const FPS = 24;

// Lista das peças que vão mudar de cor
const parts_to_paint = [
    'Plataforma_|_corpo_alumínio',
    'Coluna_|_tubo_principal',
    'Forquilha_|_suporte_1',
    'Forquilha_|_suporte_-1',
    'Braço_de_suporte_traseiro',
    'Guiador_|_barra_transversal'
];

loader.load('../../modelo/Trotinete.gltf', function (gltf) {
    gltf.scene.traverse(function (element) {
        if (element.isMesh) {
            element.castShadow = true;
            element.receiveShadow = true;

            if (parts_to_paint.includes(element.name)) {
                element.material = element.material.clone();
                paintable_parts.push(element);
                coresOriginais.set(element, element.material.color.clone());
            }

            paintable_parts.forEach(parte => {
                parte.material.color.set(0x2b2b2b);
            });
        }
    });

    scene.add(gltf.scene);
    for(const clip of gltf.animations){
        console.log("nome = "+clip.name);
        actions[clip.name] = mixer.clipAction(clip);
    }
    
    renderize();
});

let timer = new THREE.Timer();
let delta = 0;
const minimum_latency = 1 / 60;

//animações
function animation(){
    requestAnimationFrame(animation);
    
    timer.update()    
    delta += timer.getDelta();

    if (delta < minimum_latency) 
        return;

    const step = Math.floor(delta / minimum_latency) * minimum_latency;
    mixer.update(step);
    delta %= minimum_latency;
    renderer.render(scene,camera);
}

animation();

//remover classes ativas (descelecionar tudo que se encontra no array)
function removeActiveClasses(array){
    array.forEach(element => {
        element.classList.remove("active");
    });
}
//mudar o butao ativo
function changeActiveButton(btn_to_activate, array){
    removeActiveClasses(array);
    btn_to_activate.classList.add("active");
}

let btn_shadow = document.getElementById('btn_shadow');
let color_radios = document.querySelectorAll('input[name="color"]');
let btn_front = document.getElementById('btn-front');
let btn_back = document.getElementById('btn-back');
let btn_left = document.getElementById('btn-left');
let btn_right = document.getElementById('btn-right');
let btn_reset = document.getElementById('btn-reset');

btn_shadow.addEventListener('click', function toggleShadow(){
    pointLight.castShadow = !pointLight.castShadow;
    btn_shadow.checked = pointLight.castShadow;
    renderize();
});

color_radios.forEach(radio => {
    radio.addEventListener('change', function () {
        let pickedColor = this.value;
        let hexColor;

        if (pickedColor === 'white'){
            hexColor = 0xeeeeee;
        }else if (pickedColor === 'black'){
            hexColor = 0x2b2b2b;
        }else if(pickedColor === 'red'){
            hexColor = 0x8b0000;
        }

        paintable_parts.forEach(parte => {
            parte.material.color.set(hexColor);
        });

        renderize();
    });
});


//Parte Responsavel pelos angulos de vizualização
let camera_buttons = [btn_front, btn_back, btn_left, btn_right];

btn_front.addEventListener('click', function SetCameraFront(){
    camera.position.set(2, 1, 0);
    camera.lookAt(0, 0, 0);
    changeActiveButton(this, camera_buttons);
    renderize();
});

btn_back.addEventListener('click', function SetCameraBack(){
    camera.position.set(-2, 1, 0);
    camera.lookAt(0, 0, 0);
    changeActiveButton(this, camera_buttons);
    renderize();
});

btn_left.addEventListener('click', function SetCameraLeft(){
    camera.position.set(0, 1, 2);
    camera.lookAt(0, 0, 0);
    changeActiveButton(this, camera_buttons);
    renderize();
});

btn_right.addEventListener('click', function SetCameraRight(){
    camera.position.set(0, 1, -2);
    camera.lookAt(0, 0, 0);
    changeActiveButton(this, camera_buttons);
    renderize();
});

//resetar os atribuitos de shadow, cor e camera
btn_reset.addEventListener('click', function Reset(){
    removeActiveClasses(camera_buttons);
    pointLight.castShadow = false;
    btn_shadow.checked = pointLight.castShadow;
    camera.position.set(2, 2, 2);
    camera.lookAt(0, 0, 0);

    let blackRadio = document.querySelector('input[name="color"][value="black"]');
    if (blackRadio){
       blackRadio.checked = true; 
    }

    paintable_parts.forEach(part => {
        const corOriginal = coresOriginais.get(part);
        if (corOriginal) part.material.color.copy(corOriginal);
    });

    renderize();
});

//Botoẽs responsaveis pelas animações
let btn_fold = document.getElementById('btn-fold');
let btn_move = document.getElementById('btn-move');
let btn_steer = document.getElementById('btn-steer');
let btn_stop = document.getElementById('btn-stop');

let btn_animations = [btn_fold, btn_move, btn_steer, btn_stop];

//Serve para evitar ter varias animações a correr 
let animation_dobrar = false;
let animation_move   = false;
let animation_steer  = false;

btn_fold.addEventListener('click',function playFold(){
    if(animation_dobrar){
        return;    
    }
    if(animation_move || animation_steer){
        endAnimations();
    }
    if(!animation_dobrar){
        changeActiveButton(btn_fold, btn_animations);
        actions['PIVO_DOBRAR_GUIADORAction.003'].play();
    }
    animation_dobrar = !animation_dobrar;
});

//02 | RODA_TRASEIRAAction.003
//04 | RODA_DIANTEIRAAction.003
btn_move.addEventListener('click',function playMove(){
    if(animation_move){
        return;    
    }
    if(animation_dobrar || animation_steer){
        endAnimations();
    }
    if(!animation_move){
        changeActiveButton(btn_move, btn_animations);
        actions['02 | RODA_TRASEIRAAction.003'].play();
        actions['04 | RODA_DIANTEIRAAction.003'].play(); 
    }
    animation_move = !animation_move;
});

//03 | DIRECAO_VIRAR_GUIADOR_E_RODAAction.003
//00 | TROTINETA_ROOTAction.003
btn_steer.addEventListener('click', function playSteer() {
    if(animation_steer) {
        return;   
    }
    if(animation_dobrar || animation_move){
        endAnimations();
    }
    if(!animation_steer) {
        changeActiveButton(btn_steer, btn_animations);
        //dizer para começar apartir do frame 149 em segundos
        actions['03 | DIRECAO_VIRAR_GUIADOR_E_RODAAction.003'].time = (150 - 1) / FPS;
        actions['00 | TROTINETA_ROOTAction.003'].time = (150 - 1) / FPS;
        //play
        actions['03 | DIRECAO_VIRAR_GUIADOR_E_RODAAction.003'].play();
        actions['00 | TROTINETA_ROOTAction.003'].play();
    }
    animation_steer = !animation_steer;
});

function endAnimations(){
    actions['PIVO_DOBRAR_GUIADORAction.003'].stop();    
    actions['02 | RODA_TRASEIRAAction.003'].stop();
    actions['04 | RODA_DIANTEIRAAction.003'].stop();    
    actions['03 | DIRECAO_VIRAR_GUIADOR_E_RODAAction.003'].stop();
    actions['00 | TROTINETA_ROOTAction.003'].stop();
    
    animation_dobrar = false;
    animation_move   = false;
    animation_steer  = false;
}

btn_stop.addEventListener('click',function StopAnimations(){
    removeActiveClasses(btn_animations);
    endAnimations();
});