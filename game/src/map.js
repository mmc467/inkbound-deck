// Branching room map: 8 rows of choices climbing to the Flood Librarian.
// Node kinds: fight, elite, rest, shop, event, boss. Edges only go one row up.

export const NODE_ICONS = { fight:'⚔️', elite:'💀', rest:'🔥', shop:'🪙', event:'❓', boss:'👑' };
export const NODE_NAMES = { fight:'Fight', elite:'Elite — relic!', rest:'Rest / Upgrade', shop:'Shop', event:'Mystery', boss:'THE FLOOD LIBRARIAN' };

export function generateMap(rng) {
  const rows = [];
  const widthPlan = [3, 4, 3, 4, 3, 4, 3, 1]; // last row is the boss alone
  for (let r = 0; r < widthPlan.length; r++) {
    const row = [];
    for (let i = 0; i < widthPlan[r]; i++) {
      let kind = 'fight';
      if (r === widthPlan.length - 1) kind = 'boss';
      else if (r === 0) kind = 'fight';
      else if (r === widthPlan.length - 2) kind = i === 1 ? 'rest' : (rng() < 0.5 ? 'shop' : 'fight');
      else {
        const roll = rng();
        kind = roll < 0.52 ? 'fight' : roll < 0.66 ? 'event' : roll < 0.79 ? 'elite' : roll < 0.90 ? 'shop' : 'rest';
      }
      row.push({
        id: r + '-' + i, row: r, col: i, kind,
        x: (i + 0.5) / widthPlan[r] + (rng() - 0.5) * 0.045,
        y: 1 - r / (widthPlan.length - 1),
        next: [], done: false,
      });
    }
    rows.push(row);
  }
  // Connect each node to 1-2 nodes in the row above (nearest columns first),
  // then guarantee every upper node is reachable from below.
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const above = [...rows[r + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(above[0].id);
      if (above[1] && rng() < 0.62) node.next.push(above[1].id);
    }
    for (const up of rows[r + 1]) {
      if (!rows[r].some(n => n.next.includes(up.id))) {
        const nearest = [...rows[r]].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return rows;
}

export function findNode(rows, id) {
  for (const row of rows) for (const n of row) if (n.id === id) return n;
  return null;
}
