import * as THREE from 'three';
import { OrbitControls} from 'three/addons/controls/OrbitControls.js'

// szene: enthält alles, was gezeichnet wird
const szene = new THREE.Scene();

// kamera: 50° öffnungswinkel, seitenverhältnis vom fenster, sichtbar von 0.1 bis 1000
const kamera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
kamera.position.set(0, 20, 40


);
kamera.lookAt(0, 0, 0);

// renderer: zeichnet die szene aus sicht der kamera in ein canvas
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
const controls = new OrbitControls(kamera, renderer.domElement);
controls.listenToKeyEvents(window);

controls.keys = { 
    LEFT: 'ArrowLeft', 
    UP: 'ArrowUp',
    RIGHT: 'ArrowRight',
    BOTTOM: 'ArrowDown'
}

controls.mouseButtons = { 
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN,
}




// sonne: kugel (radius 5, 64 x 32 segmente)
// MeshBasicMaterial wird nicht beleuchtet, die sonne leuchtet ja selbst
const sonne = new THREE.Mesh(
    new THREE.SphereGeometry(5, 64, 32),
    new THREE.MeshBasicMaterial({ color: 0xFFFB00 })
);
szene.add(sonne);


const sonnenLicht = new THREE.PointLight(0x99bbff, 300, 0, 2);
szene.add(sonnenLicht);
szene.add(new THREE.AmbientLight(0xffffff, 0.1));



// erdBahn: unsichtbarer drehpunkt in der sonne, die erde hängt daran
const erdBahn = new THREE.Group();
szene.add(erdBahn);

// erde: radius 1, 12 einheiten von der sonne entfernt (relativ zur erdBahn)
const erde = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 32),
    new THREE.MeshStandardMaterial({ color: 0x4B6475 }),
);
erdBahn.add(erde);

erde.position.set(12, 0, 0);

// mondBahn: drehpunkt in der erde (hängt an der erde, nicht an der szene),
// dadurch fliegt die mondbahn mit der erde um die sonne mit
const mondBahn = new THREE.Group();
erde.add(mondBahn);

// mond: radius 0.3, 2 einheiten von der erde entfernt (relativ zur mondBahn)
const mond = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 32, 16),
    new THREE.MeshStandardMaterial({ color: 0xAAAAAA }),
);
mondBahn.add(mond);
mond.position.set(2, 0, 0);

szene.add(new THREE.AxesHelper(10));


// render-loop: wird jedes bild aufgerufen
renderer.setAnimationLoop(() => {
    erdBahn.rotation.y += 0.01;
    mondBahn.rotation.y += 0.05; // mond kreist schneller um die erde als die erde um die sonne
    controls.update();
    renderer.render(szene, kamera);


});

// bei größenänderung kamera und canvas anpassen, sonst wird das bild verzerrt
window.addEventListener('resize', () => {
    kamera.aspect = window.innerWidth / window.innerHeight;
    kamera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
