/* ==========================================================
   LARINETTI
   1. Outils               5. Calculs des animations
   2. Menu burger          6. Apparitions au défilement
   3. Accordéons           7. Animations liées au défilement
   4. Retour en haut       8. Écran de chargement
   ========================================================== */

/* ---------- 1. Outils ---------- */
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 768px)');
// Si on coupe les animations pendant la visite, on recharge la page pour repartir proprement
reducedMotion.addEventListener('change', () => location.reload());

// Crée une balise <span> avec un texte et, si besoin, une classe
function createSpan(text, className = '') {
  const span = document.createElement('span');
  span.textContent = text;
  span.className = className;
  return span;
}

// Lance une action une seule fois, quand l'élément arrive dans l'écran.
// options : threshold = la part visible demandée (.3 = 30 %), rootMargin = une marge autour de l'écran
function whenVisible(element, options, action) {
  new IntersectionObserver((entries, observer) => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    action();
  }, options).observe(element);
}


/* ---------- 2. Menu burger ---------- */
const burger = $('.btn-burger');
const menu = $('.menu');

function toggleMenu(open) {
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  menu.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
  // inert : la page derrière le menu n'est plus cliquable ni accessible au clavier
  $$('main, footer, .btn-top').forEach(el => { el.inert = open; });
}

burger.addEventListener('click', () => toggleMenu(burger.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', e => { if (e.target.closest('a')) toggleMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) { toggleMenu(false); burger.focus(); }
});
// Si on agrandit la fenêtre avec le menu ouvert, on le referme
desktop.addEventListener('change', () => toggleMenu(false));


/* ---------- 3. Accordéons (recettes et FAQ) ----------
   Le CSS anime le volet tout seul quand aria-expanded change. */
$$('.accordion').forEach((accordion, a) => {
  const buttons = $$('button', accordion);
  buttons.forEach((button, b) => {
    const panel = button.parentElement.nextElementSibling;
    panel.id = `panel-${a}-${b}`;
    button.setAttribute('aria-controls', panel.id);

    button.addEventListener('click', () => {
      const wasOpen = button.getAttribute('aria-expanded') === 'true';
      buttons.forEach(other => other.setAttribute('aria-expanded', 'false'));   // un seul volet ouvert à la fois
      button.setAttribute('aria-expanded', String(!wasOpen));
    });
  });
});

// Les cartes de recettes ne défilent plus à partir de 1024 px : la touche Tab ne s'y arrête plus
const cards = $('.cards');
const cardsInGrid = matchMedia('(min-width: 1024px)');
const updateCardsFocus = () => { cards.tabIndex = cardsInGrid.matches ? -1 : 0; };
cardsInGrid.addEventListener('change', updateCardsFocus);
updateCardsFocus();


/* ---------- 4. Bouton « retour en haut » ---------- */
// Il apparaît quand on quitte le hero
const topButton = $('.btn-top');
const toggleTopButton = () => topButton.classList.toggle('visible', scrollY > innerHeight * .6);
addEventListener('scroll', toggleTopButton, { passive: true });
addEventListener('resize', toggleTopButton);
toggleTopButton();

// Au clavier, le bouton du hero peut être caché par la section suivante : on remonte pour le voir
const heroButton = $('.hero .btn');
heroButton.addEventListener('focus', () => {
  if (heroButton.matches(':focus-visible')) scrollTo(0, 0);
});


/* ==========================================================
   ANIMATIONS : tout ce qui suit fait bouger la page
   ========================================================== */

/* ---------- 5. Calculs des animations ---------- */
// Garde un nombre entre 0 et 1
const clamp = x => Math.min(1, Math.max(0, x));
// Avancement de 0 à 1 quand x va de start à end
const progress = (x, start, end) => clamp((x - start) / (end - start));
// Courbes : ralentit à la fin / ralentit au début et à la fin
const easeOut = x => 1 - (1 - x) ** 3;
const easeInOut = x => x * x * (3 - 2 * x);


/* ---------- 6. Apparitions au défilement ---------- */
// Le grand « Larinetti » du footer : une lettre = un span
const signature = $('.signature');
signature.innerHTML = [...signature.textContent].map((l, i) => `<span style="--i:${i}">${l}</span>`).join('');

$$('[data-reveal]').forEach(el => {
  whenVisible(el, { threshold: .15, rootMargin: '0px 0px -8% 0px' }, () => el.classList.add('seen'));
});

// « L’Histoire se raconte » : chaque lettre dans un span, le CSS les allume une par une
const lettersTitle = $('.letters-title');
if (!reducedMotion.matches) {
  const sentence = lettersTitle.innerHTML.replace('<br>', ' ');
  const readable = `<span class="sr-only">${sentence}</span>`;        // le lecteur d'écran garde la phrase entière
  let i = 0;
  const visual = lettersTitle.innerHTML.split('<br>')
    .map(line => line.replace(/\S/g, l => `<span class="letter" style="--i:${i++}">${l}</span>`))
    .join('<br>');
  lettersTitle.innerHTML = `${readable}<span aria-hidden="true">${visual}</span>`;
  lettersTitle.style.setProperty('--n', i - 1);

  // L'animation part dès que le titre entre par le bas de l'écran
  whenVisible(lettersTitle, { threshold: .25 }, () => lettersTitle.classList.add('seen'));
}

// La signature est tout en bas : elle a besoin de son propre réglage
whenVisible(signature, { threshold: .3 }, () => signature.classList.add('seen'));

// Les paquets montent dans leur studio. Côte à côte sur grand écran, ils partent l'un après l'autre.
$$('.studio').forEach((studio, i) => {
  studio.classList.add('waiting');
  whenVisible(studio, { threshold: .3 }, () => {
    setTimeout(() => studio.classList.remove('waiting'), desktop.matches ? i * 120 : 0);
  });
});


/* ---------- 7. Animations liées au défilement ---------- */
const heroPhoto = $('.hero-photo img');
const why = $('.why');
const reveal = $('.reveal');
const tasteBlock = $('.taste');
const leftWords = $$('.word-left');
const rightWords = $$('.word-right');
const farfalleFrame = $('.farfalle-frame');
const farfalle = $('img', farfalleFrame);
const lettersText = $('.letters-text');
const timeBlock = $('.time');
const timeTitle = $('h2', timeBlock);
const timeText = $('p', timeBlock);
const chefFrame = $('.chef-frame');
const chef = $('img', chefFrame);
const header = $('.header');
const raceTrack = $('.race-track');
const scene = $('.scene');
const racePhoto = $('.race-photo');
const raceImage = $('img', racePhoto);
const checkerboard = $('.checkerboard');
const footer = $('.footer');
const wave = $('.wave path');

// Coupe un paragraphe en lettres. Le lecteur d'écran garde la phrase entière.
const letters = [];
function splitIntoLetters(p) {
  const sentence = p.textContent;
  const readable = createSpan(sentence, 'sr-only');
  const visual = createSpan('');
  visual.setAttribute('aria-hidden', 'true');
  sentence.split(' ').forEach((text, i) => {
    if (i) visual.append(' ');
    const word = createSpan('', 'word');
    for (const character of text) {
      const letter = createSpan(character);
      word.append(letter);
      letters.push(letter);
    }
    visual.append(word);
  });
  p.replaceChildren(readable, visual);
}

// Coupe un titre en mots, chacun derrière son cache
const words = [];
function splitIntoWords(title) {
  title.innerHTML = title.textContent.split(' ').map(word => `<span class="rising-word"><span>${word}</span></span>`).join(' ');
  words.push(...$$('.rising-word > span', title));
}

// Trajet d'une section : 0 quand elle entre par le bas, 1 quand elle sort sous le header
function travelOf(rect) {
  return clamp((innerHeight - rect.top) / (innerHeight - header.offsetHeight + rect.height));
}

function animateTaste() {
  const rect = tasteBlock.getBoundingClientRect();
  if (rect.top > innerHeight || rect.bottom < 0) return;      // hors écran : rien à calculer
  const entrance = progress(rect.top, innerHeight, header.offsetHeight);

  // a. Le titre arrive des deux côtés
  const arrival = easeOut(progress(entrance, .1, .85));
  leftWords.forEach(word => { word.style.transform = `translateX(${(arrival - 1) * 100}vw)`; });
  rightWords.forEach(word => { word.style.transform = `translateX(${(1 - arrival) * 100}vw)`; });

  // b. La photo grandit dès que le bloc entre, et tourne sans arrêt avec le défilement.
  //    Quand la section remplit l'écran, elle a exactement l'angle de la maquette.
  const size = easeOut(progress(entrance, 0, .7));
  const angle = (desktop.matches ? 3.4 : 5.7) + (travelOf(rect) - .5) * 40;
  // Une photo inclinée prend plus de place : on la réduit juste assez pour rester dans son cadre
  const radians = Math.abs(angle) * Math.PI / 180;
  const tiltedHeight = farfalle.offsetHeight * Math.cos(radians) + farfalle.offsetWidth * Math.sin(radians);
  const fit = Math.min(1, farfalleFrame.offsetHeight * 1.04 / tiltedHeight);
  farfalle.style.transform = `rotate(${angle}deg) scale(${size * fit})`;

  // c. Le texte s'allume pendant qu'il monte : il commence en bas de l'écran,
  //    et tout est lisible quand la section remplit l'écran
  const top = lettersText.getBoundingClientRect().top;
  const readCount = progress(top, innerHeight, innerHeight * .72) * (letters.length + 40);
  letters.forEach((letter, i) => { letter.style.opacity = .3 + .7 * clamp((readCount - i) / 40); });
}

let textOffset = 0;                                          // déplacement déjà appliqué au texte
function animateTime() {
  const rect = timeBlock.getBoundingClientRect();
  if (rect.top > innerHeight || rect.bottom < 0) return;
  const entrance = progress(rect.top, innerHeight, header.offsetHeight);
  const travel = travelOf(rect);

  // a. Le panneau noir arrive de la droite, en réponse au rouge collé à gauche
  timeBlock.style.transform = `translateX(${(1 - easeOut(progress(entrance, 0, .6))) * 45}%)`;

  // b. La photo grandit et s'incline dans l'autre sens que les farfalle.
  //    Dans son cadre, l'image dézoome et glisse doucement.
  const angle = (desktop.matches ? -2 : -3.5) - (travel - .5) * 20;
  chefFrame.style.transform = `rotate(${angle}deg) scale(${.7 + .3 * easeOut(progress(entrance, .1, .9))})`;
  chef.style.transform = `scale(${1.5 - .36 * progress(travel, .05, .6)}) translateY(${(.5 - travel) * 8}%)`;

  // c. Le titre monte mot par mot, puis le texte suit
  const titleProgress = progress(timeTitle.getBoundingClientRect().top, innerHeight * .95, innerHeight * .5);
  words.forEach((word, i) => { word.style.transform = `translateY(${(1 - easeOut(progress(titleProgress, i * .1, i * .1 + .5))) * 130}%)`; });
  const textProgress = easeOut(progress(timeText.getBoundingClientRect().top - textOffset, innerHeight * .95, innerHeight * .65));
  textOffset = (1 - textProgress) * 40;
  timeText.style.transform = `translateY(${textOffset}px)`;
  timeText.style.opacity = textProgress;
}

function animateOpening() {
  const top = why.getBoundingClientRect().top;
  if (top < -why.offsetHeight) return;                    // déjà passé : rien à calculer

  // Le fondu : 0 à l'arrivée, puis il grandit dès qu'on défile, jusqu'à 85 % de l'écran
  const p = progress(top, innerHeight, header.offsetHeight);
  why.style.setProperty('--fade', `${.85 * easeOut(p) * innerHeight}px`);
  heroPhoto.style.transform = `scale(${1 + p * .08})`;
}

// Coupe un texte en lignes, là où le navigateur va vraiment à la ligne.
// Le lecteur d'écran garde la phrase entière. On recommence si la largeur change.
const lineTexts = $$('h2, p', reveal).map(el => ({ el, html: el.innerHTML, sentence: el.textContent }));
function splitIntoLines() {
  lineTexts.forEach(({ el, html, sentence }) => {
    el.innerHTML = html;
    // 1. Chaque mot dans un span, pour connaître sa hauteur dans la page
    [...el.childNodes].filter(node => node.nodeType === Node.TEXT_NODE).forEach(node => {
      const parts = node.data.split(/([ \n]+)/).filter(Boolean);     // les mots et les espaces
      node.replaceWith(...parts.map(part => part.trim() ? createSpan(part) : ' '));
    });
    // 2. Les mots à la même hauteur forment une ligne
    const rows = [];
    let rowTop = null;
    $$('span', el).forEach(word => {
      if (word.offsetTop !== rowTop) { rows.push([]); rowTop = word.offsetTop; }
      rows.at(-1).push(word.textContent);
    });
    // 3. Chaque ligne passe derrière son cache
    el.replaceChildren(createSpan(sentence, 'sr-only'), ...rows.map((words, i) => {
      const row = createSpan('', 'row');
      row.setAttribute('aria-hidden', 'true');
      const line = createSpan(words.join(' '));
      line.style.setProperty('--i', i);                         // décalage de la ligne, lu par le CSS
      row.append(line);
      return row;
    }));
  });
}

// La photo de course s'ouvre depuis le centre de « L’Histoire se raconte »
function animateRace() {
  const rect = raceTrack.getBoundingClientRect();
  if (rect.top > innerHeight || rect.bottom < 0) return;
  if (getComputedStyle(scene).position !== 'sticky') { racePhoto.style.transform = 'none'; return; }
  const p = clamp((header.offsetHeight - rect.top) / (rect.height - scene.offsetHeight));
  const opening = easeInOut(progress(p, .12, .8));                            // avant .12 on lit, après .8 on regarde la photo
  racePhoto.style.transform = `rotate(${(opening - 1) * 8}deg) scale(${opening})`;
  racePhoto.style.borderRadius = `${(1 - opening) * 3}rem`;
  // La photo recule un peu dans son cadre, sans bouger de côté : la coureuse reste au centre
  raceImage.style.transform = `scale(${1.35 - .35 * p})`;
}

// La section commence à entrer dans l'écran, on attend DELAY, puis les lignes montent.
// Chaque bloc attend aussi d'être visible : on ne rate donc aucune animation.
const DELAY = 1000;                                            // en millisecondes
function playLines() {
  // L'heure de départ est fixée dès le premier mouvement de défilement
  whenVisible(why, { rootMargin: '0px 0px -1% 0px' }, () => {
    const startTime = performance.now() + DELAY;
    lineTexts.forEach(({ el }, order) => {
      whenVisible(el, { threshold: .3 }, () => {
        const remaining = startTime + order * 250 - performance.now();
        setTimeout(() => el.classList.add('seen'), Math.max(0, remaining));
      });
    });
  });
}

// Le bord haut du footer se creuse, puis rebondit comme un élastique.
// Plus on arrive vite, plus il rebondit.
let footerVisible = footer.getBoundingClientRect().top < innerHeight;
let speed = 0, lastY = scrollY, lastTime = performance.now(), bounce = 0;

function animateFooter() {
  const time = performance.now();
  if (time > lastTime) speed = (scrollY - lastY) / (time - lastTime) * 1000;   // pixels par seconde
  lastY = scrollY; lastTime = time;

  const visible = footer.getBoundingClientRect().top < innerHeight;
  if (visible && !footerVisible) startBounce(Math.min(.6, Math.max(0, speed) / 10000));
  footerVisible = visible;
}

function startBounce(momentum) {
  const l = footer.offsetWidth, h = footer.offsetHeight;
  const depth = Math.min(h * .23, innerHeight * .24);
  const strength = 1 + momentum, period = 1 - momentum;
  const offset = period / (2 * Math.PI) * Math.asin(1 / strength);
  const start = performance.now();
  cancelAnimationFrame(bounce);
  footer.classList.add('bounce');

  (function frame() {
    const t = (performance.now() - start) / 2000;                // le rebond dure 2 s
    if (t >= 1) { footer.classList.remove('bounce'); return; }
    // Élastique : une vague qui s'amortit. remaining vaut 1 au départ (creusé) et finit à 0 (plat)
    const remaining = -strength * 2 ** (-10 * t) * Math.sin((t - offset) * 2 * Math.PI / period);
    const y = depth * remaining;
    wave.setAttribute('d', `M0 0C0 0 ${l * .204} ${y} ${l / 2} ${y}S${l} 0 ${l} 0V${h}H0Z`);
    bounce = requestAnimationFrame(frame);
  })();
}

function animateOnScroll() {
  if (reducedMotion.matches) return;

  animateOpening();
  animateTaste();
  animateTime();
  animateRace();
  animateFooter();

  // Damier : il défile avec la fin de la page
  checkerboard.style.setProperty('--slide', `${-scrollY * .25}px`);
}

// Une seule mise à jour par image affichée, même si « scroll » se déclenche dix fois
let pending = false;
function requestFrame() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; animateOnScroll(); });
}

if (!reducedMotion.matches) {
  $$('.letters-text p').forEach(splitIntoLetters);
  splitIntoWords(timeTitle);
  // Les lignes dépendent de la police et de la largeur de l'écran
  let width = innerWidth;
  splitIntoLines();
  playLines();
  document.fonts.ready.then(splitIntoLines);
  addEventListener('resize', () => {
    if (innerWidth !== width) { width = innerWidth; splitIntoLines(); }
  });
}
addEventListener('scroll', requestFrame, { passive: true });
addEventListener('resize', requestFrame);
animateOnScroll();


/* ---------- 8. Écran de chargement ----------
   On attend la fin du remplissage (2,5 s, réglé dans style.css) et la photo du hero.
   Si la connexion est trop lente, on ouvre quand même au bout de 6 s. */
// Parallaxe : la position de la souris, de -1 (gauche, haut) à 1 (droite, bas)
const loader = $('.loader');
function followMouse(e) {
  loader.style.setProperty('--mouseX', e.clientX / innerWidth * 2 - 1);
  loader.style.setProperty('--mouseY', e.clientY / innerHeight * 2 - 1);
}
addEventListener('pointermove', followMouse);

const wait = ms => new Promise(done => setTimeout(done, ms));
const fillAnimations = $('.loader .fill').getAnimations().map(a => a.finished);

Promise.race([
  Promise.all([...fillAnimations, heroPhoto.decode().catch(() => {})]),
  wait(6000),
]).then(() => {
  document.documentElement.classList.remove('loading');
  removeEventListener('pointermove', followMouse);
});
