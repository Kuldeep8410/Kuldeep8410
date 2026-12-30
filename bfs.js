// Draws hero.svg: my name is the wall, and breadth-first search finds a way around it.
// Run: node bfs.js
function buildHero(name) {
  const FONT = {
    K: "10001 10010 10100 11000 10100 10010 10001", U: "10001 10001 10001 10001 10001 10001 01110",
    L: "10000 10000 10000 10000 10000 10000 11111", D: "11110 10001 10001 10001 10001 10001 11110",
    E: "11111 10000 10000 11110 10000 10000 11111", P: "11110 10001 10001 11110 10000 10000 10000",
  };
  const COLS = 49, ROWS = 13, SIZE = 16, LEFT = 8, TOP = 92, LOOP = 14, STEP = 0.07;
  const key = (x, y) => y * COLS + x;

  // 1. Turn the letters into walls
  const walls = new Set();
  [...name].forEach((letter, i) => FONT[letter].split(" ").forEach((row, y) =>
    [...row].forEach((bit, x) => { if (bit === "1") walls.add(key(4 + i * 6 + x, 3 + y)); })));

  // 2. Breadth-first search from the left edge to the right edge
  const start = key(0, 6), goal = key(COLS - 1, 6);
  const distance = new Map([[start, 0]]), parent = new Map(), queue = [start];
  for (const cell of queue) {
    const x = cell % COLS, y = Math.floor(cell / COLS);
    for (const [dx, dy] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
      const nx = x + dx, ny = y + dy, next = key(nx, ny);
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || walls.has(next) || distance.has(next)) continue;
      distance.set(next, distance.get(cell) + 1);
      parent.set(next, cell);
      queue.push(next);
    }
  }

  // 3. Walk back from the goal to get the shortest path
  const path = [];
  for (let cell = goal; cell !== undefined; cell = parent.get(cell)) path.unshift(cell);

  // 4. Draw it. Cells at the same distance light up together.
  const centre = (cell) => [LEFT + (cell % COLS) * SIZE + 7, TOP + Math.floor(cell / COLS) * SIZE + 7];
  const square = (cell) => { const [x, y] = centre(cell); return `M${x - 7} ${y - 7}h14v14h-14z`; };
  const waves = [];
  let wall = "", closed = "";
  for (let cell = 0; cell < COLS * ROWS; cell++) {
    if (walls.has(cell)) wall += square(cell);
    else if (!distance.has(cell)) closed += square(cell);
    else waves[distance.get(cell)] = (waves[distance.get(cell)] || "") + square(cell);
  }
  const cells = `<path class="wall" d="${wall}"/><path class="closed" d="${closed}"/>\n` + waves.map((d, i) =>
    `<path class="seen" style="animation-delay:${(i * STEP).toFixed(2)}s" d="${d}"/>`).join("\n");
  const line = path.map((cell) => centre(cell).join(",")).join(" ");
  const [sx, sy] = centre(start), [gx, gy] = centre(goal);
  const found = distance.get(goal) * STEP;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 348" role="img" aria-label="Kuldeep Sharma, full-stack developer. Animation of breadth-first search finding the shortest path around the name Kuldeep.">
<style>
text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.wall{fill:#f2ead8}.closed{fill:#16202b}
.seen{fill:#1f6f78;animation:seen ${LOOP}s linear infinite both}
.path{fill:none;stroke:#ffb000;stroke-width:6;stroke-linejoin:round;stroke-linecap:round;stroke-dasharray:1;animation:path ${LOOP}s linear ${found.toFixed(2)}s infinite both}
@keyframes seen{0%{fill:#16202b}.4%{fill:#7ff0e0}7%,80%{fill:#1f6f78}84%,100%{fill:#16202b}}
@keyframes path{0%{stroke-dashoffset:1;opacity:1}14%,50%{stroke-dashoffset:0;opacity:1}55%{stroke-dashoffset:0;opacity:0}100%{stroke-dashoffset:1;opacity:0}}
@media (prefers-reduced-motion:reduce){.seen,.path{animation:none}}
</style>
<rect width="800" height="348" rx="12" fill="#0d141c"/>
<text x="24" y="42" font-size="26" font-weight="700" fill="#f2ead8">Kuldeep Sharma</text>
<text x="24" y="70" font-size="17" fill="#8fa3b5">Full-stack developer. React, Node.js, MongoDB.</text>
${cells}
<polyline class="path" pathLength="1" points="${line}"/>
<circle cx="${sx}" cy="${sy}" r="7" fill="#7ff0e0"/><circle cx="${gx}" cy="${gy}" r="7" fill="#ffb000"/>
<text x="24" y="330" font-size="16" fill="#8fa3b5">bfs(start, goal)  <tspan fill="#7ff0e0">${distance.size} cells explored</tspan>  <tspan fill="#ffb000">shortest path: ${path.length - 1} steps</tspan></text>
</svg>
`;
}

if (typeof require !== "undefined") require("fs").writeFileSync("hero.svg", buildHero("KULDEEP"));
