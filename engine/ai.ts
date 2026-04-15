import {
  GameState,
  Theater,
  PlacedOrder,
  OrderType,
  Card,
} from './types';
import { deployCard, placeOrder, getEffectiveAtk } from './gameEngine';

// ============================================================
// AI â€” Logic for opponent
// ============================================================

export function aiDeployPhase(state: GameState): GameState {
  let newState = { ...state };
  const hand = [...newState.opponent.hand];
  const playableCards = hand
    .map((card, index) => ({ card, index }))
    .filter(({ card }) => card.cost <= newState.opponent.commandPoints)
    .filter(({ card }) => card.type !== 'tactic' && card.type !== 'maneuver')
    .sort((a, b) => b.card.cost - a.card.cost);

  // Deploy up to 2 cards, prioritizing expensive ones
  let deployed = 0;
  for (const { card, index } of playableCards) {
    if (deployed >= 2) break;
    if (card.cost > newState.opponent.commandPoints) continue;

    const theater = getBestTheaterForCard(newState, card);
    // Adjust index since previous deployments shift hand indices
    const adjustedIndex = newState.opponent.hand.findIndex((c) => c.id === card.id);
    if (adjustedIndex >= 0) {
      newState = deployCard(newState, adjustedIndex, theater, false);
      deployed++;
    }
  }

  return newState;
}

function getBestTheaterForCard(state: GameState, card: Card): Theater {
  if (card.theater && !card.keywords.includes('infiltration')) {
    return card.theater;
  }

  const theaters: Theater[] = ['space', 'ground', 'force'];
  let weakest: Theater = 'ground';
  let minForce = Infinity;

  for (const t of theaters) {
    const force = state.theaters[t].opponentUnits.reduce(
      (s, u) => s + getEffectiveAtk(u),
      0
    );
    const enemyForce = state.theaters[t].playerUnits.reduce(
      (s, u) => s + getEffectiveAtk(u),
      0
    );
    const diff = force - enemyForce;
    if (diff < minForce) {
      minForce = diff;
      weakest = t;
    }
  }

  return weakest;
}

export function aiOrderPhase(state: GameState): GameState {
  let newState = { ...state };
  const theaters: Theater[] = ['space', 'ground', 'force'];

  const theaterAnalysis = theaters.map((t) => {
    const myForce = state.theaters[t].opponentUnits.reduce(
      (s, u) => s + getEffectiveAtk(u),
      0
    );
    const enemyForce = state.theaters[t].playerUnits.reduce(
      (s, u) => s + getEffectiveAtk(u),
      0
    );
    const myUnits = state.theaters[t].opponentUnits.length;
    const enemyUnits = state.theaters[t].playerUnits.length;
    const controlled = state.theaters[t].controller === 'opponent';
    const consecutiveControl = state.opponent.controlTurns[t] || 0;

    return {
      theater: t,
      myForce,
      enemyForce,
      advantage: myForce - enemyForce,
      myUnits,
      enemyUnits,
      controlled,
      consecutiveControl,
    };
  });

  // Sort by advantage (deploy attack where strongest)
  const sorted = [...theaterAnalysis].sort((a, b) => b.advantage - a.advantage);

  const orders: PlacedOrder[] = [];

  // First order: best strategic choice
  const best = sorted[0];
  if (best.controlled && best.consecutiveControl >= 1) {
    // Almost winning this theater â€” dominate!
    orders.push({ type: 'dominate', theater: best.theater, revealed: false });
  } else if (best.advantage > 0 && best.enemyUnits > 0) {
    // Advantage and enemies present â€” attack!
    orders.push({ type: 'attack', theater: best.theater, revealed: false });
  } else if (best.advantage > 0 && best.enemyUnits === 0) {
    // No enemies â€” dominate
    orders.push({ type: 'dominate', theater: best.theater, revealed: false });
  } else {
    // No clear advantage â€” reinforce weakest
    const weakest = sorted[sorted.length - 1];
    orders.push({ type: 'reinforce', theater: weakest.theater, revealed: false });
  }

  // Second order: secondary strategy
  const remaining = sorted.filter((s) => s.theater !== orders[0].theater);
  if (remaining.length > 0) {
    const second = remaining[0];
    if (second.enemyForce > 0 && second.advantage >= 0) {
      orders.push({ type: 'attack', theater: second.theater, revealed: false });
    } else if (second.myUnits > 0 && second.advantage < -2) {
      orders.push({ type: 'protect', theater: second.theater, revealed: false });
    } else {
      // Reposition or reinforce
      const hasUnitsElsewhere = sorted.some(
        (s) => s.theater !== second.theater && s.myUnits > 1
      );
      if (hasUnitsElsewhere && second.myUnits === 0) {
        orders.push({ type: 'reposition', theater: second.theater, revealed: false });
      } else {
        orders.push({ type: 'reinforce', theater: second.theater, revealed: false });
      }
    }
  }

  // Place orders
  for (const order of orders) {
    newState = placeOrder(newState, order, false);
  }

  return newState;
}
