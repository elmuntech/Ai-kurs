// Bitta fayli bor, siqilmagan zip. Server ham, brauzer ham shuni ishlatadi.
const TABLE = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = d => { let c = ~0; for (const b of d) c = TABLE[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; };
export function zip(path, body) {
  const enc = new TextEncoder(), n = enc.encode(path), d = enc.encode(body), crc = crc32(d);
  // [qiymat, bayt soni] ro'yxatidan kichik-endian sarlavha
  const pack = a => { const b = new Uint8Array(a.reduce((s, x) => s + x[1], 0)); let o = 0; for (let [v, k] of a) while (k--) { b[o++] = v & 255; v >>>= 8; } return b; };
  const mid = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [crc, 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]];
  const a = pack([[0x04034b50, 4], ...mid]), c = pack([[0x02014b50, 4], [20, 2], ...mid, [0, 2], [0, 2], [0, 2], [0, 4], [0, 4]]);
  const e = pack([[0x06054b50, 4], [0, 2], [0, 2], [1, 2], [1, 2], [c.length + n.length, 4], [a.length + n.length + d.length, 4], [0, 2]]);
  const parts = [a, n, d, c, n, e], out = new Uint8Array(parts.reduce((s, x) => s + x.length, 0));
  let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
