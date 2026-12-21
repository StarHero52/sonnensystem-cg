import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { planeten, mond as mondDaten } from "./daten.js";

// szene: enthält alles, was gezeichnet wird
const szene = new THREE.Scene();

// kamera: 50° öffnungswinkel, seitenverhältnis vom fenster, sichtbar von 0.1 bis 1000
const kamera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
kamera.position.set(0, 20, 40);
kamera.lookAt(0, 0, 0);

// renderer: zeichnet die szene aus sicht der kamera in ein canvas
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
const controls = new OrbitControls(kamera, renderer.domElement);
controls.listenToKeyEvents(window);
controls.mouseButtons = {
  LEFT: THREE.MOUSE.PAN,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.ROTATE,
};
const texturLoader = new THREE.TextureLoader();

function ladeTextur(datei) {
  const textur = texturLoader.load("./assets/texturen/" + datei);
  textur.colorSpace = THREE.SRGBColorSpace;
  return textur;
}

function erstelleBahnlinie(radius) {
  const punkte = [];
  for (let i = 0; i < 128; i++) {
    const winkel = (2 * Math.PI * i) / 128;
    punkte.push(
      new THREE.Vector3(
        radius * Math.cos(winkel),
        0,
        radius * Math.sin(winkel),
      ),
    );
  }

  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(punkte),
    new THREE.LineBasicMaterial({
      color: 0xb3c9e8,
      transparent: true,
      opacity: 0.4,
    }),
  );
}
function abstandInEinheiten(abstandMioKM) {
  return Math.sqrt(abstandMioKM);
}
function radiusInEinheiten(durchmesserKm) {
  return Math.sqrt(durchmesserKm) / Math.sqrt(12756); // 12756 - durchmesser der Erde
}
// sonne: kugel (radius 5, 64 x 32 segmente)
// MeshBasicMaterial wird nicht beleuchtet, die sonne leuchtet ja selbst
const sonne = new THREE.Mesh(
  new THREE.SphereGeometry(5, 64, 32),
  new THREE.MeshBasicMaterial({ map: ladeTextur("sonne.svg") }),
);
szene.add(sonne);

const sonnenLicht = new THREE.PointLight(0xffffff, 300, 0, 2);
szene.add(sonnenLicht);
szene.add(new THREE.AmbientLight(0xffffff, 0.1));

function erstellePlanet(daten) {
  const abstand = abstandInEinheiten(daten.abstandSonneMio);
  const bahn = new THREE.Group();
  szene.add(bahn, erstelleBahnlinie(abstand));
  const system = new THREE.Group();
  system.position.x = abstand;
  bahn.add(system);
  const kugel = new THREE.Mesh(
    new THREE.SphereGeometry(radiusInEinheiten(daten.durchmesserKm)),
    new THREE.MeshStandardMaterial({ map: ladeTextur(daten.textur) }),
  );
  system.add(kugel);
  return { daten, bahn, system, kugel };
}
const planetenObjekt = [];
for (const daten of planeten) {
  planetenObjekt.push(erstellePlanet(daten));
}
// erdBahn: unsichtbarer drehpunkt in der sonne, die erde hängt daran
const erdBahn = new THREE.Group();
const erdAbstand = 12;
const mondAbstand = 2;
szene.add(erdBahn, erstelleBahnlinie(erdAbstand));

// Der gemeinsame Mittelpunkt übernimmt nur den Umlauf, nicht die Eigenrotation der Erde.
const erdSystem = new THREE.Group();
erdSystem.position.x = erdAbstand;
erdBahn.add(erdSystem);

// erde: radius 1, 12 einheiten von der sonne entfernt (relativ zur erdBahn)
const erde = new THREE.Mesh(
  new THREE.SphereGeometry(1, 64, 32),
  new THREE.MeshStandardMaterial({ map: ladeTextur("erde.svg") }),
);
erdSystem.add(erde);

// mondBahn: drehpunkt in der erde (hängt am erdSystem, nicht an der rotierenden erdkugel),
// dadurch fliegt die mondbahn mit der erde um die sonne mit
const mondBahn = new THREE.Group();
erdSystem.add(mondBahn, erstelleBahnlinie(mondAbstand));

// mond: radius 0.3, 2 einheiten von der erde entfernt (relativ zur mondBahn)
const mond = new THREE.Mesh(
  new THREE.SphereGeometry(0.3, 32, 16),
  new THREE.MeshStandardMaterial({ map: ladeTextur("mond.svg") }),
);
mondBahn.add(mond);
mond.position.x = mondAbstand;

const erdDaten = planeten.find((p) => p.name === "Erde");

const erdRotationTage = erdDaten.rotationsdauerStunden / 24;

const uhr = new THREE.Clock();
let simTage = 0;
const tageProSekunde = 1;

// render-loop: wird jedes bild aufgerufen
renderer.setAnimationLoop(() => {
  const sekunden = uhr.getDelta();
  simTage += sekunden * tageProSekunde;
  erdBahn.rotation.y = (2 * Math.PI * simTage) / erdDaten.umlaufzeitTage;
  erde.rotation.y = (2 * Math.PI * simTage) / erdRotationTage;
  mondBahn.rotation.y = (2 * Math.PI * simTage) / mondDaten.umlaufzeitTage;
  for (const p of planetenObjekt) {
    p.bahn.rotation.y = (2 * Math.PI * simTage) / p.daten.umlaufzeitTage;
    p.kugel.rotation.y =
      (2 * Math.PI * simTage) / (p.daten.rotationsdauerStunden / 24);
  }
  controls.update();
  renderer.render(szene, kamera);
});

// bei größenänderung kamera und canvas anpassen, sonst wird das bild verzerrt
window.addEventListener("resize", () => {
  kamera.aspect = window.innerWidth / window.innerHeight;
  kamera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
