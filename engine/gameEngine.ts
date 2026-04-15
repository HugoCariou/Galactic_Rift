import {
  GameState,
  PlayerState,
  Card,
  LeaderCard,
  Theater,
  DeployedCard,
  PlacedOrder,
  OrderType,
  LogEntry,
} from './types';

// ============================================================
// Initialize game state
// ============================================================

function shuffleDeck(cards: Card[]): Card[] {
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function createInitialGameState(
  playerLeader: LeaderCard,
  playerDeckCards: Card[],
  opponentLeader: LeaderCard,
  opponentDeckCards: Card[]
): GameState {
  const playerDeck = shuffleDeck(playerDeckCards);
  const opponentDeck = shuffleDeck(opponentDeckCards);

  const playerHand = playerDeck.splice(0, 5);
  const opponentHand = opponentDeck.splice(0, 5);

  const state: GameState = {
    turn: 1,
    phase: 'deploy',
    player: {
      leader: playerLeader,
      deck: playerDeck,
      hand: playerHand,
      discard: [],
      commandPoints: 3,
      maxCommandPoints: 10,
      moral: 20,
      initiative: playerLeader.initiative,
      orders: [],
      controlTurns: { space: 0, ground: 0, force: 0 },
    },
    opponent: {
      leader: opponentLeader,
      deck: opponentDeck,
      hand: opponentHand,
      discard: [],
      commandPoints: 3,
      maxCommandPoints: 10,
      moral: 20,
      initiative: opponentLeader.initiative,
      orders: [],
      controlTurns: { space: 0, ground: 0, force: 0 },
    },
    theaters: {
      space: { playerUnits: [], opponentUnits: [], controller: 'contested' },
      ground: { playerUnits: [], opponentUnits: [], controller: 'contested' },
      force: { playerUnits: [], opponentUnits: [], controller: 'contested' },
    },
    log: [
      {
        turn: 1,
        phase: 'deploy',
        message: `Le combat commence ! ${playerLeader.name} affronte ${opponentLeader.name}.`,
        type: 'info',
      },
    ],
    winner: null,
    selectedOrders: [],
    waitingForInput: true,
  };

  return state;
}

// ============================================================
// Draw phase
// ============================================================

export function drawPhase(state: GameState): GameState {
  const newState = { ...state };
  const log: LogEntry[] = [...state.log];

  // Draw for player
  if (newState.player.deck.length > 0) {
    const card = newState.player.deck[0];
    newState.player = {
      ...newState.player,
      deck: newState.player.deck.slice(1),
      hand: [...newState.player.hand, card],
    };
    log.push({
      turn: state.turn,
      phase: 'draw',
      message: `Vous piochez ${card.name}.`,
      type: 'info',
    });
  } else {
    newState.player = {
      ...newState.player,
      moral: Math.max(0, newState.player.moral - 3),
    };
    log.push({
      turn: state.turn,
      phase: 'draw',
      message: 'Deck vide ! Vous perdez 3 Moral.',
      type: 'damage',
    });
  }

  // Draw for opponent
  if (newState.opponent.deck.length > 0) {
    const card = newState.opponent.deck[0];
    newState.opponent = {
      ...newState.opponent,
      deck: newState.opponent.deck.slice(1),
      hand: [...newState.opponent.hand, card],
    };
  } else {
    newState.opponent = {
      ...newState.opponent,
      moral: Math.max(0, newState.opponent.moral - 3),
    };
  }

  // Command points
  const playerControlled = (['space', 'ground', 'force'] as Theater[]).filter(
    (t) => state.theaters[t].controller === 'player'
  ).length;
  const opponentControlled = (['space', 'ground', 'force'] as Theater[]).filter(
    (t) => state.theaters[t].controller === 'opponent'
  ).length;

  const playerCP = Math.min(
    newState.player.maxCommandPoints,
    newState.player.commandPoints + 2 + newState.player.leader.commandBonus + playerControlled
  );
  const opponentCP = Math.min(
    newState.opponent.maxCommandPoints,
    newState.opponent.commandPoints + 2 + newState.opponent.leader.commandBonus + opponentControlled
  );

  newState.player = { ...newState.player, commandPoints: playerCP };
  newState.opponent = { ...newState.opponent, commandPoints: opponentCP };

  log.push({
    turn: state.turn,
    phase: 'draw',
    message: `Tour ${state.turn} â€” Vous avez ${playerCP} PC.`,
    type: 'info',
  });

  return { ...newState, log, phase: 'deploy' };
}

// ============================================================
// Deploy card
// ============================================================

export function deployCard(
  state: GameState,
  cardIndex: number,
  theater: Theater,
  isPlayer: boolean
): GameState {
  const player = isPlayer ? state.player : state.opponent;
  const card = player.hand[cardIndex];

  if (!card || card.cost > player.commandPoints) return state;

  // Determine valid theater
  let targetTheater = theater;
  if (card.theater && !card.keywords.includes('infiltration')) {
    targetTheater = card.theater;
  }

  const deployed: DeployedCard = {
    ...card,
    instanceId: `${card.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    currentHp: card.hp || 1,
    modifiers: [],
    hasActed: !card.keywords.includes('rapide'),
    shieldUsed: false,
    turnDeployed: state.turn,
  };

  const newHand = [...player.hand];
  newHand.splice(cardIndex, 1);

  const newTheaters = { ...state.theaters };
  const theaterKey = isPlayer ? 'playerUnits' : 'opponentUnits';
  newTheaters[targetTheater] = {
    ...newTheaters[targetTheater],
    [theaterKey]: [...newTheaters[targetTheater][theaterKey], deployed],
  };

  const updatedPlayer = {
    ...player,
    hand: newHand,
    commandPoints: player.commandPoints - card.cost,
  };

  const log: LogEntry[] = [
    ...state.log,
    {
      turn: state.turn,
      phase: 'deploy',
      message: isPlayer
        ? `Vous dÃ©ployez ${card.name} sur ${theater === 'space' ? 'Espace' : theater === 'ground' ? 'Sol' : 'Force'}.`
        : `L'adversaire dÃ©ploie une unitÃ© sur ${theater === 'space' ? 'Espace' : theater === 'ground' ? 'Sol' : 'Force'}.`,
      type: 'deploy',
      faction: card.faction,
    },
  ];

  return {
    ...state,
    [isPlayer ? 'player' : 'opponent']: updatedPlayer,
    theaters: newTheaters,
    log,
  };
}

// ============================================================
// Place orders
// ============================================================

export function placeOrder(
  state: GameState,
  order: PlacedOrder,
  isPlayer: boolean
): GameState {
  const player = isPlayer ? state.player : state.opponent;

  if (player.orders.length >= 2) return state;

  const updatedPlayer = {
    ...player,
    orders: [...player.orders, order],
  };

  return {
    ...state,
    [isPlayer ? 'player' : 'opponent']: updatedPlayer,
  };
}

// ============================================================
// Resolve orders
// ============================================================

export function resolveOrders(state: GameState): GameState {
  let newState = { ...state };
  const log: LogEntry[] = [...state.log];

  // Determine order of resolution by initiative
  const playerFirst = state.player.initiative >= state.opponent.initiative;
  const firstOrders = playerFirst ? state.player.orders : state.opponent.orders;
  const secondOrders = playerFirst ? state.opponent.orders : state.player.orders;
  const firstName = playerFirst ? 'Vous' : 'Adversaire';
  const secondName = playerFirst ? 'Adversaire' : 'Vous';

  // Reveal
  log.push({
    turn: state.turn,
    phase: 'reveal',
    message: `RÃ©vÃ©lation des ordres ! ${firstName} a l'initiative.`,
    type: 'order',
  });

  // Resolve first player's orders
  for (const order of firstOrders) {
    newState = resolveOneOrder(newState, order, playerFirst ? 'player' : 'opponent', log);
  }

  // Resolve second player's orders
  for (const order of secondOrders) {
    newState = resolveOneOrder(newState, order, playerFirst ? 'opponent' : 'player', log);
  }

  // Reset orders
  newState.player = { ...newState.player, orders: [] };
  newState.opponent = { ...newState.opponent, orders: [] };

  return { ...newState, log, phase: 'control' };
}

function resolveOneOrder(
  state: GameState,
  order: PlacedOrder,
  who: 'player' | 'opponent',
  log: LogEntry[]
): GameState {
  const theaterName = order.theater === 'space' ? 'Espace' : order.theater === 'ground' ? 'Sol' : 'Force';
  const orderNameMap: Record<OrderType, string> = {
    attack: 'Attaquer',
    reinforce: 'Renforcer',
    reposition: 'Repositionner',
    sabotage: 'Saboter',
    maneuver: 'ManÅ“uvrer',
    dominate: 'Dominer',
    protect: 'ProtÃ©ger',
  };
  const isPlayer = who === 'player';
  const label = isPlayer ? 'Vous' : "L'adversaire";

  log.push({
    turn: state.turn,
    phase: 'resolve',
    message: `${label} : ${orderNameMap[order.type]} sur ${theaterName}.`,
    type: 'order',
  });

  switch (order.type) {
    case 'attack':
      return resolveAttack(state, order.theater, who, log);
    case 'reinforce':
      return resolveReinforce(state, who, log);
    case 'protect':
      return resolveProtect(state, order.theater, who, log);
    case 'dominate':
      return resolveDominate(state, order.theater, who, log);
    case 'sabotage':
      return resolveSabotage(state, order.theater, who, log);
    case 'reposition':
      return resolveReposition(state, order.theater, who, log);
    default:
      return state;
  }
}

function resolveAttack(
  state: GameState,
  theater: Theater,
  who: 'player' | 'opponent',
  log: LogEntry[]
): GameState {
  const isPlayer = who === 'player';
  const attackerKey = isPlayer ? 'playerUnits' : 'opponentUnits';
  const defenderKey = isPlayer ? 'opponentUnits' : 'playerUnits';

  const attackers = [...state.theaters[theater][attackerKey]];
  let defenders = [...state.theaters[theater][defenderKey]];
  let moralDmg = 0;

  for (const attacker of attackers) {
    const atk = getEffectiveAtk(attacker);
    if (defenders.length > 0) {
      // Target weakest HP
      defenders.sort((a, b) => a.currentHp - b.currentHp);
      const target = defenders[0];
      const dmg = Math.max(0, atk - (target.keywords.includes('blindage') ? 1 : 0));
      target.currentHp -= dmg;

      if (target.currentHp <= 0 && target.keywords.includes('bouclier') && !target.shieldUsed) {
        target.currentHp = 1;
        target.shieldUsed = true;
        log.push({
          turn: state.turn,
          phase: 'resolve',
          message: `${target.name} active son Bouclier !`,
          type: 'action',
        });
      }

      if (target.currentHp <= 0) {
        log.push({
          turn: state.turn,
          phase: 'resolve',
          message: `${target.name} est dÃ©truit(e) !`,
          type: 'damage',
        });
        defenders = defenders.filter((d) => d.instanceId !== target.instanceId);
      } else {
        log.push({
          turn: state.turn,
          phase: 'resolve',
          message: `${attacker.name} inflige ${dmg} Ã  ${target.name} (${target.currentHp} PV restants).`,
          type: 'damage',
        });
      }
    } else {
      // Direct moral damage
      moralDmg += Math.ceil(atk / 2);
    }
  }

  const newTheaters = { ...state.theaters };
  newTheaters[theater] = {
    ...newTheaters[theater],
    [defenderKey]: defenders,
  };

  let newState = { ...state, theaters: newTheaters };

  if (moralDmg > 0) {
    const targetPlayer = isPlayer ? 'opponent' : 'player';
    const newMoral = Math.max(0, newState[targetPlayer].moral - moralDmg);
    newState = {
      ...newState,
      [targetPlayer]: { ...newState[targetPlayer], moral: newMoral },
    };
    log.push({
      turn: state.turn,
      phase: 'resolve',
      message: `${moralDmg} dÃ©gÃ¢ts au Moral ${isPlayer ? 'adverse' : 'alliÃ©'} ! (${newMoral} restant)`,
      type: 'damage',
    });
  }

  return newState;
}

function resolveReinforce(
  state: GameState,
  who: 'player' | 'opponent',
  log: LogEntry[]
): GameState {
  const player = state[who];
  const newPlayer = { ...player };

  // Draw 1 card
  if (newPlayer.deck.length > 0) {
    const card = newPlayer.deck[0];
    newPlayer.deck = newPlayer.deck.slice(1);
    newPlayer.hand = [...newPlayer.hand, card];
    if (who === 'player') {
      log.push({
        turn: state.turn,
        phase: 'resolve',
        message: `Renforcement : vous piochez ${card.name}.`,
        type: 'action',
      });
    }
  }

  // +1 CP
  newPlayer.commandPoints = Math.min(newPlayer.maxCommandPoints, newPlayer.commandPoints + 1);

  return { ...state, [who]: newPlayer };
}

function resolveProtect(
  state: GameState,
  theater: Theater,
  who: 'player' | 'opponent',
  log: LogEntry[]
): GameState {
  const unitKey = who === 'player' ? 'playerUnits' : 'opponentUnits';
  const units = state.theaters[theater][unitKey].map((u) => ({
    ...u,
    currentHp: u.currentHp + 2,
    modifiers: [
      ...u.modifiers,
      { type: 'hp_buff' as const, value: 2, duration: 1, source: 'protect' },
    ],
  }));

  const newTheaters = { ...state.theaters };
  newTheaters[theater] = { ...newTheaters[theater], [unitKey]: units };

  log.push({
    turn: state.turn,
    phase: 'resolve',
    message: `Toutes les unitÃ©s ${who === 'player' ? 'alliÃ©es' : 'adverses'} gagnent +2 PV.`,
    type: 'action',
  });

  return { ...state, theaters: newTheaters };
}

function resolveDominate(
  state: GameState,
  theater: Theater,
  who: 'player' | 'opponent',
  log: LogEntry[]
): GameState {
  const controller = state.theaters[theater].controller;
  if (controller === who) {
    const target = who === 'player' ? 'opponent' : 'player';
    const newMoral = Math.max(0, state[target].moral - 2);
    log.push({
      turn: state.turn,
      phase: 'resolve',
      message: `Domination ! -2 Moral ${who === 'player' ? 'adverse' : 'alliÃ©'} (${newMoral}).`,
      type: 'control',
    });
    return { ...state, [target]: { ...state[target], moral: newMoral } };
  } else {
    log.push({
      turn: state.turn,
      phase: 'resolve',
      message: `Domination Ã©chouÃ©e â€” le thÃ©Ã¢tre n'est pas contrÃ´lÃ©.`,
      type: 'info',
    });
    return state;
  }
}

function resolveSabotage(
  state: GameState,
  theater: Theater,
  who: 'player' | 'opponent',
  log: LogEntry[]
): GameState {
  const targetKey = who === 'player' ? 'opponentUnits' : 'playerUnits';
  const units = [...state.theaters[theater][targetKey]];

  if (units.length > 0) {
    // Destroy weakest
    units.sort((a, b) => a.currentHp - b.currentHp);
    const destroyed = units[0];
    const remaining = units.filter((u) => u.instanceId !== destroyed.instanceId);

    const newTheaters = { ...state.theaters };
    newTheaters[theater] = { ...newTheaters[theater], [targetKey]: remaining };

    log.push({
      turn: state.turn,
      phase: 'resolve',
      message: `Sabotage ! ${destroyed.name} est dÃ©truit(e) !`,
      type: 'damage',
    });

    return { ...state, theaters: newTheaters };
  }

  return state;
}

function resolveReposition(
  state: GameState,
  theater: Theater,
  who: 'player' | 'opponent',
  log: LogEntry[]
): GameState {
  const unitKey = who === 'player' ? 'playerUnits' : 'opponentUnits';
  const theaters: Theater[] = ['space', 'ground', 'force'];
  const adjacentTheaters = theaters.filter((t) => t !== theater);

  // Find a unit on an adjacent theater to move to the target theater
  for (const srcTheater of adjacentTheaters) {
    const srcUnits = state.theaters[srcTheater][unitKey];
    if (srcUnits.length > 0) {
      const unitToMove = srcUnits[srcUnits.length - 1]; // Move last deployed
      const newTheaters = { ...state.theaters };
      newTheaters[srcTheater] = {
        ...newTheaters[srcTheater],
        [unitKey]: srcUnits.filter((u) => u.instanceId !== unitToMove.instanceId),
      };
      newTheaters[theater] = {
        ...newTheaters[theater],
        [unitKey]: [...newTheaters[theater][unitKey], unitToMove],
      };

      log.push({
        turn: state.turn,
        phase: 'resolve',
        message: `${unitToMove.name} se repositionne vers ${theater === 'space' ? 'Espace' : theater === 'ground' ? 'Sol' : 'Force'}.`,
        type: 'action',
      });

      return { ...state, theaters: newTheaters };
    }
  }

  return state;
}

export function getEffectiveAtk(unit: DeployedCard): number {
  let atk = unit.atk || 0;
  for (const mod of unit.modifiers) {
    if (mod.type === 'atk_buff') atk += mod.value;
    if (mod.type === 'atk_debuff') atk -= mod.value;
  }
  return Math.max(0, atk);
}

// ============================================================
// Control check
// ============================================================

export function checkControl(state: GameState): GameState {
  const newTheaters = { ...state.theaters };
  const newPlayer = { ...state.player };
  const newOpponent = { ...state.opponent };
  const log: LogEntry[] = [...state.log];

  const theaterList: Theater[] = ['space', 'ground', 'force'];
  const theaterNames: Record<Theater, string> = { space: 'Espace', ground: 'Sol', force: 'Force' };

  for (const t of theaterList) {
    const playerForce = newTheaters[t].playerUnits.reduce((s, u) => s + getEffectiveAtk(u), 0);
    const opponentForce = newTheaters[t].opponentUnits.reduce((s, u) => s + getEffectiveAtk(u), 0);

    let controller: 'player' | 'opponent' | 'contested' = 'contested';
    if (playerForce > opponentForce) controller = 'player';
    else if (opponentForce > playerForce) controller = 'opponent';

    const prevController = newTheaters[t].controller;
    newTheaters[t] = { ...newTheaters[t], controller };

    if (controller !== prevController && controller !== 'contested') {
      log.push({
        turn: state.turn,
        phase: 'control',
        message: `${controller === 'player' ? 'Vous contrÃ´lez' : "L'adversaire contrÃ´le"} ${theaterNames[t]} !`,
        type: 'control',
      });
    }

    // Track consecutive turns of control
    if (controller === 'player') {
      newPlayer.controlTurns = { ...newPlayer.controlTurns, [t]: (newPlayer.controlTurns[t] || 0) + 1 };
      newOpponent.controlTurns = { ...newOpponent.controlTurns, [t]: 0 };
    } else if (controller === 'opponent') {
      newOpponent.controlTurns = { ...newOpponent.controlTurns, [t]: (newOpponent.controlTurns[t] || 0) + 1 };
      newPlayer.controlTurns = { ...newPlayer.controlTurns, [t]: 0 };
    } else {
      newPlayer.controlTurns = { ...newPlayer.controlTurns, [t]: 0 };
      newOpponent.controlTurns = { ...newOpponent.controlTurns, [t]: 0 };
    }
  }

  return { ...state, theaters: newTheaters, player: newPlayer, opponent: newOpponent, log };
}

// ============================================================
// Victory check
// ============================================================

export function checkVictory(state: GameState): GameState {
  const log: LogEntry[] = [...state.log];

  // Check moral
  if (state.player.moral <= 0) {
    log.push({
      turn: state.turn,
      phase: 'end',
      message: 'Votre Moral tombe Ã  0. DÃ©faite...',
      type: 'victory',
    });
    return { ...state, winner: 'opponent', log };
  }
  if (state.opponent.moral <= 0) {
    log.push({
      turn: state.turn,
      phase: 'end',
      message: 'Le Moral adverse tombe Ã  0. Victoire !',
      type: 'victory',
    });
    return { ...state, winner: 'player', log };
  }

  // Check domination (2/3 theaters for 2 consecutive turns)
  const theaterList: Theater[] = ['space', 'ground', 'force'];

  const playerDominated = theaterList.filter(
    (t) => state.player.controlTurns[t] >= 2
  ).length;
  const opponentDominated = theaterList.filter(
    (t) => state.opponent.controlTurns[t] >= 2
  ).length;

  if (playerDominated >= 2) {
    log.push({
      turn: state.turn,
      phase: 'end',
      message: 'Vous dominez 2 thÃ©Ã¢tres depuis 2 tours ! Victoire par domination !',
      type: 'victory',
    });
    return { ...state, winner: 'player', log };
  }
  if (opponentDominated >= 2) {
    log.push({
      turn: state.turn,
      phase: 'end',
      message: "L'adversaire domine 2 thÃ©Ã¢tres depuis 2 tours. DÃ©faite par domination...",
      type: 'victory',
    });
    return { ...state, winner: 'opponent', log };
  }

  return { ...state, log };
}

// ============================================================
// Cleanup modifiers at end of turn
// ============================================================

export function cleanupModifiers(state: GameState): GameState {
  const newTheaters = { ...state.theaters };
  const theaterList: Theater[] = ['space', 'ground', 'force'];

  for (const t of theaterList) {
    newTheaters[t] = {
      ...newTheaters[t],
      playerUnits: newTheaters[t].playerUnits.map((u) => ({
        ...u,
        hasActed: false,
        modifiers: u.modifiers
          .map((m) => ({ ...m, duration: m.duration - 1 }))
          .filter((m) => m.duration !== 0),
      })),
      opponentUnits: newTheaters[t].opponentUnits.map((u) => ({
        ...u,
        hasActed: false,
        modifiers: u.modifiers
          .map((m) => ({ ...m, duration: m.duration - 1 }))
          .filter((m) => m.duration !== 0),
      })),
    };
  }

  return {
    ...state,
    theaters: newTheaters,
    turn: state.turn + 1,
    phase: 'draw',
  };
}
