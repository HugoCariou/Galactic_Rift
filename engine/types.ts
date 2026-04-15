// ============================================================
// Galactic Rift — Core Types
// ============================================================

// --- Enums ---

export type Faction = 'empire' | 'rebellion' | 'force' | 'shadow';

export type Theater = 'space' | 'ground' | 'force';

export type CardType = 'leader' | 'unit' | 'vessel' | 'power' | 'tactic' | 'maneuver';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type OrderType = 'attack' | 'reinforce' | 'reposition' | 'sabotage' | 'maneuver' | 'dominate' | 'protect';

export type GamePhase = 'draw' | 'deploy' | 'orders' | 'reveal' | 'resolve' | 'control' | 'end';

export type Keyword =
  | 'blindage'       // Réduit les dégâts reçus de 1
  | 'furtif'         // Ne peut pas être ciblé directement
  | 'rapide'         // Peut agir dès le tour de déploiement
  | 'commandant'     // +1 ATK à toutes les unités alliées du même théâtre
  | 'bouclier'       // Absorbe le premier coup fatal (1 seule fois)
  | 'infiltration'   // Peut être déployé sur n'importe quel théâtre
  | 'bombardement'   // Inflige des dégâts aux unités adverses sur un théâtre adjacent
  | 'saboteur'       // Détruit une amélioration ennemie à l'entrée
  | 'loyal'          // Ne peut pas être retiré par des effets adverses
  | 'mystique'       // Gagne +2 ATK sur le théâtre Force
  | 'embuscade'      // Inflige ses dégâts avant la riposte
  | 'recyclage';     // Retourne dans la main au lieu d'aller à la défausse

// --- Card ---

export interface Card {
  id: string;
  name: string;
  faction: Faction;
  type: CardType;
  theater: Theater | null;        // null pour les Tactiques/Manœuvres universelles
  cost: number;                   // Coût en Points de Commandement
  atk: number | null;            // null pour les non-combattantes
  hp: number | null;
  rarity: Rarity;
  keywords: Keyword[];
  effect: string;                 // Texte d'effet lisible
  flavorText: string;             // Texte d'ambiance
  artGradient: [string, string];  // Couleurs CSS pour le gradient placeholder
  artIcon: string;                // Icône Lucide pour le placeholder
}

export interface LeaderCard extends Card {
  type: 'leader';
  initiative: number;              // 1-5
  commandBonus: number;            // Points de commandement bonus par tour
  leaderAbility: string;           // Pouvoir passif du leader
}

// --- Deployed Card (en jeu) ---

export interface DeployedCard extends Card {
  instanceId: string;              // ID unique de l'instance en jeu
  currentHp: number;
  modifiers: Modifier[];
  hasActed: boolean;               // A déjà agi ce tour
  shieldUsed: boolean;             // Pour le mot-clé bouclier
  turnDeployed: number;            // Tour où elle a été déployée
}

export interface Modifier {
  type: 'atk_buff' | 'hp_buff' | 'atk_debuff' | 'hp_debuff';
  value: number;
  duration: number;                // Nombre de tours restants (-1 = permanent)
  source: string;                  // ID de la carte source
}

// --- Orders ---

export interface PlacedOrder {
  type: OrderType;
  theater: Theater;
  revealed: boolean;
}

// --- Game State ---

export interface PlayerState {
  leader: LeaderCard;
  deck: Card[];
  hand: Card[];
  discard: Card[];
  commandPoints: number;
  maxCommandPoints: number;
  moral: number;
  initiative: number;
  orders: PlacedOrder[];
  controlTurns: Record<Theater, number>;
}

export interface TheaterState {
  playerUnits: DeployedCard[];
  opponentUnits: DeployedCard[];
  controller: 'player' | 'opponent' | 'contested';
}

export interface LogEntry {
  turn: number;
  phase: GamePhase;
  message: string;
  type: 'action' | 'damage' | 'deploy' | 'order' | 'control' | 'victory' | 'info';
  faction?: Faction;
}

export interface GameState {
  turn: number;
  phase: GamePhase;
  player: PlayerState;
  opponent: PlayerState;
  theaters: Record<Theater, TheaterState>;
  log: LogEntry[];
  winner: 'player' | 'opponent' | null;
  selectedOrders: PlacedOrder[];
  waitingForInput: boolean;
}

// --- Collection & Deck ---

export interface DeckConfig {
  id: string;
  name: string;
  faction: Faction;
  leaderId: string;
  cardIds: string[];
  createdAt: number;
}

export interface CollectionEntry {
  cardId: string;
  count: number;
  obtainedAt: number;
}

export interface PlayerProfile {
  name: string;
  level: number;
  xp: number;
  xpToNext: number;
  gamesPlayed: number;
  gamesWon: number;
  packsOpened: number;
  favoriteCardId: string | null;
  createdAt: number;
}

// --- Pack ---

export interface PackConfig {
  id: string;
  name: string;
  description: string;
  cardCount: number;
  guaranteedRarity: Rarity;
  faction: Faction | null;         // null = multi-faction
  gradient: [string, string];
}

// --- UI Helpers ---

export const FACTION_NAMES: Record<Faction, string> = {
  empire: 'Empire Galactique',
  rebellion: 'Alliance Rebelle',
  force: 'Ordres de la Force',
  shadow: 'Guilde des Ombres',
};

export const FACTION_COLORS: Record<Faction, { primary: string; secondary: string; accent: string; bg: string }> = {
  empire: { primary: '#dc2626', secondary: '#991b1b', accent: '#fca5a5', bg: 'from-red-950/50 to-gray-950/50' },
  rebellion: { primary: '#2563eb', secondary: '#1e40af', accent: '#93c5fd', bg: 'from-blue-950/50 to-gray-950/50' },
  force: { primary: '#9333ea', secondary: '#6b21a8', accent: '#c4b5fd', bg: 'from-purple-950/50 to-gray-950/50' },
  shadow: { primary: '#ca8a04', secondary: '#854d0e', accent: '#fde047', bg: 'from-yellow-950/50 to-gray-950/50' },
};

export const THEATER_NAMES: Record<Theater, string> = {
  space: 'Espace',
  ground: 'Sol',
  force: 'Force',
};

export const THEATER_ICONS: Record<Theater, string> = {
  space: 'Rocket',
  ground: 'Footprints',
  force: 'Sparkles',
};

export const RARITY_NAMES: Record<Rarity, string> = {
  common: 'Commune',
  uncommon: 'Peu commune',
  rare: 'Rare',
  epic: 'Épique',
  legendary: 'Légendaire',
};

export const RARITY_COLORS: Record<Rarity, string> = {
  common: '#9ca3af',
  uncommon: '#3b82f6',
  rare: '#a855f7',
  epic: '#f59e0b',
  legendary: '#ef4444',
};

export const ORDER_NAMES: Record<OrderType, string> = {
  attack: 'Attaquer',
  reinforce: 'Renforcer',
  reposition: 'Repositionner',
  sabotage: 'Saboter',
  maneuver: 'Manœuvrer',
  dominate: 'Dominer',
  protect: 'Protéger',
};

export const ORDER_ICONS: Record<OrderType, string> = {
  attack: 'Swords',
  reinforce: 'ShieldPlus',
  reposition: 'ArrowRightLeft',
  sabotage: 'Bomb',
  maneuver: 'ScrollText',
  dominate: 'Crown',
  protect: 'Castle',
};

export const ORDER_DESCRIPTIONS: Record<OrderType, string> = {
  attack: 'Les unités du théâtre infligent leurs dégâts aux unités adverses.',
  reinforce: 'Piochez 1 carte et gagnez 1 PC bonus.',
  reposition: 'Déplacez 1 unité vers un théâtre adjacent.',
  sabotage: 'Détruisez le support ennemi le plus faible sur ce théâtre.',
  maneuver: 'Jouez 1 carte Tactique ou Manœuvre gratuitement.',
  dominate: 'Si vous contrôlez ce théâtre, infligez 2 au Moral adverse.',
  protect: 'Vos unités sur ce théâtre gagnent +2 PV ce tour.',
};

export const CARD_TYPE_NAMES: Record<CardType, string> = {
  leader: 'Leader',
  unit: 'Unité',
  vessel: 'Vaisseau',
  power: 'Pouvoir',
  tactic: 'Tactique',
  maneuver: 'Manœuvre',
};

export const KEYWORD_DESCRIPTIONS: Record<Keyword, string> = {
  blindage: 'Réduit les dégâts reçus de 1.',
  furtif: 'Ne peut pas être ciblé directement.',
  rapide: 'Peut agir dès le tour de déploiement.',
  commandant: '+1 ATK à toutes les unités alliées du même théâtre.',
  bouclier: 'Absorbe le premier coup fatal (1 seule fois).',
  infiltration: 'Peut être déployé sur n\'importe quel théâtre.',
  bombardement: 'Inflige des dégâts aux unités adverses sur un théâtre adjacent.',
  saboteur: 'Détruit une amélioration ennemie à l\'entrée.',
  loyal: 'Ne peut pas être retiré par des effets adverses.',
  mystique: 'Gagne +2 ATK sur le théâtre Force.',
  embuscade: 'Inflige ses dégâts avant la riposte.',
  recyclage: 'Retourne dans la main au lieu d\'aller à la défausse.',
};
