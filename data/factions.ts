import { Faction, PackConfig } from '@/engine/types';

// ============================================================
// Factions — Définitions complètes
// ============================================================

export interface FactionInfo {
  id: Faction;
  name: string;
  tagline: string;
  description: string;
  playstyle: string;
  strengths: string[];
  weaknesses: string[];
  colors: { primary: string; secondary: string; accent: string; gradient: string };
  icon: string;
}

export const FACTIONS: Record<Faction, FactionInfo> = {
  empire: {
    id: 'empire',
    name: 'Empire Galactique',
    tagline: "L'Ordre par la Force",
    description:
      "L'Empire domine par la puissance brute et le contrôle absolu. Ses flottes massives et ses légions écrasent toute résistance.",
    playstyle: 'Contrôle, pression, unités lourdes, domination lente',
    strengths: ['Gros vaisseaux', 'Armées nombreuses', 'Effets de suppression'],
    weaknesses: ['Lent à déployer', 'Vulnérable aux embuscades'],
    colors: {
      primary: '#dc2626',
      secondary: '#991b1b',
      accent: '#fca5a5',
      gradient: 'from-red-600 to-red-900',
    },
    icon: 'Shield',
  },
  rebellion: {
    id: 'rebellion',
    name: 'Alliance Rebelle',
    tagline: "L'Espoir en Mouvement",
    description:
      "L'Alliance survit grâce à la mobilité, l'ingéniosité, et la foi inébranlable dans la liberté.",
    playstyle: 'Mobilité, embuscade, synergies entre unités légères',
    strengths: ['Repositionnement facile', 'Combos', 'Résilience'],
    weaknesses: ['Unités fragiles individuellement'],
    colors: {
      primary: '#2563eb',
      secondary: '#1e40af',
      accent: '#93c5fd',
      gradient: 'from-blue-600 to-blue-900',
    },
    icon: 'Star',
  },
  force: {
    id: 'force',
    name: 'Ordres de la Force',
    tagline: 'La Volonté Transcendante',
    description:
      "Les Ordres mystiques manipulent les flux de la Force pour anticiper, contrôler, et transcender.",
    playstyle: 'Manipulation, anticipation, effets puissants mais rares',
    strengths: ['Théâtre Force dominant', 'Peek ordres adverses', 'Contrôle mental'],
    weaknesses: ['Peu d\'unités', 'Dépendant du timing'],
    colors: {
      primary: '#9333ea',
      secondary: '#6b21a8',
      accent: '#c4b5fd',
      gradient: 'from-purple-600 to-purple-900',
    },
    icon: 'Sparkles',
  },
  shadow: {
    id: 'shadow',
    name: 'Guilde des Ombres',
    tagline: 'Tout le monde a un prix',
    description:
      "Contrebandiers, chasseurs de primes, marchands d'armes. La Guilde ne jure fidélité qu'au profit.",
    playstyle: 'Imprévisibilité, économie, tricks, mercenaires recrutables',
    strengths: ['Beaucoup de PC', 'Cartes multifonctions', 'Pièges'],
    weaknesses: ['Pas de synergie de faction forte', 'Unités mercenaires coûteuses'],
    colors: {
      primary: '#ca8a04',
      secondary: '#854d0e',
      accent: '#fde047',
      gradient: 'from-yellow-600 to-yellow-900',
    },
    icon: 'Coins',
  },
};

// ============================================================
// Packs — Définitions
// ============================================================

export const PACKS: PackConfig[] = [
  {
    id: 'pack-standard',
    name: 'Booster Galactique',
    description: '5 cartes aléatoires, au moins une Peu commune garantie.',
    cardCount: 5,
    guaranteedRarity: 'uncommon',
    faction: null,
    gradient: ['#1e40af', '#7c3aed'],
  },
  {
    id: 'pack-empire',
    name: 'Arsenal Impérial',
    description: '5 cartes Empire, au moins une Rare garantie.',
    cardCount: 5,
    guaranteedRarity: 'rare',
    faction: 'empire',
    gradient: ['#991b1b', '#dc2626'],
  },
  {
    id: 'pack-rebellion',
    name: 'Colis Rebelle',
    description: '5 cartes Rébellion, au moins une Rare garantie.',
    cardCount: 5,
    guaranteedRarity: 'rare',
    faction: 'rebellion',
    gradient: ['#1e40af', '#0ea5e9'],
  },
  {
    id: 'pack-force',
    name: 'Fragment de la Force',
    description: '5 cartes Force, au moins une Rare garantie.',
    cardCount: 5,
    guaranteedRarity: 'rare',
    faction: 'force',
    gradient: ['#6b21a8', '#c026d3'],
  },
  {
    id: 'pack-shadow',
    name: 'Marché Noir',
    description: '5 cartes Guilde, au moins une Rare garantie.',
    cardCount: 5,
    guaranteedRarity: 'rare',
    faction: 'shadow',
    gradient: ['#854d0e', '#ca8a04'],
  },
];
