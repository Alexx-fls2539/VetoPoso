/*
 * VÉTOPOSO — BASE DES FICHES MÉDICAMENTS
 *
 * Tu peux modifier ce fichier sans toucher à l'interface.
 * Les doses sont exprimées uniquement en mg/kg.
 * Aucun nom commercial n'est utilisé dans cette version.
 *
 * IMPORTANT : remplace les exemples par tes propres données vérifiées.
 * Une fiche peut contenir plusieurs protocoles selon l'espèce,
 * l'indication, l'effet recherché ou la voie d'administration.
 */

const DRUGS = [
  {
    id: "exemple-molecule",
    molecule: "Exemple de molécule",
    category: "Anesthésie & Analgésie",
    categoryEmoji: "💤",
    species: ["Chien", "Chat"],

    // Les protocoles sont les différentes posologies possibles.
    protocols: [
      {
        id: "exemple-protocole-1",
        title: "Exemple — protocole à compléter",
        emoji: "💉",
        species: ["Chien", "Chat"],
        indication: "À compléter : effet recherché ou indication.",
        route: "IV / IM / SC",

        // Pour une dose fixe : doseMin et doseMax ont la même valeur.
        // Pour une fourchette : renseigne une valeur minimale et maximale.
        doseMin: null,
        doseMax: null,
        doseUnit: "mg/kg",

        frequency: "À compléter",
        duration: "À compléter",
        notes: "À compléter",
        calculatorEnabled: false
      }
    ],

    indications: "À compléter.",
    contraindications: "À compléter.",
    precautions: "À compléter.",
    interactions: "À compléter.",
    notes: "À compléter.",
    references: "À compléter."
  }

  /*
   * MODÈLE À COPIER POUR AJOUTER UNE FICHE
   *
   * ,{
   *   id: "nom-molecule",
   *   molecule: "Nom de la molécule",
   *   category: "Urgence & Réanimation",
   *   categoryEmoji: "🚨",
   *   species: ["Chien", "Chat"],
   *
   *   protocols: [
   *     {
   *       id: "nom-molecule-protocole-1",
   *       title: "Effet recherché ou indication",
   *       emoji: "💉",
   *       species: ["Chien"],
   *       indication: "Description de l'indication.",
   *       route: "IV",
   *       doseMin: 0.1,
   *       doseMax: 0.2,
   *       doseUnit: "mg/kg",
   *       frequency: "À compléter",
   *       duration: "À compléter",
   *       notes: "À compléter",
   *       calculatorEnabled: true
   *     },
   *     {
   *       id: "nom-molecule-protocole-2",
   *       title: "Autre effet recherché",
   *       emoji: "💊",
   *       species: ["Chat"],
   *       indication: "Autre indication.",
   *       route: "PO",
   *       doseMin: 0.2,
   *       doseMax: 0.2,
   *       doseUnit: "mg/kg",
   *       frequency: "À compléter",
   *       duration: "À compléter",
   *       notes: "À compléter",
   *       calculatorEnabled: true
   *     }
   *   ],
   *
   *   indications: "Indications générales.",
   *   contraindications: "Contre-indications.",
   *   precautions: "Précautions d'emploi.",
   *   interactions: "Interactions éventuelles.",
   *   notes: "Notes personnelles.",
   *   references: "Référence et date de vérification."
   * }
   */
];

// Configuration des catégories affichées sur l'accueil.
const CATEGORIES_CONFIG = [
  {
    name: "Anesthésie & Analgésie",
    emoji: "💤",
    className: "category-anesthesia"
  },
  {
    name: "Urgence & Réanimation",
    emoji: "🚨",
    className: "category-emergency"
  },
  {
    name: "Anti-infectieux",
    emoji: "🦠",
    className: "category-infectious"
  },
  {
    name: "Antiparasitaires",
    emoji: "🐛",
    className: "category-parasites"
  },
  {
    name: "Anti-inflammatoires",
    emoji: "🔥",
    className: "category-inflammatory"
  },
  {
    name: "Digestif & Divers",
    emoji: "🩺",
    className: "category-digestive"
  }
];

const SPECIES_CONFIG = [
  { name: "Toutes", emoji: "🐾" },
  { name: "Chien", emoji: "🐕" },
  { name: "Chat", emoji: "🐈" },
  { name: "NAC", emoji: "🐇" },
  { name: "Équin", emoji: "🐎" },
  { name: "Bovin", emoji: "🐄" }
];
