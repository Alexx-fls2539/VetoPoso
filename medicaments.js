// Aucune donnée clinique de Gemini n’est importée. Ce jeu est fictif.
window.VETO_DATA = {
  modeDemo: true,
  fiches: [
    {
      id: 'demo-01',
      fictif: true,
      publie: false,
      molecule: 'Molécule-école',
      marque: 'Véto Démo',
      presentation: 'Solution fictive',
      categories: ['Anesthésie et analgésie', 'Urgences'],
      utilisation: 'Test de navigation uniquement.',
      contreIndications: 'Exemple fictif, ne pas utiliser chez un animal.',
      concentrationMgMl: 10,
      concentrationVerifiee: true,
      protocoles: [
        {
          espece: 'Espèce fictive', indication: 'Test arithmétique', voie: 'Voie fictive', phase: '',
          posologie: '', frequence: 'Fréquence fictive', duree: '', limites: 'Ne pas utiliser en clinique.',
          doseMgKg: 2, base: 'administration',
          poidsMinKg: 1, poidsMaxKg: 30,
          source: 'Jeu de test, aucune source clinique', revuLe: 'Exemple fictif', calculAutorise: true
        }
      ]
    },
    // MODÈLE : remplis ce bloc ou copie-le pour ajouter une autre présentation.
    {
      id: 'presentation-01',
      fictif: false,
      publie: false,
      molecule: '',
      marque: '',
      presentation: '',
      categories: ['Antiparasitaires'],
      utilisation: '',
      contreIndications: '',
      concentrationMgMl: null,
      concentrationVerifiee: false,
      protocoles: [
        {
          espece: '', indication: '', voie: '', phase: '',
          posologie: '', frequence: '', duree: '', limites: '',
          doseMgKg: null, base: '',
          poidsMinKg: null, poidsMaxKg: null,
          source: '', revuLe: '', calculAutorise: false
        }
      ]
    }
  ]
};
