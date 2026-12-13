// INKBOUND — a roguelike deckbuilder. Climb the Drowned Library in 8 floors:
// pick a room on the branching map, fight with a hand of ink-written cards,
// draft rewards, buy relics, and face the Flood Librarian. Keyboard + mouse.
import { CARDS, RELICS, STARTER_DECK } from './cards.js';
import { ENCOUNTERS } from './enemies.js';
import { generateMap, findNode } from './map.js';
import { startCombat, beginHeroTurn, playCard, endHeroTurn, shuffle } from './combat.js';
import { $, esc, cardHTML, enemyHTML, heroHTML, renderTopbar, mapHTML } from './render.js';

const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed')) || (Date.now() % 2147483647);
function rng() { // mulberry32, seeded so ?seed= runs repeat
  seed |= 0; seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const pick = arr => arr[Math.floor(rng() * arr.length)];

let G = null; // { run, screen, combat, selected, reward, shop, returnTo, fxQueue }

function newRun() {
  const map = generateMap(rng);
  return {
    hero: { hp: 72, maxHp: 72, ward: 0, soak: 0, weak: 0, exposed: 0, might: 0 },
    gold: 80, floor: 0, kills: 0,
    deck: STARTER_DECK.map(id => ({ id, up: false })),
    relics: [], map, currentNode: null,
    openNodes: map[0].map(n => n.id),
  };
}

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2400);
}

let audio = null;
function blip(freq, dur = 0.09, type = 'triangle') {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.12, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch (e) { /* sound is optional */ }
}

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  $('#stage').style.transform = `translate(-50%,-50%) scale(${s})`;
}
addEventListener('resize', fitStage);

// ---------- screens ----------
function show(screen) {
  G.screen = screen;
  renderTopbar(G.run, screen);
  const deckBtn = $('#deckbtn'), mapBtn = $('#mapbtn');
  if (deckBtn) deckBtn.onclick = () => { G.returnTo = screen; show('deck'); };
  if (mapBtn) mapBtn.onclick = () => { if (screen !== 'map') { G.returnTo = screen; show('mapview'); } };
  ({ title: renderTitle, map: renderMap, mapview: renderMap, battle: renderBattle,
     reward: renderReward, shop: renderShop, rest: renderRest, event: renderEvent,
     deck: renderDeck, end: renderEnd }[screen])();
  flushFx();
}

function renderTitle() {
  $('#screen').innerHTML = `<div class="centerwrap">
    <div style="font-size:54px">🖋️ 📚 🌊</div>
    <h1 class="title">INKBOUND</h1>
    <div class="subtitle">A roguelike deckbuilder in the Drowned Library — every card is written in living ink.</div>
    <div class="panel" style="max-width:760px">
      <div class="hint">Climb <b>8 floors</b> of branching rooms: ⚔️ fights, 💀 elites, 🔥 rests, 🪙 shops.<br>
      Spend <b>⚗ Ink</b> to play cards, read enemy <b>intents</b> before they strike, draft a stronger deck,<br>
      collect relics — then dethrone 👑 <b>the Flood Librarian</b>. Death ends the run; the ink remembers.</div>
    </div>
    <button class="bigbtn" id="startbtn">▶ &nbsp;BEGIN THE CLIMB</button>
    <div class="hint">Mouse: click a card, then a target &nbsp;·&nbsp; Keys 1–9 play cards &nbsp;·&nbsp; Space ends turn</div>
  </div>`;
  $('#startbtn').onclick = () => { blip(520); show('map'); };
}

function renderMap() {
  $('#screen').innerHTML = mapHTML(G.run) +
    (G.screen === 'mapview' ? '<button class="bigbtn" id="backbtn" style="position:absolute;right:36px;bottom:30px;z-index:5">← Back</button>' : '');
  if (G.screen === 'map') {
    document.querySelectorAll('.node.open').forEach(el => {
      el.onclick = () => enterNode(el.dataset.node);
    });
  } else {
    $('#backbtn').onclick = () => show(G.returnTo || 'map');
  }
}

function enterNode(id) {
  const run = G.run, node = findNode(run.map, id);
  run.currentNode = id; run.floor = node.row;
  node.done = true;
  run.openNodes = [];
  blip(440);
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    const ids = pick(ENCOUNTERS[node.kind]);
    G.combatKind = node.kind;
    G.combat = startCombat(run, ids, rng);
    G.selected = -1;
    beginHeroTurn(run, G.combat, rng, queueFx);
    show('battle');
    toast(node.kind === 'boss' ? '👑 THE FLOOD LIBRARIAN rises from the stacks!' :
          node.kind === 'elite' ? '💀 Elite! Win a relic.' : '⚔️ Enemies ahead — check their intents!');
  } else if (node.kind === 'shop') { makeShop(); show('shop'); }
  else if (node.kind === 'rest') { G.restMode = 'choose'; show('rest'); }
  else { makeEvent(); show('event'); }
}

function afterRoom() {
  const run = G.run, node = findNode(run.map, run.currentNode);
  run.openNodes = node ? [...node.next] : [];
  show('map');
}

// ---------- battle ----------
function queueFx(kind, who, amount) { G.fxQueue.push({ kind, who, amount }); }
function flushFx() {
  if (!G.fxQueue.length) return;
  const queue = G.fxQueue; G.fxQueue = [];
  for (const { kind, who, amount } of queue) {
    if (kind === 'enrage') { toast('👑 The Flood Librarian ENRAGES! +3 Might'); continue; }
    let el = null;
    if (who === 'hero') el = $('#hero');
    else if (G.combat) el = document.querySelector(`[data-enemy="${G.combat.enemies.indexOf(who)}"]`);
    if (!el) continue;
    const r = el.getBoundingClientRect(), stage = $('#stage').getBoundingClientRect();
    const scale = stage.width / 1280;
    const num = document.createElement('div');
    num.className = 'dmgnum' + (kind === 'heal' ? ' heal' : kind === 'blocked' ? ' blocked' : '');
    num.textContent = kind === 'heal' ? '+' + amount : kind === 'blocked' ? '🛡️ ' + amount : '-' + amount;
    num.style.left = ((r.left - stage.left) / scale + r.width / scale / 2 - 20 + (Math.random() * 36 - 18)) + 'px';
    num.style.top = ((r.top - stage.top) / scale + 30) + 'px';
    $('#fx').appendChild(num);
    if (kind === 'dmg') el.classList.add('hit');
    setTimeout(() => num.remove(), 1050);
  }
}

function renderBattle() {
  const run = G.run, c = G.combat;
  const selCard = G.selected >= 0 ? CARDS[c.hand[G.selected].id] : null;
  const targetable = selCard && selCard.target === 'enemy';
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => {
    const card = CARDS[inst.id];
    const rot = (i - (n - 1) / 2) * 4.5, lift = Math.abs(i - (n - 1) / 2) * 7;
    return cardHTML(inst, {
      key: i + 1,
      cls: (card.cost > c.ink ? 'unplayable ' : '') + (i === G.selected ? 'selected' : ''),
      attrs: `data-hand="${i}" style="transform:rotate(${rot}deg) translateY(${lift}px)"`,
    });
  }).join('');
  $('#screen').innerHTML = `<div id="battle">
    <div id="turnbanner">— TURN ${c.turn} · ${G.combatKind === 'boss' ? '👑 FINAL BOSS' : G.combatKind === 'elite' ? '💀 ELITE' : '⚔️ FLOOR ' + (run.floor + 1)} —</div>
    <div id="enemies">${c.enemies.filter(e => !e.dead).map(e => enemyHTML(e, c.enemies.indexOf(e), targetable)).join('')}</div>
    ${heroHTML(run.hero)}
    <div id="energy"><div class="enum">⚗ ${c.ink}/${c.maxInk}</div><div class="elab">INK</div></div>
    <div class="pile" id="drawpile" title="Draw pile"><div class="pnum">🂠 ${c.draw.length}</div><div class="plab">DRAW PILE</div></div>
    <div class="pile" id="discardpile" title="Discard pile"><div class="pnum">🗑️ ${c.discard.length}</div><div class="plab">DISCARD</div></div>
    <div id="hand">${hand || '<div class="hint" style="margin-bottom:110px">No cards — end your turn.</div>'}</div>
    <button class="bigbtn" id="endturn">END TURN ⏭</button>
  </div>`;
  document.querySelectorAll('[data-hand]').forEach(el => {
    el.onclick = () => clickCard(Number(el.dataset.hand));
  });
  document.querySelectorAll('[data-enemy]').forEach(el => {
    el.onclick = () => {
      if (G.selected < 0) return;
      const target = c.enemies[Number(el.dataset.enemy)];
      if (target && !target.dead) playSelected(target);
    };
  });
  $('#endturn').onclick = () => {
    blip(300, 0.12);
    G.selected = -1;
    endHeroTurn(run, c, rng, queueFx);
    afterCombatAction();
  };
  $('#drawpile').onclick = () => toast(`🂠 Draw pile: ${c.draw.length} cards · Discard: ${c.discard.length} · Exhausted: ${c.exhausted.length}`);
  $('#discardpile').onclick = $('#drawpile').onclick;
}

function clickCard(i) {
  const c = G.combat, card = CARDS[c.hand[i].id];
  if (card.cost > c.ink) { toast(`⚗ Not enough Ink — ${card.name} costs ${card.cost}`); blip(160); return; }
  if (card.target === 'enemy') {
    G.selected = G.selected === i ? -1 : i;
    blip(660, 0.05);
    show('battle');
    if (G.selected >= 0) toast(`🎯 Choose a target for ${card.name}`);
  } else {
    G.selected = i;
    playSelected(null);
  }
}

function playSelected(target) {
  const run = G.run, c = G.combat;
  const idx = G.selected; G.selected = -1;
  if (playCard(run, c, rng, idx, target, queueFx)) blip(760, 0.07);
  afterCombatAction();
}

function afterCombatAction() {
  const run = G.run, c = G.combat;
  if (c.over === 'lost') { G.endWin = false; show('end'); return; }
  if (c.over === 'won') {
    run.kills += c.enemies.length;
    if (run.relics.includes('tide_charm')) run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + 4);
    if (G.combatKind === 'boss') { G.endWin = true; show('end'); return; }
    makeReward();
    show('reward');
    return;
  }
  show('battle');
}

// ---------- rewards, shop, rest, events ----------
function draftPool(elite) {
  const ids = Object.keys(CARDS).filter(id => !STARTER_DECK.includes(id) && id !== 'ink_drop');
  const count = G.run.relics.includes('lucky_page') ? 4 : 3;
  const out = [];
  while (out.length < count) {
    const roll = rng();
    const rarity = elite ? (roll < 0.35 ? 'rare' : roll < 0.8 ? 'uncommon' : 'common')
                         : (roll < 0.12 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common');
    const id = pick(ids.filter(x => CARDS[x].rarity === rarity));
    if (!out.includes(id)) out.push(id);
  }
  return out;
}
function unownedRelic() {
  const left = Object.keys(RELICS).filter(id => !G.run.relics.includes(id));
  return left.length ? pick(left) : null;
}
function gainRelic(id) {
  G.run.relics.push(id);
  if (id === 'heavy_cover') { G.run.hero.maxHp += 12; G.run.hero.hp += 12; }
  toast(`${RELICS[id].icon} Relic gained: ${RELICS[id].name}`);
}

function makeReward() {
  const elite = G.combatKind === 'elite';
  let gold = elite ? 55 + Math.floor(rng() * 30) : 18 + Math.floor(rng() * 22) + G.run.floor * 3;
  if (G.run.relics.includes('gold_leaf')) gold = Math.round(gold * 1.25);
  G.run.gold += gold;
  G.reward = { gold, cards: draftPool(elite), relic: elite ? unownedRelic() : null, elite };
}

function renderReward() {
  const r = G.reward;
  $('#screen').innerHTML = `<div class="centerwrap">
    <h2>${r.elite ? '💀 ELITE SLAIN!' : '🏆 VICTORY!'}</h2>
    <div class="lootline">Loot: 🪙 <b>+${r.gold} gold</b>${r.relic ? ` &nbsp;·&nbsp; ${RELICS[r.relic].icon} <b>${RELICS[r.relic].name}</b> — ${RELICS[r.relic].text}` : ''}</div>
    <div class="hint" style="font-size:18px">Choose <b>1 card</b> to add to your deck (${G.run.deck.length} cards) — or skip to keep it lean:</div>
    <div class="cardrow">${r.cards.map((id, i) => cardHTML({ id, up: false }, { key: i + 1, attrs: `data-reward="${i}"` })).join('')}</div>
    <button class="bigbtn" id="skipbtn">Skip card →</button>
  </div>`;
  document.querySelectorAll('[data-reward]').forEach(el => {
    el.onclick = () => {
      const id = r.cards[Number(el.dataset.reward)];
      G.run.deck.push({ id, up: false });
      if (r.relic) gainRelic(r.relic);
      blip(880); toast(`🃏 Added ${CARDS[id].name} to your deck`);
      afterRoom();
    };
  });
  $('#skipbtn').onclick = () => { if (r.relic) gainRelic(r.relic); afterRoom(); };
}

function makeShop() {
  const price = id => ({ common: 45, uncommon: 75, rare: 130 }[CARDS[id].rarity]) + Math.floor(rng() * 16);
  G.shop = {
    cards: draftPool(false).slice(0, 3).map(id => ({ id, price: price(id), sold: false })),
    relic: unownedRelic(), relicPrice: 150, relicSold: false,
    removePrice: 75, removed: false, removing: false,
  };
}

function renderShop() {
  const s = G.shop, run = G.run;
  if (s.removing) {
    $('#screen').innerHTML = `<div class="centerwrap"><h2>✂️ Remove a card (🪙 ${s.removePrice})</h2>
      <div class="deckgrid">${run.deck.map((inst, i) => cardHTML(inst, { attrs: `data-remove="${i}"` })).join('')}</div>
      <button class="bigbtn" id="cancelbtn">Cancel</button></div>`;
    document.querySelectorAll('[data-remove]').forEach(el => {
      el.onclick = () => {
        run.gold -= s.removePrice; s.removed = true; s.removing = false;
        const [gone] = run.deck.splice(Number(el.dataset.remove), 1);
        toast(`✂️ Removed ${CARDS[gone.id].name} from your deck`);
        show('shop');
      };
    });
    $('#cancelbtn').onclick = () => { s.removing = false; show('shop'); };
    return;
  }
  $('#screen').innerHTML = `<div class="centerwrap">
    <h2>🪙 THE MARGIN MERCHANT</h2>
    <div class="lootline">“Fresh ink, dry pages, no questions.” &nbsp; You have 🪙 <b>${run.gold}</b></div>
    <div class="cardrow">
      ${s.cards.map((item, i) => `<div class="shopitem">${item.sold
        ? '<div class="reliccard"><div class="ricon">✔️</div><div class="rname">SOLD</div></div>'
        : cardHTML({ id: item.id, up: false }, { attrs: `data-buy="${i}"` })}
        <div class="price">${item.sold ? '' : '🪙 ' + item.price}</div></div>`).join('')}
      ${s.relic ? `<div class="shopitem"><div class="reliccard" data-buyrelic="1">
        <div class="ricon">${s.relicSold ? '✔️' : RELICS[s.relic].icon}</div>
        <div class="rname">${s.relicSold ? 'SOLD' : RELICS[s.relic].name}</div>
        <div class="rtext">${s.relicSold ? '' : RELICS[s.relic].text}</div></div>
        <div class="price">${s.relicSold ? '' : '🪙 ' + s.relicPrice}</div></div>` : ''}
    </div>
    <div style="display:flex;gap:18px">
      <button class="bigbtn" id="removebtn" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>✂️ Remove a card · 🪙 ${s.removePrice}</button>
      <button class="bigbtn" id="leavebtn">Leave shop →</button>
    </div>
  </div>`;
  document.querySelectorAll('[data-buy]').forEach(el => {
    el.onclick = () => {
      const item = s.cards[Number(el.dataset.buy)];
      if (run.gold < item.price) { toast('🪙 Not enough gold'); return; }
      run.gold -= item.price; item.sold = true;
      run.deck.push({ id: item.id, up: false });
      blip(990); toast(`🃏 Bought ${CARDS[item.id].name}`);
      show('shop');
    };
  });
  const rb = document.querySelector('[data-buyrelic]');
  if (rb) rb.onclick = () => {
    if (s.relicSold) return;
    if (run.gold < s.relicPrice) { toast('🪙 Not enough gold'); return; }
    run.gold -= s.relicPrice; s.relicSold = true;
    gainRelic(s.relic); show('shop');
  };
  $('#removebtn').onclick = () => { s.removing = true; show('shop'); };
  $('#leavebtn').onclick = () => afterRoom();
}

function renderRest() {
  const run = G.run;
  const heal = Math.round(run.hero.maxHp * 0.3);
  if (G.restMode === 'upgrade') {
    $('#screen').innerHTML = `<div class="centerwrap"><h2>⬆️ Upgrade a card (+)</h2>
      <div class="deckgrid">${run.deck.map((inst, i) => cardHTML(inst, { attrs: `data-up="${i}"`, cls: inst.up ? 'unplayable' : '' })).join('')}</div>
      <button class="bigbtn" id="cancelbtn">Cancel</button></div>`;
    document.querySelectorAll('[data-up]').forEach(el => {
      el.onclick = () => {
        const inst = run.deck[Number(el.dataset.up)];
        if (inst.up) return;
        inst.up = true; blip(880);
        toast(`⬆️ ${CARDS[inst.id].name}+ forged in lamplight`);
        afterRoom();
      };
    });
    $('#cancelbtn').onclick = () => { G.restMode = 'choose'; show('rest'); };
    return;
  }
  $('#screen').innerHTML = `<div class="centerwrap">
    <h2>🔥 A DRY ALCOVE</h2>
    <div class="panel" style="max-width:680px"><div class="hint" style="font-size:18px">
      A candle that the flood forgot. Rest your paper bones, or sharpen a card by its light.<br>
      Current HP: ❤️ <b>${run.hero.hp}/${run.hero.maxHp}</b></div></div>
    <div style="display:flex;gap:20px">
      <button class="bigbtn" id="healbtn">💚 Rest · heal ${heal} HP</button>
      <button class="bigbtn" id="upbtn">⬆️ Upgrade a card</button>
    </div>
  </div>`;
  $('#healbtn').onclick = () => {
    run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + heal);
    toast(`💚 Healed ${heal} HP`); afterRoom();
  };
  $('#upbtn').onclick = () => { G.restMode = 'upgrade'; show('rest'); };
}

const EVENTS = [
  { icon: '📖', title: 'A Book That Reads You', text: 'Its pages show your next fight. Reading further costs blood; closing it costs nothing.',
    a: ['🩸 Read on: lose 6 HP, gain a rare card', run => { run.hero.hp = Math.max(1, run.hero.hp - 6); const id = pick(Object.keys(CARDS).filter(x => CARDS[x].rarity === 'rare')); run.deck.push({ id, up: false }); return `🃏 Gained ${CARDS[id].name}`; }],
    b: ['🚪 Close it and walk on', () => 'The book sighs shut.'] },
  { icon: '⛲', title: 'Fountain of Clear Ink', text: 'Drink deep, or bottle some for the road and sell it upstairs.',
    a: ['💧 Drink: heal 14 HP', run => { run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + 14); return '💚 Healed 14 HP'; }],
    b: ['🪙 Bottle it: gain 60 gold', run => { run.gold += 60; return '🪙 +60 gold'; }] },
  { icon: '🦉', title: 'The Index Owl', text: 'It offers to tear out a page of you — a weak card — in exchange for a shiny trinket.',
    a: ['✂️ Trade: remove a random starter card, gain a relic', run => {
        const i = run.deck.findIndex(d => STARTER_DECK.includes(d.id));
        if (i >= 0) run.deck.splice(i, 1);
        const r = unownedRelic(); if (r) gainRelic(r);
        return r ? `${RELICS[r].icon} Gained ${RELICS[r].name}` : 'No relics left to give.';
      }],
    b: ['🙏 Decline politely', () => 'The owl blinks, twice.'] },
];
function makeEvent() { G.event = pick(EVENTS); }
function renderEvent() {
  const ev = G.event;
  $('#screen').innerHTML = `<div class="centerwrap">
    <div style="font-size:72px">${ev.icon}</div>
    <h2>${ev.title}</h2>
    <div class="panel" style="max-width:700px"><div class="hint" style="font-size:18px">${ev.text}</div></div>
    <div style="display:flex;gap:20px;flex-wrap:wrap;justify-content:center">
      <button class="bigbtn" id="eva">${ev.a[0]}</button>
      <button class="bigbtn" id="evb">${ev.b[0]}</button>
    </div>
  </div>`;
  $('#eva').onclick = () => { toast(ev.a[1](G.run)); afterRoom(); };
  $('#evb').onclick = () => { toast(ev.b[1](G.run)); afterRoom(); };
}

function renderDeck() {
  const run = G.run;
  $('#screen').innerHTML = `<div class="centerwrap">
    <h2>🃏 YOUR DECK — ${run.deck.length} cards</h2>
    <div class="deckgrid">${[...run.deck].sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost)
      .map(inst => cardHTML(inst)).join('')}</div>
    <button class="bigbtn" id="backbtn">← Back</button>
  </div>`;
  $('#backbtn').onclick = () => show(G.returnTo || 'map');
}

function renderEnd() {
  const run = G.run, win = G.endWin;
  $('#screen').innerHTML = `<div class="centerwrap">
    <div style="font-size:76px">${win ? '👑📚✨' : '💀🌊'}</div>
    <h2 style="font-size:54px">${win ? 'THE LIBRARY IS YOURS!' : 'THE INK CLAIMS YOU'}</h2>
    <div class="panel"><div class="endstats">
      ${win ? 'The Flood Librarian dissolves into a thousand bookmarks.<br>The Drowned Library dries its pages — and writes your name first.'
            : 'Your pages scatter on the black water… but every run teaches the ink a new trick.'}<br>
      🏯 Floor reached: <b>${run.floor + 1}/8</b> &nbsp;·&nbsp; ⚔️ Enemies slain: <b>${run.kills}</b><br>
      🃏 Final deck: <b>${run.deck.length} cards</b> &nbsp;·&nbsp; ${run.relics.map(id => RELICS[id].icon).join(' ') || 'no relics'} &nbsp;·&nbsp; 🪙 ${run.gold}
    </div></div>
    <button class="bigbtn" id="againbtn">↻ &nbsp;NEW RUN</button>
  </div>`;
  blip(win ? 880 : 180, 0.3);
  $('#againbtn').onclick = () => { G = freshState(); show('title'); };
}

function freshState() {
  return { run: newRun(), screen: 'title', combat: null, combatKind: 'fight',
           selected: -1, reward: null, shop: null, event: null, restMode: 'choose',
           returnTo: 'map', fxQueue: [], endWin: false };
}

// ---------- keyboard ----------
addEventListener('keydown', e => {
  if (!G) return;
  if (G.screen === 'battle') {
    if (e.code === 'Space' || e.key === 'Enter' && G.selected < 0) {
      e.preventDefault(); $('#endturn')?.click();
    } else if (e.key === 'Escape') { G.selected = -1; show('battle'); }
    else if (/^[1-9]$/.test(e.key)) {
      const i = Number(e.key) - 1;
      if (i < G.combat.hand.length) clickCard(i);
    } else if (G.selected >= 0 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'd')) {
      const alive = G.combat.enemies.filter(x => !x.dead);
      if (alive.length) playSelected(alive[e.key === 'ArrowRight' || e.key === 'd' ? alive.length - 1 : 0]);
    }
  } else if (G.screen === 'reward' && /^[1-4]$/.test(e.key)) {
    document.querySelector(`[data-reward="${Number(e.key) - 1}"]`)?.click();
  } else if (G.screen === 'title' && (e.key === 'Enter' || e.code === 'Space')) {
    $('#startbtn')?.click();
  }
});

// ---------- screenshot staging (?shot=battle|map|reward|shop) ----------
function stageShot(kind) {
  const run = G.run;
  run.deck.push({ id: 'twin_quills', up: true }, { id: 'acid_ink', up: false },
                { id: 'fold_wall', up: false }, { id: 'palimpsest', up: false }, { id: 'red_pen', up: false });
  run.relics = ['brass_nib', 'wax_seal', 'tide_charm'];
  run.gold = 187; run.hero.hp = 54; run.floor = 3;
  if (kind === 'battle') {
    G.combatKind = 'elite';
    G.combat = startCombat(run, ['red_editor', 'margin_wraith'], rng);
    beginHeroTurn(run, G.combat, rng, queueFx);
    const c = G.combat;
    c.turn = 3; c.ink = 3;
    c.enemies[0].hp = 68; c.enemies[0].soak = 4; c.enemies[0].exposed = 1; c.enemies[0].moveIdx = 0;
    c.enemies[1].hp = 31; c.enemies[1].ward = 6; c.enemies[1].moveIdx = 1;
    run.hero.ward = 9; run.hero.might = 2;
    c.hand = [{ id: 'executioner', up: false }, { id: 'twin_quills', up: true },
              { id: 'ink_blot', up: false }, { id: 'fold_wall', up: false }, { id: 'blank_page', up: false }];
    c.draw = c.draw.slice(0, 8); c.discard = [{ id: 'nib_strike', up: false }, { id: 'paper_guard', up: false },
              { id: 'dog_ear', up: false }, { id: 'margin_cut', up: false }, { id: 'wet_page', up: false }, { id: 'nib_strike', up: false }];
    show('battle');
  } else if (kind === 'map') {
    let node = run.map[0][1];
    for (let r = 0; r < 3; r++) {
      node.done = true; run.currentNode = node.id;
      node = findNode(run.map, node.next[0]);
    }
    run.floor = 3;
    run.openNodes = run.map[3].map(n => n.id).filter(id => {
      const prev = findNode(run.map, run.currentNode);
      return prev.next.includes(id);
    });
    show('map');
  } else if (kind === 'reward') {
    G.combatKind = 'elite';
    G.reward = { gold: 72, cards: ['grand_finale', 'living_ink', 'floodgate'], relic: 'lucky_page', elite: true };
    show('reward');
  } else if (kind === 'shop') {
    G.shop = { cards: [{ id: 'drowned_choir', price: 138, sold: false },
                       { id: 'inkwell', price: 82, sold: false },
                       { id: 'heavy_tome', price: 79, sold: false }],
               relic: 'spare_ink', relicPrice: 150, relicSold: false,
               removePrice: 75, removed: false, removing: false };
    show('shop');
  } else {
    show('title');
  }
}

G = freshState();
fitStage();
const shot = params.get('shot');
if (shot) stageShot(shot); else show('title');
