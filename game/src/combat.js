// Turn-based card combat engine: Ink (energy), draw/discard piles, Ward (block),
// Soak/Weak/Exposed/Might statuses, enemy intents, relic hooks, boss enrage.
import { CARDS, upgradedFx } from './cards.js';
import { ENEMIES } from './enemies.js';

export function shuffle(rng, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function makeEnemy(id, rng, floor) {
  const base = ENEMIES[id];
  const hp = Math.round(base.hp * (1 + floor * 0.04) * (0.92 + rng() * 0.16));
  return {
    id, name: base.name, sprite: base.sprite, hue: base.hue,
    boss: !!base.boss, elite: !!base.elite,
    hp, maxHp: hp, ward: 0, soak: 0, weak: 0, exposed: 0, might: 0,
    moves: base.moves, moveIdx: Math.floor(rng() * base.moves.length),
    enraged: false, dead: false,
  };
}

export function startCombat(run, enemyIds, rng) {
  const c = {
    enemies: enemyIds.map(id => makeEnemy(id, rng, run.floor)),
    draw: shuffle(rng, run.deck.map(d => ({ ...d }))),
    hand: [], discard: [], exhausted: [],
    ink: 3, maxInk: 3, turn: 0, firstAttackUsed: false, over: false,
  };
  run.hero.ward = run.relics.includes('wax_seal') ? 8 : 0;
  run.hero.soak = 0; run.hero.weak = 0; run.hero.exposed = 0; run.hero.might = 0;
  return c;
}

export function drawCards(run, c, rng, n) {
  for (let i = 0; i < n; i++) {
    if (c.draw.length === 0) {
      if (c.discard.length === 0) return;
      c.draw = shuffle(rng, c.discard); c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.draw.pop());
  }
}

export function beginHeroTurn(run, c, rng, fx) {
  c.turn++;
  c.ink = c.maxInk + (c.turn === 1 && run.relics.includes('spare_ink') ? 1 : 0);
  if (c.turn > 1) run.hero.ward = 0;
  if (run.hero.soak > 0) { hurtHero(run, run.hero.soak, fx, true); run.hero.soak--; }
  if (run.hero.weak > 0) run.hero.weak--;
  if (run.hero.exposed > 0) run.hero.exposed--;
  drawCards(run, c, rng, 5 + (c.turn === 1 && run.relics.includes('blue_ribbon') ? 1 : 0));
}

function applyDamage(target, amount, fx, who) {
  let dmg = Math.max(0, Math.floor(amount));
  const blocked = Math.min(target.ward || 0, dmg);
  target.ward = (target.ward || 0) - blocked;
  dmg -= blocked;
  target.hp -= dmg;
  if (fx) fx(blocked > 0 && dmg === 0 ? 'blocked' : 'dmg', who, dmg + blocked);
  return dmg;
}

export function hurtHero(run, amount, fx, ignoreWard) {
  if (ignoreWard) { run.hero.hp -= amount; if (fx) fx('dmg', 'hero', amount); return; }
  applyDamage(run.hero, amount, fx, 'hero');
}

function hurtEnemy(run, c, enemy, base, fx) {
  let dmg = base + run.hero.might;
  if (run.hero.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.exposed > 0) dmg = Math.floor(dmg * 1.5);
  if (!c.firstAttackUsed && run.relics.includes('brass_nib')) dmg += 4;
  c.firstAttackUsed = true;
  applyDamage(enemy, dmg, fx, enemy);
  if (enemy.hp <= 0 && !enemy.dead) { enemy.dead = true; enemy.hp = 0; }
  if (enemy.boss && !enemy.enraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.enraged = true; enemy.might += 3;
    if (fx) fx('enrage', enemy, 3);
  }
}

export function playCard(run, c, rng, handIdx, target, fx) {
  const inst = c.hand[handIdx];
  if (!inst) return false;
  const card = CARDS[inst.id];
  if (card.cost > c.ink) return false;
  c.ink -= card.cost;
  c.hand.splice(handIdx, 1);
  const effects = inst.up ? upgradedFx(card) : card.fx;
  let hits = 1, exhaust = false;
  for (const [k, v] of effects) if (k === 'hits') hits = v;
  const targets = card.target === 'all' ? c.enemies.filter(e => !e.dead)
    : card.target === 'enemy' ? [target].filter(Boolean) : [];
  for (const [k, v] of effects) {
    if (k === 'dmg') for (const t of targets) for (let h = 0; h < hits; h++) if (!t.dead) hurtEnemy(run, c, t, v, fx);
    else if (k === 'ward') run.hero.ward += v;
    else if (k === 'draw') drawCards(run, c, rng, v);
    else if (k === 'ink') c.ink += v;
    else if (k === 'heal') { run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + v); if (fx) fx('heal', 'hero', v); }
    else if (k === 'might') run.hero.might += v;
    else if (k === 'selfhurt') hurtHero(run, v, fx, true);
    else if (k === 'exhaustSelf') exhaust = true;
    else if (['soak', 'weak', 'exposed'].includes(k)) for (const t of targets) t[k] += v;
  }
  (exhaust ? c.exhausted : c.discard).push(inst);
  if (c.enemies.every(e => e.dead)) c.over = 'won';
  return true;
}

export function endHeroTurn(run, c, rng, fx) {
  c.discard.push(...c.hand); c.hand = [];
  for (const e of c.enemies) {
    if (e.dead) continue;
    if (e.soak > 0) {
      e.hp -= e.soak; if (fx) fx('dmg', e, e.soak);
      e.soak--;
      if (e.hp <= 0) { e.dead = true; e.hp = 0; continue; }
    }
    e.ward = 0;
    const [kind, n] = e.moves[e.moveIdx % e.moves.length];
    e.moveIdx++;
    if (kind === 'attack') {
      let dmg = n + e.might;
      if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
      if (run.hero.exposed > 0) dmg = Math.floor(dmg * 1.5);
      hurtHero(run, dmg, fx, false);
    }
    else if (kind === 'ward') e.ward += n;
    else if (kind === 'buff') e.might += n;
    else if (kind === 'heal') e.hp = Math.min(e.maxHp, e.hp + n);
    else if (['soak', 'weak', 'exposed'].includes(kind)) run.hero[kind] += n;
    if (e.weak > 0) e.weak--;
    if (e.exposed > 0) e.exposed--;
    if (run.hero.hp <= 0) { run.hero.hp = 0; c.over = 'lost'; return; }
  }
  if (c.enemies.every(e => e.dead)) { c.over = 'won'; return; }
  beginHeroTurn(run, c, rng, fx);
}

export function currentIntent(enemy) {
  return enemy.moves[enemy.moveIdx % enemy.moves.length];
}
