/* ==========================================================
   LARINETTI
   1. Menu mobile
   2. Recettes : changer de plat
   3. Accordéon des questions
   4. Bouton « retour en haut »
   5. Animations des textes et des images
   6. Fondu du hero
   7. Photo de course
   8. Écran de chargement
   ========================================================== */

/* ---------- 1. Menu mobile ---------- */
const burger = document.querySelector('.btn-burger');
const menu = document.querySelector('.menu');
const behindMenu = document.querySelectorAll('main, footer, .btn-top');

// isOpen vaut true pour ouvrir le menu, false pour le fermer
function setMenu(isOpen) {
  document.body.classList.toggle('menu-open', isOpen);          // style.css montre ou cache le menu
  burger.setAttribute('aria-expanded', isOpen);
  burger.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
  // inert : la page derrière le menu n'est plus cliquable, ni accessible au clavier
  behindMenu.forEach(element => { element.inert = isOpen; });
}

burger.addEventListener('click', () => {
  const isOpen = document.body.classList.contains('menu-open');
  setMenu(!isOpen);
});

// Un clic sur un lien du menu, ou sur le logo, le referme
document.querySelectorAll('.menu a, .logo').forEach(link => {
  link.addEventListener('click', () => setMenu(false));
});

// La touche Échap aussi
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
    setMenu(false);
    burger.focus();
  }
});

// Et si on agrandit la fenêtre jusqu'au format ordinateur
matchMedia('(min-width: 768px)').addEventListener('change', () => setMenu(false));


/* ---------- 2. Recettes : changer de plat ----------
   Un clic sur une photo, ou un swipe au doigt, fait tourner les trois photos comme un paquet de cartes. */
const deck = document.querySelector('.dishes');
const dishes = document.querySelectorAll('.dish');
const recipes = document.querySelectorAll('.recipe');

// Où va chaque photo quand on fait venir au centre celle de droite, ou celle de gauche
const nextPlaces = {
  right: { right: 'main', main: 'left', left: 'right' },
  left: { left: 'main', main: 'right', right: 'left' },
};

// side : 'left' ou 'right', le côté de la photo à mettre au centre
function showDish(side) {
  dishes.forEach(dish => {
    dish.dataset.place = nextPlaces[side][dish.dataset.place];
    const isMain = dish.dataset.place === 'main';
    dish.setAttribute('aria-pressed', isMain);                  // dit aux lecteurs d'écran quelle photo est choisie
    if (isMain) {
      // On affiche la recette de la photo choisie, on cache les autres
      recipes.forEach(recipe => { recipe.hidden = recipe.id !== 'recipe-' + dish.dataset.recipe; });
    }
  });
}

dishes.forEach(dish => {
  dish.addEventListener('click', () => {
    if (dish.dataset.place !== 'main') showDish(dish.dataset.place);
  });
});

// Le swipe : les photos suivent le doigt, puis on change de plat si le geste est assez long
let startX = null;                                              // où le doigt s'est posé (null = pas de doigt)

function endSwipe() {
  startX = null;
  deck.classList.remove('swiping');
  deck.style.removeProperty('--drag');
}

deck.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch' || !event.isPrimary) return; // le doigt seulement, pas la souris
  startX = event.clientX;
  deck.classList.add('swiping');
});
deck.addEventListener('pointermove', event => {
  if (startX !== null) deck.style.setProperty('--drag', `${event.clientX - startX}px`);
});
deck.addEventListener('pointerup', event => {
  if (startX === null) return;
  const distance = event.clientX - startX;
  endSwipe();
  if (distance < -40) showDish('right');                        // vers la gauche : la photo de droite arrive
  if (distance > 40) showDish('left');
});
deck.addEventListener('pointercancel', endSwipe);               // le doigt défile la page : on annule


/* ---------- 3. Accordéon des questions ---------- */
const questions = document.querySelectorAll('.accordion button');

questions.forEach(question => {
  question.addEventListener('click', () => {
    const wasOpen = question.getAttribute('aria-expanded') === 'true';
    // On referme tout, puis on ouvre la question cliquée : une seule réponse à la fois.
    // Le CSS regarde aria-expanded pour ouvrir la réponse et changer le + en −.
    questions.forEach(other => other.setAttribute('aria-expanded', false));
    question.setAttribute('aria-expanded', !wasOpen);
  });
});


/* ---------- 4. Bouton « retour en haut » ---------- */
// Il apparaît quand on a dépassé la moitié du premier écran
const topButton = document.querySelector('.btn-top');

function updateTopButton() {
  topButton.classList.toggle('visible', scrollY > innerHeight / 2);
}
addEventListener('scroll', updateTopButton, { passive: true });
updateTopButton();

/* ---------- 5. Animations des textes et des images ----------
   Le CSS fait le mouvement (style.css, partie 13). Ici, on ajoute seulement
   la classe .visible, une seule fois, quand l'élément entre dans l'écran. */

// Les gros titres : on met chaque lettre dans un <span>, sans toucher aux <br>
document.querySelectorAll('.blur-title').forEach(title => {
  // Le lecteur d'écran lit la phrase entière, pas lettre par lettre
  if (!title.hasAttribute('aria-hidden')) title.setAttribute('aria-label', title.textContent);
  let count = 0;
  [...title.childNodes].filter(node => node.nodeType === Node.TEXT_NODE).forEach(node => {
    node.replaceWith(...[...node.data].map(letter => {
      if (!letter.trim()) return letter;                        // un espace reste un espace
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = letter;
      span.style.setProperty('--i', count++);                   // le numéro de la lettre, lu par le CSS
      return span;
    }));
  });
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  });
}, { threshold: .15 });                                         // .15 = 15 % de l'élément est visible

// Appelée à la fin du chargement (partie 8) : avant, le panneau rouge cacherait les animations
function startAnimations() {
  document.querySelectorAll('.reveal, .blur-title, .fade-image').forEach(element => observer.observe(element));
}


/* ---------- 6. Fondu du hero ----------
   Le bas de la photo devient crème pendant que le constat monte par-dessus. */
const hero = document.querySelector('.hero');
const why = document.querySelector('.why');

function fadeHero() {
  // 0 tout en haut de la page, 1 quand on a défilé de la hauteur du hero
  const x = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
  why.style.setProperty('--fade', 1 - (1 - x) ** 3);            // grandit vite, puis ralentit
}
addEventListener('scroll', fadeHero, { passive: true });
fadeHero();

// Au clavier, le bouton du hero peut être caché par le constat : on remonte pour le voir
const heroButton = document.querySelector('.hero .btn');
heroButton.addEventListener('focus', () => {
  if (heroButton.matches(':focus-visible')) scrollTo(0, 0);
});


/* ---------- 7. Photo de course ----------
   Elle s'ouvre depuis le centre de « L'histoire se raconte » pendant qu'on défile. */
const raceTrack = document.querySelector('.race-track');
const scene = document.querySelector('.scene');
const racePhoto = document.querySelector('.race-photo');

function openRacePhoto() {
  // Sur un écran très bas, la scène n'est pas collée : la photo reste simplement affichée
  if (getComputedStyle(scene).position !== 'sticky') { racePhoto.style = ''; return; }

  // Où en est-on dans .race-track ? 0 = au début, 1 = à la fin
  const scrolled = scene.offsetTop / (raceTrack.offsetHeight - scene.offsetHeight);
  // La photo s'ouvre entre 12 % (avant, on lit le texte) et 80 % (après, on regarde la photo)
  const x = Math.min(1, Math.max(0, (scrolled - .12) / (.8 - .12)));
  const opening = x * x * (3 - 2 * x);                          // départ et arrivée en douceur
  racePhoto.style.transform = `rotate(${(opening - 1) * 8}deg) scale(${opening})`;
  racePhoto.style.borderRadius = `${(1 - opening) * 3}rem`;
}

addEventListener('scroll', openRacePhoto, { passive: true });
addEventListener('resize', openRacePhoto);
openRacePhoto();


/* ---------- 8. Écran de chargement ---------- */
const loader = document.querySelector('.loader');
const heroImage = document.querySelector('.hero img');

// Le relief et le logo suivent la souris : de -1 (gauche, haut) à 1 (droite, bas)
function followMouse(event) {
  loader.style.setProperty('--mouseX', event.clientX / innerWidth * 2 - 1);
  loader.style.setProperty('--mouseY', event.clientY / innerHeight * 2 - 1);
}

function openPage() {
  document.documentElement.classList.remove('loading');
  history.scrollRestoration = 'auto';                           // le bouton Retour ramène là où on était
  removeEventListener('pointermove', followMouse);
  startAnimations();
}

// Juste avant de recharger la page, on oublie la position : elle repartira du haut
addEventListener('pagehide', () => { history.scrollRestoration = 'manual'; });

if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  openPage();                                                   // animations coupées : pas d'écran de chargement
} else {
  addEventListener('pointermove', followMouse);
  // On ouvre la page quand le logo est rempli (2,5 s, réglé dans style.css) et la photo du hero prête.
  // Si la connexion est trop lente, on ouvre quand même au bout de 6 s.
  const logoFilled = loader.querySelector('svg').getAnimations().map(animation => animation.finished);
  Promise.all([...logoFilled, heroImage.decode().catch(() => {})]).then(openPage);
  setTimeout(openPage, 6000);
}
