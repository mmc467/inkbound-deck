// Enemy roster, intent patterns and procedural SVG sprites for INKBOUND.
// A move is [kind, amount]: attack (per hit), hits, ward, buff (+Might),
// soak/weak/exposed applied to the hero, heal, summon is handled by the boss.

export const ENEMIES = {
  blotling:   { name:'Blotling', hp:34, sprite:'blot', hue:265,
    moves:[['attack',7],['attack',5],['ward',8],['attack',9]] },
  margin_wraith:{ name:'Margin Wraith', hp:42, sprite:'wraith', hue:200,
    moves:[['weak',1],['attack',9],['attack',6],['ward',10]] },
  soggy_tome: { name:'Soggy Tome', hp:52, sprite:'tome', hue:35,
    moves:[['attack',8],['buff',2],['attack',11],['ward',12]] },
  quill_imp:  { name:'Quill Imp', hp:30, sprite:'imp', hue:330,
    moves:[['attack',4],['attack',4],['exposed',1],['attack',8]] },
  ink_eel:    { name:'Ink Eel', hp:46, sprite:'eel', hue:185,
    moves:[['soak',3],['attack',10],['attack',7],['ward',9]] },
  // elites
  red_editor: { name:'The Red Editor', hp:84, sprite:'editor', hue:0, elite:true,
    moves:[['attack',13],['exposed',2],['attack',9],['buff',3],['attack',16]] },
  drowned_archivist:{ name:'Drowned Archivist', hp:96, sprite:'wraith', hue:230, elite:true,
    moves:[['soak',4],['attack',12],['ward',16],['attack',15],['weak',2]] },
  // boss
  flood_librarian:{ name:'THE FLOOD LIBRARIAN', hp:174, sprite:'librarian', hue:210, boss:true,
    moves:[['attack',14],['soak',4],['attack',10],['buff',3],['attack',18],['ward',20],['attack',12]] },
};

export const ENCOUNTERS = {
  fight: [['blotling','quill_imp'], ['margin_wraith'], ['soggy_tome','blotling'],
          ['ink_eel','quill_imp'], ['margin_wraith','blotling'], ['soggy_tome'],
          ['ink_eel','margin_wraith'], ['quill_imp','quill_imp','blotling']],
  elite: [['red_editor'], ['drowned_archivist']],
  boss:  [['flood_librarian']],
};

export function intentLabel(move) {
  const [kind, n] = move;
  if (kind === 'attack') return { icon:'⚔️', big:String(n), label:'attacking' };
  if (kind === 'ward') return { icon:'🛡️', big:String(n), label:'gaining Ward' };
  if (kind === 'buff') return { icon:'💪', big:'+'+n, label:'gaining Might' };
  if (kind === 'soak') return { icon:'💧', big:String(n), label:'Soak on you' };
  if (kind === 'weak') return { icon:'🌀', big:String(n), label:'Weak on you' };
  if (kind === 'exposed') return { icon:'🎯', big:String(n), label:'Exposed on you' };
  if (kind === 'heal') return { icon:'💚', big:String(n), label:'healing' };
  return { icon:'❓', big:'', label:'…' };
}

// ---- hand-drawn SVG creature sprites (no external art) ----
const SPRITES = {
  blot: h => `<ellipse cx="100" cy="150" rx="72" ry="52" fill="hsl(${h},45%,20%)"/>
    <circle cx="52" cy="112" r="26" fill="hsl(${h},45%,24%)"/><circle cx="148" cy="106" r="30" fill="hsl(${h},45%,22%)"/>
    <path d="M40 196 q6-26 14 0 M92 200 q6-30 14 0 M146 196 q6-24 14 0" stroke="hsl(${h},45%,20%)" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="76" cy="140" r="13" fill="#fff"/><circle cx="124" cy="140" r="13" fill="#fff"/>
    <circle cx="79" cy="143" r="6" fill="#12081f"/><circle cx="121" cy="143" r="6" fill="#12081f"/>
    <path d="M78 176 q22 14 44 0" stroke="#e8c87e" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  wraith: h => `<path d="M100 22 C56 22 40 66 44 118 L38 196 L66 172 L88 198 L108 170 L132 196 L156 170 L160 112 C164 62 144 22 100 22Z" fill="hsla(${h},60%,72%,.88)"/>
    <path d="M100 22 C56 22 40 66 44 118 L38 196 L66 172 L88 198 L108 170 L132 196 L156 170 L160 112 C164 62 144 22 100 22Z" fill="none" stroke="hsla(${h},80%,88%,.8)" stroke-width="3"/>
    <ellipse cx="78" cy="86" rx="10" ry="16" fill="#0a1420"/><ellipse cx="122" cy="86" rx="10" ry="16" fill="#0a1420"/>
    <ellipse cx="100" cy="124" rx="11" ry="17" fill="#0a1420"/>
    <path d="M46 128 q-30 10-38 36 M154 128 q30 10 38 36" stroke="hsla(${h},60%,72%,.9)" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  tome: h => `<rect x="34" y="52" width="132" height="140" rx="10" fill="hsl(${h},55%,30%)"/>
    <rect x="46" y="64" width="108" height="116" rx="6" fill="#e9dcba"/>
    <path d="M58 92 h84 M58 112 h84 M58 132 h60" stroke="#9a8a63" stroke-width="5"/>
    <circle cx="80" cy="82" r="9" fill="#fff"/><circle cx="120" cy="82" r="9" fill="#fff"/>
    <circle cx="82" cy="84" r="4" fill="#1c1206"/><circle cx="118" cy="84" r="4" fill="#1c1206"/>
    <path d="M70 158 l10-12 10 12 10-12 10 12 10-12 10 12" stroke="#7a2c14" stroke-width="5" fill="none"/>
    <path d="M34 120 q-26 6-30 30 M166 120 q26 6 30 30" stroke="hsl(${h},55%,30%)" stroke-width="12" fill="none" stroke-linecap="round"/>`,
  imp: h => `<circle cx="100" cy="104" r="54" fill="hsl(${h},55%,42%)"/>
    <path d="M58 66 L34 18 L78 44 M142 66 L166 18 L122 44" fill="hsl(${h},55%,34%)"/>
    <circle cx="80" cy="96" r="11" fill="#fff"/><circle cx="120" cy="96" r="11" fill="#fff"/>
    <circle cx="83" cy="99" r="5" fill="#1c0612"/><circle cx="117" cy="99" r="5" fill="#1c0612"/>
    <path d="M74 132 q26 18 52 0 l-8 14 h-36Z" fill="#fff"/>
    <path d="M52 140 q-34 22-30 52 M148 140 q34 22 30 52" stroke="hsl(${h},55%,42%)" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M150 178 l34-44 6 40-26 18Z" fill="#f4e8c8"/>`,
  eel: h => `<path d="M30 188 C20 110 70 60 118 78 C160 94 168 44 142 26 C176 34 192 84 168 122 C146 158 96 150 84 186Z" fill="hsl(${h},60%,30%)"/>
    <path d="M30 188 C20 110 70 60 118 78" fill="none" stroke="hsl(${h},75%,55%)" stroke-width="7" stroke-linecap="round"/>
    <circle cx="140" cy="58" r="10" fill="#fff"/><circle cx="143" cy="60" r="5" fill="#06202a"/>
    <path d="M150 84 q14 8 26 2 M154 96 l6 12 M166 92 l6 11" stroke="#d9f4f2" stroke-width="4" fill="none"/>
    <path d="M66 96 q-26-16-44-8 q16 22 40 24" fill="hsl(${h},70%,45%)"/>`,
  editor: h => `<path d="M52 200 L62 96 Q100 74 138 96 L148 200Z" fill="#3d0f14"/>
    <circle cx="100" cy="62" r="38" fill="#e8c9a8"/>
    <path d="M60 54 a40 34 0 0 1 80 0 l-6-26 a46 30 0 0 0-68 0Z" fill="#8a1f1f"/>
    <circle cx="84" cy="62" r="5" fill="#20060a"/><circle cx="116" cy="62" r="5" fill="#20060a"/>
    <path d="M72 50 l22 6 M128 50 l-22 6" stroke="#20060a" stroke-width="5" stroke-linecap="round"/>
    <path d="M84 88 q16-8 32 0" stroke="#7a2c14" stroke-width="5" fill="none"/>
    <path d="M140 130 L188 60 l10 8-42 76Z" fill="#c22f2f"/><path d="M188 60 l14-22 2 30Z" fill="#f4e8c8"/>
    <path d="M60 130 q-30 18-34 48" stroke="#3d0f14" stroke-width="15" fill="none" stroke-linecap="round"/>`,
  librarian: h => `<path d="M38 210 L54 92 Q100 62 146 92 L162 210Z" fill="hsl(${h},55%,20%)"/>
    <path d="M54 92 Q100 62 146 92 L140 130 Q100 108 60 130Z" fill="hsl(${h},60%,30%)"/>
    <circle cx="100" cy="56" r="36" fill="#cfe0dc"/>
    <path d="M62 50 a38 34 0 0 1 76 0 l-4-30 a44 32 0 0 0-68 0Z" fill="hsl(${h},55%,16%)"/>
    <circle cx="85" cy="56" r="6" fill="#7fd4d9"/><circle cx="115" cy="56" r="6" fill="#7fd4d9"/>
    <path d="M82 84 q18 10 36 0" stroke="#0f2c38" stroke-width="5" fill="none"/>
    <circle cx="85" cy="56" r="14" fill="none" stroke="#d9a83c" stroke-width="3.5"/><circle cx="115" cy="56" r="14" fill="none" stroke="#d9a83c" stroke-width="3.5"/><path d="M99 56 h2" stroke="#d9a83c" stroke-width="3.5"/>
    <rect x="128" y="128" width="58" height="72" rx="6" fill="#7a2c4d" transform="rotate(10 157 164)"/>
    <rect x="138" y="138" width="40" height="52" rx="4" fill="#e9dcba" transform="rotate(10 157 164)"/>
    <path d="M52 140 q-36 24-38 62" stroke="hsl(${h},55%,20%)" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M20 214 q30-14 60 0 t60 0 t60 0" stroke="#2b8a99" stroke-width="8" fill="none" stroke-linecap="round"/>`,
};

export function enemySpriteSVG(enemy) {
  const draw = SPRITES[enemy.sprite] || SPRITES.blot;
  return `<svg viewBox="0 0 200 215">${draw(enemy.hue)}</svg>`;
}

export function heroSpriteSVG() {
  return `<svg viewBox="0 0 200 215">
    <path d="M100 30 C52 44 34 120 40 212 L160 212 C166 120 148 44 100 30Z" fill="#1d3a4d"/>
    <path d="M58 210 L70 104 Q100 84 130 104 L142 210Z" fill="#e9dcba"/>
    <path d="M72 100 Q100 118 128 100 L124 84 Q100 98 76 84Z" fill="#b52f4d"/>
    <path d="M70 104 Q100 84 130 104 L126 140 Q100 124 74 140Z" fill="#2b8a99"/>
    <circle cx="100" cy="64" r="34" fill="#f0d7ae"/>
    <path d="M64 58 a36 32 0 0 1 72 0 l-4-24 a42 30 0 0 0-64 0Z" fill="#27354d"/>
    <circle cx="87" cy="64" r="4.5" fill="#1c1206"/><circle cx="113" cy="64" r="4.5" fill="#1c1206"/>
    <path d="M88 84 q12 8 24 0" stroke="#8a5a2b" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M132 124 L182 52 l9 7-44 78Z" fill="#dfe9e4"/><path d="M182 52 l13-20 2 27Z" fill="#2b2f6b"/>
    <path d="M68 126 q-32 14-40 46 l34 10 q4-26 16-38Z" fill="#8a2f4d"/>
    <path d="M40 140 h30 M44 156 h28" stroke="#e9dcba" stroke-width="4"/>
    <path d="M84 210 v-34 M116 210 v-34" stroke="#27354d" stroke-width="13" stroke-linecap="round"/>
  </svg>`;
}
