// QR code of a short text: version 4-L (33 × 33 modules, 78 characters) or 5-L (37 × 37, 106 characters), always mask 0, which avoids all the rest of the standard.
const VERSIONS = [
  { SIZE: 33, DATA: 80, CHECK: 20 },
  { SIZE: 37, DATA: 108, CHECK: 26 },
];
const FORMAT = "111011111000100"; // correction L, mask 0

const EXP = [];
for (let i = 0, x = 1; i < 255; i++, x = (x << 1) ^ (x & 128 ? 0x11d : 0)) EXP.push(x);
const times = (a, b) => (a && b ? EXP[(EXP.indexOf(a) + EXP.indexOf(b)) % 255] : 0);

// Reed-Solomon division remainder
function checksum(data, CHECK) {
  let generator = [1];
  for (let i = 0; i < CHECK; i++) generator = [...generator, 0].map((c, j) => c ^ (j ? times(generator[j - 1], EXP[i]) : 0));
  const rest = [...data, ...Array(CHECK).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const lead = rest[i];
    generator.forEach((c, j) => (rest[i + j] ^= times(c, lead)));
  }
  return rest.slice(data.length);
}

export function qrMatrix(text) {
  const bytes = [...new TextEncoder().encode(text)];
  const version = VERSIONS.find((v) => bytes.length <= v.DATA - 2);
  if (!version) return null;
  const { SIZE, DATA, CHECK } = version;
  const binary = (n, width) => n.toString(2).padStart(width, "0");
  const head = ("0100" + binary(bytes.length, 8) + bytes.map((b) => binary(b, 8)).join("") + "0000").match(/.{8}/g).map((b) => parseInt(b, 2));
  const data = Array.from({ length: DATA }, (_, i) => head[i] ?? ((i - head.length) % 2 ? 0x11 : 0xec));
  const bits = [...data, ...checksum(data, CHECK)].map((b) => binary(b, 8)).join("");

  const grid = Array.from({ length: SIZE }, () => Array(SIZE));
  const square = (row, column, radius, dark) => {
    for (let y = -radius; y <= radius; y++)
      for (let x = -radius; x <= radius; x++) if (grid[row + y] && column + x >= 0 && column + x < SIZE) grid[row + y][column + x] = dark(Math.max(Math.abs(x), Math.abs(y)));
  };
  for (const [row, column] of [[3, 3], [3, SIZE - 4], [SIZE - 4, 3]]) square(row, column, 4, (d) => d < 2 || d === 3);
  square(SIZE - 7, SIZE - 7, 2, (d) => d !== 1);
  for (let i = 8; i < SIZE - 8; i++) grid[6][i] = grid[i][6] = i % 2 === 0;
  [...FORMAT].forEach((bit, i) => {
    const dark = bit === "1";
    if (i < 8) grid[8][i < 6 ? i : i + 1] = dark;
    else grid[i === 8 ? 7 : 14 - i][8] = dark;
    if (i < 7) grid[SIZE - 1 - i][8] = dark;
    else grid[8][SIZE - 15 + i] = dark;
  });
  grid[SIZE - 8][8] = true;

  let next = 0;
  for (let right = SIZE - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--; // timing column
    for (let i = 0; i < SIZE; i++)
      for (const column of [right, right - 1]) {
        const row = up ? SIZE - 1 - i : i;
        if (grid[row][column] === undefined) grid[row][column] = (bits[next++] === "1") !== ((row + column) % 2 === 0);
      }
  }
  return grid;
}

// Join the Wi-Fi in one scan, a format recognised by the iPhone and Android cameras.
export function wifiText(name, password) {
  const safe = (text) => text.replace(/[\\;,:"]/g, "\\$&");
  return `WIFI:T:${password ? "WPA" : "nopass"};S:${safe(name)};${password ? `P:${safe(password)};` : ""};`;
}

export function qr(text, label) {
  const grid = qrMatrix(text);
  if (!grid) return null; // too long: the caller says so in the right language
  const path = grid.flatMap((row, y) => row.flatMap((dark, x) => (dark ? `M${x + 4} ${y + 4}h1v1h-1z` : []))).join("");
  const side = grid.length + 8;
  return `<svg class="qr" viewBox="0 0 ${side} ${side}" role="img" aria-label="${label}"><path fill="#fff" d="M0 0h${side}v${side}H0z"/><path d="${path}"/></svg>`;
}
