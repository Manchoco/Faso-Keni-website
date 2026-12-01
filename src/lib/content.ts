/**
 * Contenus éditoriaux du site. Tout ce qui vient de la page Facebook de l'ONG est
 * repris tel quel. Les éléments marqués VALIDATION ne sont pas encore approuvés
 * par la fondatrice et doivent l'être avant la mise en ligne publique.
 */

export const site = {
  name: "Faso Keni",
  tagline: "Agir pour notre village, agir pour notre avenir.",
  description:
    "Faso Keni est une organisation dédiée au développement durable et à l'amélioration des conditions de vie dans nos communautés. Ensemble, nous travaillons à bâtir un futur meilleur.",
  phoneDisplay: "05 65 60 35 89",
  phoneTel: "+2250565603589",
  // VALIDATION : confirmer que ce numéro est joignable sur WhatsApp
  whatsapp: "https://wa.me/2250565603589",
  facebook: "https://www.facebook.com/share/1Ka6PDmqh6/",
  country: "Côte d'Ivoire",
};

export const founder = {
  name: "Mariam KONÉ Epse Kamara",
  role: "Fondatrice de Faso Keni",
  // VALIDATION : texte proposé, à faire approuver par Mme KONÉ Epse Kamara avant publication.
  quote: [
    "Tout commence au village. C'est là que grandissent nos filles, que travaillent nos mères, que se transmettent nos savoirs.",
    "J'ai créé Faso Keni pour que chaque geste compte : un kit remis à une élève, une femme dont le savoir-faire est mis en lumière, un échange qui ouvre un horizon.",
    "Nous ne venons pas avec des réponses toutes faites. Nous agissons avec nos communautés, à leur rythme, pour qu'elles restent maîtresses de leur avenir.",
  ],
};

export type Chapter = {
  id: string;
  index: string;
  thread: "rose" | "jaune" | "bleu" | "anthracite";
  kicker: string;
  title: string;
  date?: string;
  place?: string;
  paragraphs: string[];
  images: { src: string; alt: string; w: number; h: number }[];
};

export const chapters: Chapter[] = [
  {
    id: "dignite",
    index: "01",
    thread: "rose",
    kicker: "Dignité des jeunes filles",
    title: "Un kit, et l'école continue.",
    date: "Vendredi 27 novembre 2026",
    place: "Bouaflé, région de la Marahoué",
    paragraphs: [
      "Dans le cadre de ses actions sociales, la fondatrice de Faso Keni a procédé, dans l'après-midi du vendredi 27 novembre 2026, à une remise de kits de serviettes hygiéniques aux élèves filles.",
      "Cette initiative, destinée à accompagner les jeunes filles dans leur quotidien scolaire, a été précédée d'une séance d'échanges enrichissante entre des professionnels et acteurs expérimentés de différents domaines, notamment celui de l'agriculture, et les élèves.",
      "À travers ce geste de solidarité, Faso Keni réaffirme son engagement en faveur du bien-être, de l'épanouissement et de l'avenir de la jeunesse féminine.",
    ],
    images: [
      { src: "/images/kits-remise.webp", alt: "Mariam KONÉ Epse Kamara sur scène lors de la remise des kits Faso Keni", w: 640, h: 1000 },
    ],
  },
  {
    id: "femmes",
    index: "02",
    thread: "jaune",
    kicker: "Le rôle des femmes",
    title: "Elles produisent. Nous les mettons en lumière.",
    date: "Blakpa Festival 2026",
    place: "Bouaflé",
    paragraphs: [
      "Karité, miel, savons, céréales, pagnes tissés : venues de plusieurs régions de Côte d'Ivoire, les productrices ont présenté leur savoir-faire au Blakpa Festival.",
      "Une célébration du patrimoine, du partage et de la cohésion, qui met également en lumière le rôle essentiel des femmes dans le développement de nos communautés.",
      "L'ONG Faso Keni a pris plaisir à accompagner ce festival et dit merci aux participantes.",
    ],
    images: [
      { src: "/images/festival-gontougo.webp", alt: "Deux productrices souriantes au stand de la région du Gontougo", w: 1365, h: 2048 },
      { src: "/images/festival-karite.webp", alt: "Une productrice présente ses produits au karité", w: 1800, h: 1200 },
      { src: "/images/festival-productrices.webp", alt: "Productrices en tenue violette derrière leur stand", w: 1800, h: 1800 },
      { src: "/images/festival-hambol.webp", alt: "Stand de la délégation du Hambol : miel, karité, céréales et pagnes tissés", w: 1365, h: 2048 },
    ],
  },
  {
    id: "patrimoine",
    index: "03",
    thread: "bleu",
    kicker: "Culture & patrimoine",
    title: "Les régions réunies autour de leurs racines.",
    date: "27 novembre 2026",
    place: "Région de la Marahoué",
    paragraphs: [
      "Le 27 novembre 2026, nous avons pris part à l'un des événements les plus attendus dans la région de la Marahoué : le BLAKPA FESTIVAL 2026.",
      "Fidèle à sa vocation, ce rendez-vous culturel a une nouvelle fois réussi à rassembler différentes régions de Côte d'Ivoire autour de leurs richesses culturelles, de leurs traditions et de leur diversité.",
    ],
    images: [
      { src: "/images/festival-masque.webp", alt: "Danse de masque lors de la cérémonie de lancement du Blakpa Festival", w: 1800, h: 1200 },
      { src: "/images/festival-tambours.webp", alt: "Percussionnistes jouant des tambours traditionnels", w: 1800, h: 1200 },
      { src: "/images/festival-accolade.webp", alt: "Accolade chaleureuse entre participantes du festival", w: 1800, h: 1800 },
    ],
  },
];

export const values = [
  { word: "Dignité", text: "Permettre à chaque fille de rester à l'école, sereinement." },
  { word: "Autonomie", text: "Valoriser le travail et le savoir-faire des femmes." },
  { word: "Transmission", text: "Faire se rencontrer les élèves et ceux qui ont l'expérience." },
  { word: "Communauté", text: "Agir avec le village, jamais à sa place." },
];
