// DOM rendering: cards, enemies with intents, top bar, branching map.
import { CARDS, RELICS, cardArtSVG, upgradedText } from './cards.js';
import { enemySpriteSVG, heroSpriteSVG, intentLabel } from './enemies.js';
import { NODE_ICONS, NODE_NAMES, findNode } from './map.js';
import { currentIntent } from './combat.js';

export const $ = sel => document.querySelector(sel);
export const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHTML(inst, opts = {}) {
  const card = CARDS[inst.id];
  const name = card.name + (inst.up ? '+' : '');
  const text = inst.up ? upgradedText(card) : card.text;
  return `<div class="card rarity-${card.rarity}${opts.cls ? ' ' + opts.cls : ''}" ${opts.attrs || ''} title="${esc(card.name)}">
    <div class="cost">${card.cost}</div>
    <div class="cname">${esc(name)}</div>
    <div class="art">${cardArtSVG(card)}</div>
    <div class="ctype">${card.type} · ${card.rarity}</div>
    <div class="ctext">${text}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
  </div>`;
}

export function statusChips(u) {
  const chips = [];
  if (u.ward > 0) chips.push(`<span class="chip ward">🛡️ Ward ${u.ward}</span>`);
  if (u.might > 0) chips.push(`<span class="chip good">💪 Might ${u.might}</span>`);
  if (u.soak > 0) chips.push(`<span class="chip bad">💧 Soak ${u.soak}</span>`);
  if (u.weak > 0) chips.push(`<span class="chip bad">🌀 Weak ${u.weak}</span>`);
  if (u.exposed > 0) chips.push(`<span class="chip bad">🎯 Exposed ${u.exposed}</span>`);
  return `<div class="chips">${chips.join('')}</div>`;
}

export function enemyHTML(enemy, idx, targetable) {
  const intent = intentLabel(currentIntent(enemy));
  return `<div class="enemy${enemy.boss ? ' boss' : ''}${targetable ? ' targetable' : ''}" data-enemy="${idx}">
    <div class="intent" title="Intent: ${intent.label} ${intent.big}">${intent.icon} ${intent.big} <span class="ilab">${intent.label}</span></div>
    <div class="sprite">${enemySpriteSVG(enemy)}</div>
    <div class="ename">${esc(enemy.name)}</div>
    <div class="ehp"><div class="ehpfill" style="width:${Math.max(0, enemy.hp / enemy.maxHp * 100)}%"></div><span>❤️ ${enemy.hp} / ${enemy.maxHp}</span></div>
    ${statusChips(enemy)}
  </div>`;
}

export function heroHTML(hero) {
  return `<div id="hero">
    <div class="sprite">${heroSpriteSVG()}</div>
    <div class="ename">✒️ The Paper Knight</div>
    ${statusChips(hero)}
  </div>`;
}

export function renderTopbar(run, screen) {
  const relics = run.relics.map(id => `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  $('#topbar').innerHTML = `
    <span class="logo">INKBOUND</span>
    <span class="stat">❤️ <span class="hpbar"><span class="hpfill" style="display:block;width:${Math.max(0, run.hero.hp / run.hero.maxHp * 100)}%"></span></span> ${run.hero.hp}/${run.hero.maxHp}</span>
    <span class="stat">🪙 ${run.gold}</span>
    <span class="stat">🏯 Floor ${run.floor + 1}/8</span>
    <span class="stat">${relics}</span>
    <span class="spacer"></span>
    <button id="deckbtn">🃏 Deck (${run.deck.length})</button>
    ${screen !== 'title' ? '<button id="mapbtn">🗺️ Map</button>' : ''}`;
}

export function mapHTML(run) {
  const W = 980, H = 560;
  const pos = n => [70 + n.x * (W - 140), 46 + n.y * (H - 92)];
  let edges = '';
  for (const row of run.map) for (const n of row) for (const nextId of n.next) {
    const m = findNode(run.map, nextId);
    const [x1, y1] = pos(n), [x2, y2] = pos(m);
    const lit = n.done && run.openNodes.includes(nextId);
    edges += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${lit ? '#e8c87e' : 'rgba(180,205,200,.4)'}" stroke-width="${lit ? 4 : 2.5}" stroke-dasharray="7 6"/>`;
  }
  let nodes = '';
  for (const row of run.map) for (const n of row) {
    const [x, y] = pos(n);
    const cls = ['node', n.kind === 'boss' ? 'bossnode' : '', n.done ? 'done' : '',
      run.currentNode === n.id ? 'current' : '', run.openNodes.includes(n.id) ? 'open' : ''].join(' ');
    nodes += `<div class="${cls}" data-node="${n.id}" style="left:${x}px;top:${y}px" title="${NODE_NAMES[n.kind]}">${NODE_ICONS[n.kind]}</div>`;
  }
  return `<div id="mapwrap">
    <h2>🗺️ THE DROWNED LIBRARY — choose your next room</h2>
    <div id="map"><svg class="edges" viewBox="0 0 ${W} ${H}">${edges}</svg>${nodes}</div>
    <div class="legend"><span>⚔️ Fight</span><span>💀 Elite (relic)</span><span>🔥 Rest / Upgrade</span><span>🪙 Shop</span><span>❓ Mystery</span><span>👑 Flood Librarian — final boss</span></div>
  </div>`;
}
