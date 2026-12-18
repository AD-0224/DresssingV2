import { AISkill } from '../../types/dressing';

export const DEFAULT_AI_SKILLS: AISkill[] = [
  {
    id: 'skill-weather-stylist',
    name: 'Conseil météo & matières',
    description: 'Adapte vos idées de tenues au temps du jour et protège les matières délicates.',
    category: 'Météo',
    enabled: true,
    directives: [
      'Proposer 2 ou 3 idées de tenues complètes adaptées à la température et aux précipitations.',
      'Par temps de pluie, éviter le daim et privilégier les pièces imperméables.',
      'Sous 12 °C, inclure systématiquement un manteau ou une maille chaude.'
    ]
  },
  {
    id: 'skill-color-harmony',
    name: 'Harmonie des couleurs',
    description: 'Assortit naturellement les teintes de votre garde-robe sans faute de goût.',
    category: 'Couleurs',
    enabled: true,
    directives: [
      'Privilégier des harmonies douces et cohérentes autour de vos pièces principales.',
      'Limiter chaque tenue à 3 teintes dominantes pour conserver une silhouette épurée.',
      'Associer automatiquement chaque nouvelle pièce aux couleurs déjà présentes.'
    ]
  },
  {
    id: 'skill-anti-duplicate-resale',
    name: 'Garde-robe raisonnée & revente',
    description: 'Repère les pièces peu portées et évite les achats en doublon.',
    category: 'Shopping',
    enabled: true,
    directives: [
      'Suggérer uniquement des pièces qui comblent un vrai manque dans votre dressing.',
      'Identifier les vêtements rarement portés pour estimer leur valeur de revente.',
      'Privilégier les pièces polyvalentes qui multiplient vos associations.'
    ]
  },
  {
    id: 'skill-travel-calendar',
    name: 'Valises & Agenda',
    description: 'Prépare vos valises selon la durée du séjour et anticipe vos événements.',
    category: 'Voyage',
    enabled: true,
    directives: [
      'Adapter la sélection au nombre de jours, au climat de destination et à la polyvalence des hauts.',
      'Anticiper les week-ends prolongés et occasions spéciales de l’année.',
      'Associer facilement vos événements à vos tenues favorites.'
    ]
  },
  {
    id: 'skill-virtual-tryon',
    name: 'Essayage virtuel & silhouette',
    description: 'Prend en compte votre morphologie et vos coupes préférées lors des essayages.',
    category: 'Essayage',
    enabled: true,
    directives: [
      'Respecter votre morphologie, vos mensurations et votre style habituel.',
      'Équilibrer les volumes et les superpositions entre manteau, haut, bas et chaussures.',
      'Proposer des ajustements simples et des idées d’accessoires.'
    ]
  }
];

