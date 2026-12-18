import * as THREE from 'three';

// szene: enthält alles, was gezeichnet wird
const szene = new THREE.Scene();

// kamera: 50° öffnungswinkel, seitenverhältnis vom fenster, sichtbar von 0.1 bis 1000
const kamera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
kamera.position.set(0, 0, 30);

// renderer: zeichnet die szene aus sicht der kamera in ein canvas
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// sonne: kugel (radius 5, 64 x 32 segmente)
// MeshBasicMaterial wird nicht beleuchtet, die sonne leuchtet ja selbst
const sonne = new THREE.Mesh(
    new THREE.SphereGeometry(5, 64, 32),
    new THREE.MeshBasicMaterial({ color: 0xFFFB00 })
);
szene.add(sonne);

// render-loop: wird jedes bild aufgerufen
renderer.setAnimationLoop(() => {
    renderer.render(szene, kamera);
});

// bei größenänderung kamera und canvas anpassen, sonst wird das bild verzerrt
window.addEventListener('resize', () => {
    kamera.aspect = window.innerWidth / window.innerHeight;
    kamera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
