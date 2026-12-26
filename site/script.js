document.documentElement.classList.add('js');

/* ---------- 1. Le menu burger ---------- */
const burger = document.querySelector('.burger');
const menu = document.querySelector('.menu');

function ouvrirMenu(ouvert) {
  burger.setAttribute('aria-expanded', ouvert);
  menu.classList.toggle('ouvert', ouvert);
  document.body.style.overflow = ouvert ? 'hidden' : '';
}
burger.addEventListener('click', () => ouvrirMenu(burger.getAttribute('aria-expanded') === 'false'));
menu.addEventListener('click', (e) => { if (e.target.matches('a')) ouvrirMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('ouvert')) { ouvrirMenu(false); burger.focus(); }
});
// Si on élargit la fenêtre avec le menu ouvert, on le referme
matchMedia('(min-width: 900px)').addEventListener('change', () => ouvrirMenu(false));

/* ---------- 2. Les filtres de la gamme ---------- */
const filtres = document.querySelectorAll('.filtres button');
filtres.forEach((bouton) => bouton.addEventListener('click', () => {
  filtres.forEach((b) => b.setAttribute('aria-pressed', b === bouton));
  document.querySelectorAll('.card-produit').forEach((carte) => {
    const choix = bouton.dataset.filtre;
    carte.hidden = choix !== 'tout' && !carte.dataset.type.split(' ').includes(choix);
  });
}));

/* ---------- 3. L'accordéon de la recette ---------- */
document.querySelectorAll('.pas button').forEach((bouton) => bouton.addEventListener('click', () => {
  bouton.setAttribute('aria-expanded', bouton.getAttribute('aria-expanded') === 'false');
}));

/* ---------- 4. L'apparition au scroll ---------- */
const observateur = new IntersectionObserver((elements) => {
  elements.forEach((el) => { if (el.isIntersecting) el.target.classList.add('visible'); });
}, { rootMargin: '0px 0px -40% 0px' });
document.querySelectorAll('.apparait').forEach((el) => observateur.observe(el));

/* ---------- 5. La ligne de course ---------- */
const parcours = document.querySelector('#parcours');
const etapes = [...document.querySelectorAll('.etape')];
const lignes = document.querySelectorAll('.ligne path');
const lignesCourues = document.querySelectorAll('.ligne-courue');
const trace = lignesCourues[0];           // toutes les lignes ont le même dessin : on mesure celle-ci
const zones = document.querySelector('#zones-foncees');
const coureur = document.querySelector('.position');
const compteur = document.querySelector('.montre-km');

let longueur = 0;       // longueur totale de la ligne, en pixels
let reperes = [];       // à quelle hauteur de page se trouve quel kilomètre
let hautParcours = 0;

// a) On dessine la ligne d'après la place réelle des sections
function dessinerLigne() {
  const cadre = parcours.getBoundingClientRect();
  const style = getComputedStyle(document.documentElement);
  const couloir = parseFloat(style.getPropertyValue('--couloir'));
  const virage = parseFloat(style.getPropertyValue('--virage')) * 0.9;
  const haut = (el) => el.getBoundingClientRect().top - cadre.top;
  const cote = (etape) => (etape.dataset.cote === 'gauche' ? couloir / 2 : cadre.width - couloir / 2);
  hautParcours = cadre.top + scrollY;

  const depart = haut(etapes[0]) + coureur.offsetHeight;   // juste sous le premier écran
  let x = cote(etapes[0]);
  let d = `M ${x} ${depart}`;
  reperes = [[depart, 0]];

  etapes.forEach((etape, i) => {
    const y = haut(etape);
    if (i > 0) {                          // un virage en S pour changer de côté
      const x2 = cote(etape);
      d += ` V ${y - virage} C ${x} ${y}, ${x2} ${y}, ${x2} ${y + virage}`;
      x = x2;
    }
    const borne = etape.querySelector('.borne');
    reperes.push([haut(borne) + borne.offsetHeight / 2, Number(etape.dataset.km)]);
  });
  d += ` V ${cadre.height}`;
  reperes.push([cadre.height, 42.195]);

  lignes.forEach((ligne) => ligne.setAttribute('d', d));
  longueur = trace.getTotalLength();
  lignesCourues.forEach((ligne) => { ligne.style.strokeDasharray = longueur; });

  // Sur les sections foncées, la ligne passe en crème
  zones.innerHTML = [...document.querySelectorAll('.foncee')]
    .map((s) => `<rect x="0" y="${haut(s)}" width="${cadre.width}" height="${s.offsetHeight}"/>`).join('');
  avancer();
}

// b) La ligne descend toujours : on cherche le point qui est à la hauteur y
function longueurA(y) {
  let min = 0, max = longueur;
  for (let i = 0; i < 16; i++) {
    const milieu = (min + max) / 2;
    if (trace.getPointAtLength(milieu).y < y) min = milieu; else max = milieu;
  }
  return max;
}

// c) Entre deux bornes, le kilomètre est proportionnel au chemin parcouru
function kilometreA(y) {
  for (let i = 1; i < reperes.length; i++) {
    const [y1, km1] = reperes[i - 1], [y2, km2] = reperes[i];
    if (y <= y2) return km1 + (km2 - km1) * Math.max(0, (y - y1) / (y2 - y1));
  }
  return 42.195;
}

// d) À chaque scroll, on fait avancer le coureur
function avancer() {
  const scrollMax = document.documentElement.scrollHeight - innerHeight;
  const avancee = scrollMax > 0 ? scrollY / scrollMax : 0;      // 0 en haut, 1 en bas
  // le coureur est à 45 % de l'écran au départ, à 85 % à l'arrivée
  const y = scrollY + innerHeight * (0.45 + 0.4 * avancee) - hautParcours;
  const parcouru = y <= reperes[0][0] ? 0 : longueurA(y);
  const point = trace.getPointAtLength(parcouru);

  lignesCourues.forEach((ligne) => { ligne.style.strokeDashoffset = longueur - parcouru; });
  coureur.style.transform = `translate(${point.x}px, ${point.y}px)`;
  const km = kilometreA(y);
  compteur.textContent = km >= 42.195 ? '42,195' : km.toFixed(1).replace('.', ',');
}

let enAttente = false;
addEventListener('scroll', () => {
  if (enAttente) return;
  enAttente = true;
  requestAnimationFrame(() => { avancer(); enAttente = false; });
}, { passive: true });

// La page change de hauteur (fenêtre, filtre, accordéon, polices) : on redessine
new ResizeObserver(dessinerLigne).observe(parcours);
