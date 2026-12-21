export const colors = [
  "#ffcc67",
  "#ac99ff",
  "#60d4fc",
  "#ff867c",
  "#63ecaa",
  "#7caaff",
  "#ffd66d",
  "#d990ff",
  "#68dee0",
  "#ff965f",
];
const ring = (x, y, w, h) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="none" stroke="url(#grad2)" stroke-width="15"/>`;
const shirt = (n, x, y, c) =>
  `<g transform="translate(${x} ${y})"><path d="M0 10L24 0Q40 18 56 0L80 10 92 35 74 44 68 34V93H12V34L6 44 -12 35Z" fill="${c}" stroke="#ffffff50" stroke-width="2"/><path d="M24 0Q40 30 56 0Q40 18 24 0M12 34L20 23 12 87M68 34L61 23 68 87" fill="#09132055"/><text x="40" text-anchor="middle" y="62" font-size="33" font-weight="900" fill="#11192f">${n}</text></g>`;
const art = [
  '<path d="M43 37H16Q17 88 65 80M108 37H136Q135 87 91 80" fill="none" stroke="#d58826" stroke-width="10"/><path d="M69 82H84L87 112 108 118 110 132H40L43 118 65 112Z" fill="url(#grad0)"/><path d="M33 24H119Q116 94 76 99Q36 94 33 24" fill="url(#grad0)"/><path d="M45 32Q48 69 62 81" stroke="#fff8" fill="none" stroke-width="6"/><path d="M76 38L82 50 96 52 86 62 88 76 76 69 64 76 66 62 56 52 70 50" fill="#9a571d"/><rect x="29" y="18" width="94" height="10" rx="5" fill="#fff0aa"/>',
  Array.from(
    { length: 9 },
    (_, i) =>
      `<rect x="${19 + (i % 3) * 40}" y="${19 + Math.floor(i / 3) * 40}" width="34" height="34" rx="9" fill="${[2, 3, 4, 5].includes(i) ? "url(#grad1)" : "#53517c"}" stroke="#c4b7ff77" stroke-width="2"/>`,
  ).join(""),
  '<g transform="rotate(48 75 75)">' +
    ring(53, 4, 44, 76) +
    ring(53, 70, 44, 76) +
    "</g>",
  shirt("?", 36, 29, "url(#grad3)"),
  '<rect x="12" y="29" width="129" height="96" rx="21" fill="url(#grad4)"/><rect x="22" y="39" width="109" height="76" rx="14" fill="#0c3835"/><path d="M66 54L100 77 66 99Z" fill="#80ffbc"/><path d="M35 107H116" stroke="#5daa86" stroke-width="3"/><circle cx="70" cy="107" r="4" fill="white"/>',
  '<rect x="29" y="8" width="93" height="134" rx="9" fill="#345caa" stroke="#98caff" stroke-width="3"/><path d="M28 73H122M49 9V32H102V9M49 141V117H102V141" stroke="#98caff" stroke-width="3" fill="none"/><circle cx="75" cy="73" r="18" fill="none" stroke="#98caff" stroke-width="3"/>' +
    [
      [51, 45],
      [98, 45],
      [75, 74],
      [49, 101],
      [99, 101],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="10" fill="white" stroke="#163369" stroke-width="3"/>`,
      )
      .join(""),
  shirt("7", 9, 18, "#df9539") + shirt("9", 57, 42, "url(#grad6)"),
  '<rect x="28" y="20" width="97" height="120" rx="12" fill="url(#grad7)"/><rect x="37" y="31" width="79" height="100" rx="6" fill="#392b58"/><rect x="54" y="12" width="44" height="24" rx="6" fill="#efd5ff"/><path d="M52 108Q82 98 96 54L79 62M96 54L104 74M48 54L63 69M63 54L48 69" fill="none" stroke="#eccfff" stroke-width="5"/><circle cx="97" cy="105" r="8" stroke="#f5baee" stroke-width="4" fill="none"/>',
  '<circle cx="64" cy="60" r="43" fill="#205661" stroke="url(#grad8)" stroke-width="13"/><path d="M96 94L132 132" stroke="#80efef" stroke-width="19" stroke-linecap="round"/><path d="M38 53H88L75 40M88 68H38L51 81" fill="none" stroke="white" stroke-width="6"/>',
  [1, 2, 3]
    .map(
      (n) =>
        `<g transform="translate(${n * 11} ${n * 36 - 24})"><rect width="99" height="31" rx="8" fill="url(#grad9)"/><text x="12" y="23" font-size="22" font-weight="900" fill="#582717">${n}</text><path d="M37 16H85" stroke="#78311e" stroke-width="5"/></g>`,
    )
    .join(""),
];
export function graphic(i) {
  return `<svg class="art" aria-hidden="true" viewBox="0 0 150 150"><defs><linearGradient id="grad${i}" x2="0.8" y2="1"><stop stop-color="white"/><stop offset=".42" stop-color="${colors[i]}"/><stop offset="1" stop-color="${colors[i]}" stop-opacity=".55"/></linearGradient></defs>${art[i]}</svg>`;
}
