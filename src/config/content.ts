/**
 * ─────────────────────────────────────────────────────────────
 *  TOUT LE CONTENU DU SITE
 *
 *  Aucune chaîne de caractères visible n'est écrite dans les
 *  composants : tout est ici. Réécrire le site, ou le traduire
 *  dans une autre langue, ne demande de toucher qu'à ce fichier.
 *
 *  Typographie française : on utilise l'espace fine insécable
 *  ( ) avant ? ! ; : et à l'intérieur des guillemets « ».
 *  C'est ce qui évite qu'un « ? » se retrouve seul en début de
 *  ligne, et c'est le détail qui distingue un texte composé
 *  d'un texte simplement tapé.
 * ─────────────────────────────────────────────────────────────
 */

/**
 * Espace insécable avant ? ! ; :
 *
 * U+00A0 et non U+202F (espace fine insécable) : la fine est typographiquement
 * plus juste, mais Bricolage Grotesque ne la dessine pas — elle tombe alors à
 * une largeur nulle et le « ? » se colle au mot. L'insécable classique est
 * un peu plus large, mais elle est présente dans toutes les fontes.
 */
const NB = " ";

/** L'objet 3D auquel chaque service correspond dans la scène WebGL. */
export type ObjectKey = "web" | "bio" | "card" | "qr" | "cv" | "label";

export type Service = {
  key: ObjectKey;
  /** Étiquette courte en majuscules, ex. « WEB ». */
  code: string;
  /** Numéro affiché dans le showcase, ex. « 01 ». */
  index: string;
  title: string;
  /** Phrase-signature utilisée en grand dans le showcase. */
  statement: string;
  /** Description au niveau de la carte. */
  description: string;
  /** Livrables concrets — c'est ce qui rend l'offre crédible. */
  deliverables: string[];
};

export const services: Service[] = [
  {
    key: "web",
    code: "WEB",
    index: "01",
    title: "Sites web & Landing pages",
    statement: "De l'idée à l'interface.",
    description:
      "Des sites et des landing pages rapides et responsives, construits autour d'un seul objectif : être compris, et être retenus.",
    deliverables: ["Site multi-pages", "Landing page", "Structure du contenu", "Intégration responsive"],
  },
  {
    key: "bio",
    code: "BIO",
    index: "02",
    title: "Bio sites personnels",
    statement: "Votre identité, un seul lien.",
    description:
      "Un lien en bio qui vous ressemble vraiment. Pas une liste de boutons gris — un petit morceau d'internet réellement dessiné.",
    deliverables: ["Page bio sur mesure", "Gestion des liens", "Pensé mobile d'abord", "Prêt pour les statistiques"],
  },
  {
    key: "card",
    code: "CARD",
    index: "03",
    title: "Cartes de visite digitales",
    statement: "Le networking, repensé.",
    description:
      "Un scan, une pression, et vos coordonnées, vos liens et votre identité arrivent dans le téléphone d'en face. Sans papier, sans friction.",
    deliverables: ["Page carte digitale", "Contact vCard", "Compatible QR et NFC", "Lien court à partager"],
  },
  {
    key: "qr",
    code: "QR",
    index: "04",
    title: "Expériences QR sur mesure",
    statement: "Un scan qui a été dessiné.",
    description:
      "Des QR codes qui portent votre identité au lieu de la casser — stylisés, à vos couleurs, et qui mènent vers quelque chose qui mérite d'être ouvert.",
    deliverables: ["QR personnalisé", "Fichiers print et web", "Page de destination", "Lien modifiable"],
  },
  {
    key: "cv",
    code: "CV",
    index: "05",
    title: "CV & Portfolio professionnels",
    statement: "Lu en six secondes. Retenu bien plus longtemps.",
    description:
      "Un CV construit sur une vraie hiérarchie typographique, et un portfolio qui présente votre travail comme un travail — pas comme un dossier.",
    deliverables: ["CV prêt à imprimer (PDF)", "CV en ligne", "Mise en page portfolio", "Fichiers modifiables"],
  },
  {
    key: "label",
    code: "LABEL",
    index: "06",
    title: "Étiquettes digitales & imprimables",
    statement: "La petite surface qui vend le produit.",
    description:
      "Étiquettes, stickers et encarts packaging pensés pour les deux secondes que quelqu'un passe réellement à les regarder.",
    deliverables: ["Création de l'étiquette", "Fichiers prêts à imprimer", "Déclinaisons de format", "Mockups digitaux"],
  },
];

export const processSteps = [
  {
    index: "01",
    title: "DÉCOUVRIR",
    line: "On comprend l'idée.",
    body: "Une courte conversation sur ce que vous faites, pour qui, et ce qui doit se passer quand quelqu'un le découvre. Sans formulaire, sans jargon.",
  },
  {
    index: "02",
    title: "CONCEVOIR",
    line: "On dessine l'expérience.",
    body: "La structure d'abord, puis la typographie, la couleur et le mouvement. Vous voyez la direction tôt et vous l'orientez avant que quoi que ce soit ne soit construit.",
  },
  {
    index: "03",
    title: "CONSTRUIRE",
    line: "On transforme le concept en réalité.",
    body: "Un code propre et rapide — responsive, accessible, et assez léger pour s'ouvrir instantanément sur un téléphone avec deux barres de réseau.",
  },
  {
    index: "04",
    title: "LIVRER",
    line: "Vous recevez un produit digital fini.",
    body: "En ligne, exporté, et à vous. Avec les fichiers, les accès et une prise en main pour que vous puissiez le faire vivre sans moi.",
  },
] as const;

export type Project = {
  title: string;
  category: string;
  /** Note de concept. Chaque projet est présenté comme un concept — rien n'est présenté comme un vrai client. */
  note: string;
  /** Palette utilisée pour le visuel généré (aucune photo de banque d'images nulle part). */
  hues: [string, string];
  objectKey: ObjectKey;
};

export const projects: Project[] = [
  {
    title: "Portfolio personnel",
    category: "Site web",
    note: "Un portfolio éditorial où les projets défilent comme les pages d'un magazine.",
    hues: ["#3b5bff", "#0a0a12"],
    objectKey: "web",
  },
  {
    title: "Marque de mode",
    category: "Identité visuelle",
    note: "Un système d'identité monochrome bâti autour d'un caractère typographique très affirmé.",
    hues: ["#b9a7ff", "#111018"],
    objectKey: "label",
  },
  {
    title: "Carte digitale restaurant",
    category: "Carte digitale",
    note: "Menu, adresse et réservation en une pression — pensé pour une table, pas pour un bureau.",
    hues: ["#ff9d5c", "#140f0c"],
    objectKey: "card",
  },
  {
    title: "CV étudiant",
    category: "CV & Portfolio",
    note: "Une page, une hiérarchie stricte, construite pour qu'un recruteur trouve la réponse en six secondes.",
    hues: ["#8fb0ff", "#0b1013"],
    objectKey: "cv",
  },
  {
    title: "Expérience QR beauté",
    category: "Expérience QR",
    note: "Un scan sur le packaging qui ouvre un guide de rituel plutôt qu'une fiche produit.",
    hues: ["#ff7bc6", "#160d14"],
    objectKey: "qr",
  },
  {
    title: "Bio site personnel",
    category: "Bio site",
    note: "Un lien en bio qui a une âme : du mouvement, de la profondeur, et une seule action claire.",
    hues: ["#5b8cff", "#0a0f1a"],
    objectKey: "bio",
  },
];

export const audiences = [
  {
    label: "POUR LES CRÉATEURS",
    note: "Musiciens, photographes, monteurs — tous ceux dont le travail mérite autre chose qu'un fil d'actualité.",
  },
  {
    label: "POUR LES ÉTUDIANTS",
    note: "Un CV et un portfolio qui survivent aux dix premières secondes d'attention d'un recruteur.",
  },
  {
    label: "POUR LES ENTREPRENEURS",
    note: "La première surface crédible d'une idée neuve — landing page, carte, identité.",
  },
  {
    label: "POUR LES MARQUES",
    note: "Des systèmes d'identité digitale, des pages de campagne et des packagings qui tiennent ensemble.",
  },
  {
    label: "POUR LES PETITS COMMERCES",
    note: "Menus, étiquettes, expériences QR et sites qui font franchir la porte.",
  },
] as const;

/** Options proposées dans le formulaire de demande. */
export const budgets = ["Je ne sais pas encore", "Essentiel", "Standard", "Étendu", "À discuter"] as const;
export const deadlines = ["Dès que possible", "Sous 2 semaines", "Sous un mois", "Flexible"] as const;

/**
 * Tous les textes d'interface, section par section.
 * Les tableaux `lines` sont des retours à la ligne voulus dans les grands
 * titres — le découpage est décidé ici, pas mesuré dans le navigateur.
 */
export const copy = {
  hero: {
    label: "STUDIO DE CRÉATION DIGITALE",
    titleLines: ["Votre idée", "mérite une", "forme digitale."],
    subtitle:
      "Sites web, identités digitales et expériences sur mesure, conçus autour de vous.",
    primaryCta: "Démarrer un projet",
    secondaryCta: "Explorer le studio",
    scroll: "Défiler",
  },

  create: {
    label: "Ce que je crée",
    titleLines: ["Pas de templates.", "Des objets digitaux", "faits pour vous."],
    intro:
      "Chaque pièce est construite de zéro autour d'une personne ou d'une activité — son contenu, son public, ce qu'elle doit exactement accomplir. Rien ici n'est un thème dont on a changé les couleurs.",
    explore: "Découvrir",
  },

  services: {
    label: "Services",
    serviceWord: "SERVICE",
    cta: "Demander ce service",
  },

  lab: {
    label: "Le laboratoire digital",
    titleLines: ["Quelque part", "entre le design", "et la technologie."],
    intro:
      "Un espace de travail pour les choses qui n'ont pas encore de brief — des codes qui bougent, des interfaces qui n'existent que pour tester une idée, des mises en page faites pour voir jusqu'où une seule typographie peut porter une page.",
    pieces: {
      qr: { title: "QR animé", tag: "Expérimentation" },
      card: { title: "Carte digitale", tag: "Prototype" },
      web: { title: "Mini interface", tag: "Étude UI" },
      cv: { title: "Système de CV", tag: "Mise en page" },
      label: { title: "Série d'étiquettes", tag: "Impression" },
      bio: { title: "Bio site", tag: "Concept" },
    },
  },

  process: {
    label: "Processus",
    titleLines: ["Quatre étapes.", "Aucun mystère."],
  },

  work: {
    label: "Expérimentations choisies",
    titleLines: ["Des concepts faits", "pour être regardés", "vraiment."],
    intro:
      "Ce sont des concepts personnels, pas des projets clients — chacun réalisé pour résoudre un problème précis : comment un menu se comporte sur un téléphone posé sur une table, comment un CV survit à une lecture de six secondes.",
    badge: "Concept",
    view: "Voir le projet",
  },

  audience: {
    label: "Pour qui" + NB + "?",
    statementLines: ["Vous apportez l'idée.", "Je construis sa", "forme digitale."],
  },

  contact: {
    label: "Contact",
    titleLines: ["Une idée" + NB + "?", "Rendons-la", "digitale."],
    intro:
      "Dites-moi en une phrase ce dont vous avez besoin. Si je suis la bonne personne pour le construire, vous aurez un plan et un prix en retour rapidement.",
    cta: "Démarrer un projet",
    formTitle: "Ou écrivez-moi ici",
    privacy: "Ouvre WhatsApp — rien n'est stocké sur ce site",
    submit: "Envoyer la demande",
    sentTitle: "Votre message est prêt.",
    sentBody:
      "WhatsApp devrait s'être ouvert avec tout déjà rempli. Si rien ne s'est passé, écrivez à",
    sendAnother: "Envoyer un autre message",
  },

  nav: {
    cta: "Démarrer un projet",
    open: "Ouvrir le menu",
    close: "Fermer le menu",
    home: "accueil",
    primary: "Navigation principale",
    skip: "Aller au contenu",
  },

  footer: {
    statement: "Votre idée mérite une forme digitale.",
    cta: "Démarrer un projet",
    navigate: "Navigation",
    services: "Services",
    contact: "Contact",
    credit: "Conçu et développé en interne",
  },

  request: {
    step: (n: number) => `Étape ${n} sur 2`,
    sent: "Envoyé",
    titleBrief: "De quoi avez-vous besoin" + NB + "?",
    titleContact: "Comment vous joindre" + NB + "?",
    titleSent: "Votre demande est prête.",
    continue: "Continuer",
    back: "Retour",
    submit: "Envoyer la demande",
    close: "Fermer",
    closeDialog: "Fermer la fenêtre",
    sentWhatsapp:
      "WhatsApp devrait s'être ouvert avec votre demande déjà remplie — il ne reste qu'à envoyer.",
    sentEmail:
      "Votre logiciel de messagerie devrait s'être ouvert avec la demande prête à partir.",
    sentFallback: "Si rien ne s'est passé, écrivez à",
    channel: "Envoyer via",
  },

  form: {
    name: "Nom",
    email: "E-mail",
    service: "Service",
    budget: "Budget",
    deadline: "Délai",
    need: "De quoi avez-vous besoin" + NB + "?",
    message: "Parlez-moi de votre projet.",
    selectService: "Choisir un service",
    somethingElse: "Autre chose",
    none: "—",
    notSpecified: "Non précisé",
  },

  errors: {
    name: "Merci d'indiquer votre nom.",
    email: "Merci d'indiquer un e-mail.",
    emailInvalid: "Cet e-mail semble incomplet.",
    message: "Dites-moi quelques mots sur le projet.",
  },

  /** États du curseur personnalisé. */
  cursor: {
    view: "voir",
    explore: "explorer",
    open: "ouvrir",
  },
} as const;
