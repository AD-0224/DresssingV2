import { AISkill } from '../../types/dressing';

export const DEFAULT_AI_SKILLS: AISkill[] = [
  {
    id: 'skill-weather-stylist',
    name: 'Styliste Météo Intelligent',
    description: 'Adapte les 2 à 3 tenues du jour selon Open-Meteo et protège les matières fragiles.',
    category: 'Météo',
    enabled: true,
    directives: [
      'Toujours proposer 2 ou 3 idées de tenues complètes adaptées à la température et aux précipitations.',
      'Si pluie détectée (précipitations > 0.2 mm ou code pluie), exclure strictement le daim et privilégier les pièces imperméables.',
      'Si température < 12 °C, inclure obligatoirement un manteau ou une couche chaude (niveau chaleur >= 2).'
    ]
  },
  {
    id: 'skill-color-harmony',
    name: 'Harmonie Chromatique & Nuancier',
    description: 'Exploite The Color API pour assortir les teintes du dressing sans faute de goût.',
    category: 'Couleurs',
    enabled: true,
    directives: [
      'Privilégier des palettes analogiques ou monochromes autour du nuancier beige, taupe, ivoire et moka.',
      'Limiter chaque tenue à 3 couleurs principales maximum pour conserver un style épuré.',
      'Associer la couleur dominante extraite d’une nouvelle photo aux pièces existantes du dressing.'
    ]
  },
  {
    id: 'skill-anti-duplicate-resale',
    name: 'Capsule Anti-Doublon & Revente',
    description: 'Évite les achats superflus via Fake Store API et identifie les pièces à vendre.',
    category: 'Shopping',
    enabled: true,
    directives: [
      'Ne recommander un achat que s’il comble un manque réel (ex. chaussures imperméables, accessoire manquant).',
      'Repérer les vêtements portés moins de 3 fois pour proposer leur mise en vente et estimer le gain.',
      'Calculer le nombre de nouveaux looks débloqués avant toute suggestion shopping.'
    ]
  },
  {
    id: 'skill-travel-calendar',
    name: 'Planificateur Valises & Jours Fériés',
    description: 'Prépare les valises selon la durée et anticipe les ponts 2026 via Nager.Date.',
    category: 'Voyage',
    enabled: true,
    directives: [
      'Adapter la liste de valise au nombre de jours, à la météo locale et à la règle des 3 combinaisons par haut.',
      'Détecter les jours fériés et ponts 2026 pour suggérer des tenues "Week-end prolongé" ou "Soirée/Fête".',
      'Associer chaque événement du calendrier à une tenue enregistrée.'
    ]
  },
  {
    id: 'skill-virtual-tryon',
    name: 'Directives Essayage Virtuel IA',
    description: 'Guide Nano Banana 2.1 / 3 pour simuler le rendu des vêtements sur la photo utilisateur.',
    category: 'Essayage IA',
    enabled: true,
    directives: [
      'Prendre en compte la morphologie, la taille et les préférences stylistiques du profil.',
      'Analyser la superposition des pièces (manteau + haut + bas + chaussures) et le tombé des matières.',
      'Fournir des conseils de retouche ou d’accessoirisation après la simulation.'
    ]
  }
];

