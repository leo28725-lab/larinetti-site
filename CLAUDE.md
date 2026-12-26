# Larinetti, le site des pâtes pour coureurs

Projet d'école : une maquette Figma, puis un site HTML/CSS/JS.
**Rendu : lundi 4 janvier 2027, avant 9 h.** Consigne complète : `Contexte/Exo Web.txt` (en local seulement).

## Règle n° 1 : Léo code, Claude assiste
Léo écrit le site en HTML, CSS et JavaScript, sans framework ni bibliothèque. Claude est son assistant.
- **Par défaut, ne pas écrire ni modifier les fichiers du site.** Le faire seulement si Léo le demande clairement (« écris-le », « corrige-le »), et uniquement sur la partie demandée.
- **Pour une nouvelle partie :** expliquer l'idée, découper en petites étapes, nommer les balises, propriétés ou fonctions utiles, puis laisser Léo essayer.
- **Si Léo bloque :** donner d'abord un indice, puis un court exemple à adapter, puis la solution expliquée s'il la demande.
- **Pour un bug :** montrer la ligne en cause et dire pourquoi, Léo corrige.
- **Relire son code quand il le demande :** ce qui marche, ce qui casse, ce qui s'écarte de la consigne, par ordre d'importance.
- Claude peut lire les fichiers et tester la page sans demander.

## Où on en est (26/12/2026)
- `prototype/` : le site de Léo, celui qui sera rendu. C'est Léo qui écrit `index.html`, `style.css` et `script.js`.
- `prototype-IA/` : première maquette interactive, écrite par Claude pour juger l'idée. Elle sert seulement de référence.
- **Idée du site :** on suit une course. Le coureur avance sur une ligne rouge au scroll, de 0 à 42,195 km.
- **Prochaine étape :** avis de Léo sur l'idée, puis Figma 390, Figma 1440, photos, code final, tests sur téléphone, rendu.
- **Contenus inventés, à valider par Léo :** recette, temps de cuisson, lieux de vente, adresse mail.
- **Défauts de `prototype-IA/`, à ne pas reproduire :** « km » en 12 px sous les bornes mobiles, liens du footer vides, apparition au scroll limitée au récit.

## À rendre
- [ ] Figma mobile : frame de 390 px, toute la page (à faire en premier)
- [ ] Figma desktop : frame de 1440 px, toute la page
- [ ] Lien Figma partagé en « peut commenter » (par Léo)
- [ ] Site fidèle à la maquette, sur mobile et desktop
- [ ] Dépôt GitHub passé en public le jour du rendu, si possible avec GitHub Pages (autre option de la consigne : zip `NOM_Prenom_Marque-pates`)

### Sections
- [ ] Header : logo et menu, burger sur mobile
- [ ] Hero : grand visuel, accroche, bouton d'action
- [ ] La marque : histoire et valeurs
- [ ] La gamme : 3 à 6 cartes (photo, nom, description courte, prix ou format)
- [ ] Une recette : ingrédients et étapes
- [ ] Où nous trouver / contact
- [ ] Footer : réseaux sociaux et mentions légales

### Figma
- [ ] Tout en auto layout
- [ ] Couleurs et styles de texte enregistrés et nommés, comme les variables CSS
- [ ] 2 polices maximum, prises sur Google Fonts
- [ ] Espacements : 8, 16, 24, 32, 48, 64 px
- [ ] Calques nommés comme les classes CSS (`hero`, `card-produit`, `btn-primary`)
- [ ] Texte de 16 px minimum sur mobile, bon contraste, boutons de 44 × 44 px minimum
- [ ] De vrais textes courts, pas de lorem ipsum

### Code
- [ ] `index.html`, `style.css`, `script.js` et un dossier `images/`
- [ ] HTML sémantique (`header`, `nav`, `main`, `section`, `article`, `footer`), un seul `h1`
- [ ] CSS mobile first, puis `@media (min-width: …)`
- [ ] Couleurs, polices et espacements en variables dans `:root`
- [ ] Images en WebP ou JPG compressé, avec un `alt`
- [ ] JS : burger (obligatoire), filtres de la gamme, accordéon, retour en haut, apparition des sections au scroll

## La marque
- **Cible :** coureurs amateurs de 20 à 35 ans. Persona : Hugo, 27 ans, 4 à 5 séances par semaine, prépare le marathon de Nice.
- **Constat :** il compte les glucides et oublie le goût. Chaque choix doit répondre à ça.
- **Signature :** « Pasta per correre. »
- **Récit :** « Pour Marinetti, les pâtes étaient un boulet dans l'estomac. C'est là qu'on a mis le L. Et il court. »
- **Marinetti :** en 1930, il voulait abolir les pâtes. La marque le réfute, elle ne lui rend jamais hommage. Aucun code visuel futuriste ou fasciste.
- **Ton :** tutoiement, phrases courtes et concrètes. Le plaisir d'abord, les chiffres ensuite.

## Le style
- **Couleurs :** crème `#FAE9E9`, rouge `#931821`, vin `#702027`, sombre `#1B0B0C`, rose `#E6BFC2` (ligne pas encore courue).
- **Équilibre :** 60 % crème, 30 % rouge, 10 % sombre. Jamais de texte vin sur rouge ni rouge sur vin : illisible.
- **Rouge :** les sources se contredisent (`#93151D` dans les notes, `#B3151D` dans la charte en ligne). `#931821` est le choix par défaut, Léo peut le changer.
- **Polices :** Jost pour le nom et les titres (remplace Futura), Exo 2 pour les textes et les chiffres (remplace Carbon).
- **Logo :** le coureur porte le L au niveau du ventre. Ne jamais le pivoter, le déformer ou le cerner d'un contour. Reprendre les SVG de `prototype-IA/index.html`, ne pas retaper le nom.
- **Tracé :** part d'un point, épaisseur constante, virages ronds, jamais coupé. Les courbes de relief ne passent jamais derrière un texte.
- **À éviter :** cartes toutes identiques avec ombre, petits titres en capitales au-dessus des titres, emojis en guise d'icônes, la même animation partout.

## Comment travailler avec Léo
- Répondre en français, simplement. Les exemples de code sont courts, commentés en français et expliqués.
- **Léo fait les mises en situation** (paquets, maillot, affiche, plat). Laisser un emplacement aux bonnes proportions, ne rien dessiner à la place.
- **Raconter la marque en quelques lignes**, avec un fait vérifié, jamais en schéma.
- **Ne pas modifier les diapos faites par Léo** dans le deck (parties 1 à 7).
- Avant de livrer un visuel, le critiquer avec les skills de design (`design:design-critique`, `impeccable`, `design:accessibility-review`), corriger, puis montrer.
- Tester en 390 et 1440 px, au clavier, et avec `prefers-reduced-motion`.
- Le dépôt deviendra public : aucune donnée personnelle, et `Contexte/` n'y va pas.

## Sources
- Deck de la marque : https://www.figma.com/slides/eQ9NYOT2HRBQgKIa3NbVUh/Larinetti
- Maquette en ligne (privée, même code que `prototype-IA/` au 26/12) : https://claude.ai/artifact/DGx7PbP1NuzgQbsVp78qT3
- Charte en ligne (essai de décembre, son logo et son rouge diffèrent du deck) : https://claude.ai/artifact/SgKb88BdiqGfH3sgXZERTG
- Dossier DA et logo : `~/Desktop/Itecom 3D/DN2/`
- Notes : `~/OneDrive/Documents/Obsidian Vault/pâte/`
- Citation de Marinetti : https://www.memofonte.it/files/Progetti/Futurismo/Manifesti/II/204.pdf
- À ignorer : `design-system/` de l'ancien projet, mauvaises couleurs et polices.
