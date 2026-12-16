import * as THREE from 'three';

export function criarChao(scene, renderer, renderize) {
    // 1. Fundo cinza-azulado claro e limpo
    scene.background = new THREE.Color(0xe6e9ef);
    scene.fog = null;

    // 2. Máscara radial para as bordas do chão desaparecerem suavemente (evita aquela linha preta dura)
    const alphaCanvas = document.createElement('canvas');
    alphaCanvas.width = 512;
    alphaCanvas.height = 512;
    const ctx = alphaCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    const alphaTex = new THREE.CanvasTexture(alphaCanvas);

    // 3. Chão circular suave
    const floorGeo = new THREE.CircleGeometry(4.0, 64);
    const floorMat = new THREE.MeshStandardMaterial({
        color: 0xcbd2dc,
        alphaMap: alphaTex,
        transparent: true,
        roughness: 0.8,
        metalness: 0.05
    });

    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    // 4. Luz ambiente + Luz principal para iluminar o chão e projetar a sombra
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x8d99ae, 1.5);
    scene.add(hemiLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 2.2);
    mainLight.position.set(2.5, 5, 3);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(2048, 2048);
    mainLight.shadow.bias = -0.0005;
    scene.add(mainLight);

    if (renderize) renderize();

    return { mainLight, floor };
}