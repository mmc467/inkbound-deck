// Card library, relics and card art for INKBOUND.
// Card fields: cost, type, rarity, target ('enemy'|'all'|'self'), fx = effect list.
// Effects: dmg, hits, ward (block), draw, ink (energy), soak (poison), weak, exposed
// (vulnerable), might (strength), heal, exhaustSelf, shuffleInk (add Ink Drops).

export const CARDS = {
  // ---- starting deck ----
  nib_strike:  { name:'Nib Strike', cost:1, type:'Attack', rarity:'common', target:'enemy', art:'sword', hue:210, fx:[['dmg',6]], text:'Deal <b>6</b> damage.' },
  paper_guard: { name:'Paper Guard', cost:1, type:'Skill', rarity:'common', target:'self', art:'shield', hue:190, fx:[['ward',6]], text:'Gain <b>6</b> Ward.' },
  ink_blot:    { name:'Ink Blot', cost:1, type:'Attack', rarity:'common', target:'enemy', art:'drop', hue:265, fx:[['dmg',4],['soak',3]], text:'Deal <b>4</b> damage. Apply <b>3</b> Soak.' },
  // ---- commons ----
  margin_cut:  { name:'Margin Cut', cost:0, type:'Attack', rarity:'common', target:'enemy', art:'sword', hue:160, fx:[['dmg',4]], text:'Deal <b>4</b> damage.' },
  fold_wall:   { name:'Fold Wall', cost:1, type:'Skill', rarity:'common', target:'self', art:'shield', hue:45, fx:[['ward',9]], text:'Gain <b>9</b> Ward.' },
  quick_sketch:{ name:'Quick Sketch', cost:0, type:'Skill', rarity:'common', target:'self', art:'feather', hue:200, fx:[['draw',2],['exhaustSelf',1]], text:'Draw <b>2</b> cards. Exhaust.' },
  footnote:    { name:'Footnote Jab', cost:1, type:'Attack', rarity:'common', target:'enemy', art:'eye', hue:280, fx:[['dmg',5],['weak',1]], text:'Deal <b>5</b> damage. Apply <b>1</b> Weak.' },
  blot_burst:  { name:'Blot Burst', cost:1, type:'Attack', rarity:'common', target:'all', art:'burst', hue:300, fx:[['dmg',5]], text:'Deal <b>5</b> damage to ALL enemies.' },
  wet_page:    { name:'Wet Page', cost:1, type:'Skill', rarity:'common', target:'enemy', art:'wave', hue:195, fx:[['soak',5]], text:'Apply <b>5</b> Soak.' },
  dog_ear:     { name:'Dog-Ear', cost:1, type:'Skill', rarity:'common', target:'self', art:'book', hue:35, fx:[['ward',5],['draw',1]], text:'Gain <b>5</b> Ward. Draw <b>1</b> card.' },
  underline:   { name:'Underline', cost:1, type:'Attack', rarity:'common', target:'enemy', art:'bolt', hue:20, fx:[['dmg',7],['exposed',1]], text:'Deal <b>7</b> damage. Apply <b>1</b> Exposed.' },
  // ---- uncommons ----
  twin_quills: { name:'Twin Quills', cost:1, type:'Attack', rarity:'uncommon', target:'enemy', art:'feather', hue:330, fx:[['dmg',4],['hits',2]], text:'Deal <b>4</b> damage twice.' },
  inkwell:     { name:'Deep Inkwell', cost:1, type:'Skill', rarity:'uncommon', target:'self', art:'drop', hue:230, fx:[['ink',2],['exhaustSelf',1]], text:'Gain <b>2</b> Ink. Exhaust.' },
  red_pen:     { name:'Red Pen', cost:2, type:'Attack', rarity:'uncommon', target:'enemy', art:'sword', hue:0, fx:[['dmg',13]], text:'Deal <b>13</b> damage.' },
  binding:     { name:'Iron Binding', cost:2, type:'Skill', rarity:'uncommon', target:'self', art:'shield', hue:220, fx:[['ward',15]], text:'Gain <b>15</b> Ward.' },
  palimpsest:  { name:'Palimpsest', cost:1, type:'Skill', rarity:'uncommon', target:'self', art:'book', hue:260, fx:[['draw',3]], text:'Draw <b>3</b> cards.' },
  acid_ink:    { name:'Acid Ink', cost:1, type:'Attack', rarity:'uncommon', target:'enemy', art:'flask', hue:120, fx:[['dmg',3],['soak',6]], text:'Deal <b>3</b> damage. Apply <b>6</b> Soak.' },
  heavy_tome:  { name:'Heavy Tome', cost:2, type:'Attack', rarity:'uncommon', target:'enemy', art:'book', hue:25, fx:[['dmg',10],['weak',2]], text:'Deal <b>10</b> damage. Apply <b>2</b> Weak.' },
  second_draft:{ name:'Second Draft', cost:1, type:'Power', rarity:'uncommon', target:'self', art:'star', hue:50, fx:[['might',2]], text:'Gain <b>2</b> Might.' },
  floodgate:   { name:'Floodgate', cost:2, type:'Attack', rarity:'uncommon', target:'all', art:'wave', hue:205, fx:[['dmg',9],['soak',2]], text:'Deal <b>9</b> damage and <b>2</b> Soak to ALL.' },
  glass_nib:   { name:'Glass Nib', cost:0, type:'Attack', rarity:'uncommon', target:'enemy', art:'bolt', hue:180, fx:[['dmg',8],['selfhurt',2]], text:'Deal <b>8</b> damage. Lose <b>2</b> HP.' },
  // ---- rares ----
  grand_finale:{ name:'Grand Finale', cost:3, type:'Attack', rarity:'rare', target:'all', art:'burst', hue:45, fx:[['dmg',18]], text:'Deal <b>18</b> damage to ALL enemies.' },
  living_ink:  { name:'Living Ink', cost:2, type:'Power', rarity:'rare', target:'self', art:'drop', hue:275, fx:[['might',3],['draw',2]], text:'Gain <b>3</b> Might. Draw <b>2</b> cards.' },
  blank_page:  { name:'Blank Page', cost:0, type:'Skill', rarity:'rare', target:'self', art:'moon', hue:240, fx:[['ink',1],['draw',2],['exhaustSelf',1]], text:'Gain <b>1</b> Ink. Draw <b>2</b>. Exhaust.' },
  executioner: { name:"Editor's Axe", cost:2, type:'Attack', rarity:'rare', target:'enemy', art:'sword', hue:350, fx:[['dmg',16],['exposed',2]], text:'Deal <b>16</b> damage. Apply <b>2</b> Exposed.' },
  drowned_choir:{ name:'Drowned Choir', cost:2, type:'Skill', rarity:'rare', target:'all', art:'moon', hue:255, fx:[['soak',8],['weak',2]], text:'ALL enemies gain <b>8</b> Soak and <b>2</b> Weak.' },
  aegis_script:{ name:'Aegis Script', cost:2, type:'Skill', rarity:'rare', target:'self', art:'shield', hue:55, fx:[['ward',14],['heal',4]], text:'Gain <b>14</b> Ward. Heal <b>4</b> HP.' },
  ink_drop:    { name:'Ink Drop', cost:0, type:'Skill', rarity:'common', target:'self', art:'drop', hue:215, fx:[['ink',1],['exhaustSelf',1]], text:'Gain <b>1</b> Ink. Exhaust.' },
};

export const STARTER_DECK = ['nib_strike','nib_strike','nib_strike','nib_strike','paper_guard','paper_guard','paper_guard','paper_guard','ink_blot','dog_ear'];

export const RELICS = {
  brass_nib:   { icon:'🖋️', name:'Brass Nib', text:'Your first Attack each combat deals +4 damage.' },
  wax_seal:    { icon:'🔴', name:'Wax Seal', text:'Start each combat with 8 Ward.' },
  blue_ribbon: { icon:'🎀', name:'Blue Ribbon', text:'Draw 1 extra card on turn 1.' },
  gold_leaf:   { icon:'🍂', name:'Gold Leaf', text:'Gain 25% more gold from fights.' },
  tide_charm:  { icon:'🐚', name:'Tide Charm', text:'Heal 4 HP after each fight.' },
  heavy_cover: { icon:'📕', name:'Heavy Cover', text:'+12 Max HP. Heal 12 now.' },
  spare_ink:   { icon:'🧪', name:'Spare Inkpot', text:'+1 Ink on your first turn of each combat.' },
  lucky_page:  { icon:'🍀', name:'Lucky Page', text:'Card rewards offer a 4th card.' },
};

// Upgraded copies scale the first number in the text and in fx.
export function upgradedFx(card) {
  let done = false;
  return card.fx.map(([k, v]) => {
    if (!done && ['dmg','ward','soak','draw'].includes(k)) { done = true; return [k, v + (k === 'draw' ? 1 : 3)]; }
    return [k, v];
  });
}
export function upgradedText(card) {
  return card.text.replace(/<b>(\d+)<\/b>/, (m, n) => `<b class="upg">${+n + (card.text.includes('Draw') && +n <= 3 ? 1 : 3)}</b>`);
}

// ---- procedural SVG card art: one bold glyph over an ink-wash sky ----
const GLYPHS = {
  sword:  '<path d="M100 18 L112 78 L104 118 L96 118 L88 78 Z" fill="#f4e8c8"/><rect x="78" y="118" width="44" height="9" rx="4" fill="#d9a83c"/><rect x="95" y="127" width="10" height="22" rx="4" fill="#6b4d16"/>',
  shield: '<path d="M100 16 L142 30 V78 C142 116 122 138 100 150 C78 138 58 116 58 78 V30 Z" fill="#dfe9e4" stroke="#d9a83c" stroke-width="6"/><path d="M100 34 V132 M72 52 H128" stroke="#3f8f9a" stroke-width="7"/>',
  drop:   '<path d="M100 14 C100 14 58 74 58 104 a42 42 0 0 0 84 0 C142 74 100 14 100 14Z" fill="#2b2f6b"/><ellipse cx="84" cy="102" rx="11" ry="17" fill="#8fd4e8" opacity=".75"/>',
  feather:'<path d="M138 14 C86 30 56 78 52 140 C96 132 134 92 138 14Z" fill="#f4e8c8"/><path d="M60 132 C88 92 112 56 134 24" stroke="#c9a45c" stroke-width="5" fill="none"/>',
  eye:    '<path d="M24 84 Q100 18 176 84 Q100 150 24 84Z" fill="#f4e8c8"/><circle cx="100" cy="84" r="30" fill="#7a2c4d"/><circle cx="100" cy="84" r="13" fill="#14081c"/>',
  burst:  '<path d="M100 8 L114 58 L164 34 L128 76 L182 84 L130 104 L160 146 L112 118 L100 168 L88 118 L40 146 L70 104 L18 84 L72 76 L36 34 L86 58Z" fill="#f0c75e" stroke="#a97f36" stroke-width="4"/>',
  wave:   '<path d="M8 108 Q48 58 92 96 T192 84 V168 H8Z" fill="#2b8a99"/><path d="M8 84 Q52 38 100 72 T192 58" stroke="#d9f4f2" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="150" cy="40" r="17" fill="#f4e8c8"/>',
  book:   '<path d="M100 34 C78 20 50 18 30 26 V142 C50 134 78 136 100 150 C122 136 150 134 170 142 V26 C150 18 122 20 100 34Z" fill="#f4e8c8" stroke="#8a6d35" stroke-width="5"/><path d="M100 34 V150 M44 52 C60 46 78 47 90 54 M44 76 C60 70 78 71 90 78 M110 54 C122 47 140 46 156 52 M110 78 C122 71 140 70 156 76" stroke="#9a8a63" stroke-width="4" fill="none"/>',
  bolt:   '<path d="M112 6 L52 96 H94 L78 162 L150 66 H106Z" fill="#f0c75e" stroke="#a97f36" stroke-width="4"/>',
  flask:  '<path d="M86 14 h28 M92 14 v44 L58 128 a14 14 0 0 0 13 20 h58 a14 14 0 0 0 13-20 L108 58 V14" fill="none" stroke="#dfe9e4" stroke-width="7"/><path d="M70 104 h60 l12 24 a14 14 0 0 1-13 20 H71 a14 14 0 0 1-13-20Z" fill="#7ed957" opacity=".85"/><circle cx="92" cy="122" r="6" fill="#eaffea"/><circle cx="112" cy="134" r="4" fill="#eaffea"/>',
  star:   '<path d="M100 12 L120 66 L178 68 L132 104 L148 160 L100 128 L52 160 L68 104 L22 68 L80 66Z" fill="#f0c75e" stroke="#a97f36" stroke-width="4"/>',
  moon:   '<path d="M128 14 a74 74 0 1 0 44 118 a60 60 0 0 1-44-118Z" fill="#e8e4f4"/><circle cx="150" cy="46" r="6" fill="#f4e8c8"/><circle cx="168" cy="88" r="4" fill="#f4e8c8"/>',
};

export function cardArtSVG(card) {
  const h = card.hue;
  return `<svg viewBox="0 0 200 168" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="g${h}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${h},55%,34%)"/><stop offset="1" stop-color="hsl(${h},65%,13%)"/>
    </linearGradient></defs>
    <rect width="200" height="168" fill="url(#g${h})"/>
    <circle cx="168" cy="26" r="34" fill="hsla(${h},80%,75%,.28)"/>
    <path d="M0 150 Q60 128 110 146 T200 140 V168 H0Z" fill="rgba(0,0,0,.35)"/>
    ${GLYPHS[card.art] || GLYPHS.star}</svg>`;
}
