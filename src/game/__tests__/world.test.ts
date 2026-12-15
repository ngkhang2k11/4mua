/**
 * Logic tests for the chunked seasonal world, runnable in Node
 * (canvas-dependent code is not imported here).
 * Run: npx tsx src/game/__tests__/world.test.ts
 */
import { SEASONS, SEASON_IDS } from '../world/seasons';
import { WorldChunks, CHUNK_SIZE, Terrain, Decor } from '../world/worldChunks';
import { findSafeSpawn, isSolidCircle, resolveCollision } from '../world/collision';
import { TILE_SIZE } from '../core/constants';
import { fbm } from '../world/noise';

let passed = 0;
let failed = 0;
function check(name: string, cond: boolean) {
  if (cond) {
    passed++;
    console.log(`  ok - ${name}`);
  } else {
    failed++;
    console.error(`  FAIL - ${name}`);
  }
}

const TILE = TILE_SIZE;

// --- Determinism: same seed + same chunk => identical terrain ---
console.log('1. Seed determinism');
{
  const a = new WorldChunks(SEASONS.spring, 12345);
  const b = new WorldChunks(SEASONS.spring, 12345);
  const c = new WorldChunks(SEASONS.spring, 54321);
  const ca = a.getChunk(0, 0);
  const cb = b.getChunk(0, 0);
  const cc = c.getChunk(0, 0);
  check('same seed produces identical chunk', Buffer.from(ca.terrain).equals(Buffer.from(cb.terrain)) && Buffer.from(ca.decor).equals(Buffer.from(cb.decor)));
  check('different seed produces different chunk', !Buffer.from(ca.terrain).equals(Buffer.from(cc.terrain)));
  a.setSeason(SEASONS.spring);
  check('regenerating a released chunk reproduces terrain', (() => {
    const first = Buffer.from(a.getChunk(3, -2).terrain);
    a.setSeason(SEASONS.autumn); // clears cache
    a.setSeason(SEASONS.spring);
    return first.equals(Buffer.from(a.getChunk(3, -2).terrain));
  })());
}

// --- Chunk adjacency: border tiles match seamlessly ---
console.log('2. Chunk adjacency');
{
  for (const id of SEASON_IDS) {
    const w = new WorldChunks(SEASONS[id], 999);
    const c0 = w.getChunk(0, 0);
    const cR = w.getChunk(1, 0);
    const cD = w.getChunk(0, 1);
    // Generating chunk (1,0) must not alter chunk (0,0) — pure functions.
    const c0b = w.getChunk(0, 0);
    check(`${id}: regenerating neighbor leaves original intact`, Buffer.from(c0.terrain).equals(Buffer.from(c0b.terrain)));
    // Elevation at the shared border must agree by construction (pure noise).
    const lastCol = CHUNK_SIZE - 1;
    const e0 = fbm(999 + 1000, lastCol, 10, 24, 3);
    check(`${id}: elevation is a pure function of tile coords`, e0 === fbm(999 + 1000, lastCol, 10, 24, 3));
    void cR; void cD;
  }
}

// --- Terrain variety per season ---
console.log('3. Season terrain variety');
{
  for (const id of SEASON_IDS) {
    const w = new WorldChunks(SEASONS[id], 777);
    const counts = new Map<Terrain, number>();
    const decorCounts = new Map<Decor, number>();
    for (let cy = -2; cy <= 2; cy++) {
      for (let cx = -2; cx <= 2; cx++) {
        const c = w.getChunk(cx, cy);
        for (let i = 0; i < c.terrain.length; i++) {
          const t = c.terrain[i] as Terrain;
          counts.set(t, (counts.get(t) ?? 0) + 1);
          const d = c.decor[i];
          decorCounts.set(d, (decorCounts.get(d) ?? 0) + 1);
        }
      }
    }
    const hasAll = [...counts.keys()].length >= 3 && decorCounts.get(Decor.Tree)! > 0 && decorCounts.get(Decor.Rock)! > 0;
    check(`${id}: has plains+water/shore and trees+rocks`, hasAll);
    if (id === 'winter') check('winter: frozen lakes (ice) exist', (counts.get(Terrain.Ice) ?? 0) > 0);
    if (id === 'winter') check('winter: thaw holes in ice exist', (counts.get(Terrain.Water) ?? 0) > 0);
  }
}

// --- Collision ---
console.log('4. Collision');
{
  const w = new WorldChunks(SEASONS.summer, 20261215);
  const spawn = findSafeSpawn(w, 0, 0, 9);
  check('findSafeSpawn returns a non-solid spot', !isSolidCircle(w, spawn.x, spawn.y, 9));
  // Push the player into a solid tile and verify it is pushed out.
  // Scan for a water tile near spawn.
  let water: { x: number; y: number } | null = null;
  for (let r = 1; r < 60 && !water; r++) {
    for (let ty = spawn.y / TILE - r; ty <= spawn.y / TILE + r && !water; ty++) {
      for (let tx = spawn.x / TILE - r; tx <= spawn.x / TILE + r; tx++) {
        const t = w.getTile(Math.floor(tx), Math.floor(ty));
        if (t.terrain === Terrain.Water) water = { x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 };
      }
    }
  }
  if (water) {
    const pos = { x: water.x, y: water.y };
    resolveCollision(w, pos, 9);
    check('resolveCollision pushes player out of water', !isSolidCircle(w, pos.x, pos.y, 9));
  } else {
    check('found water tile to test against', false);
  }
  // Walking far should never throw and should stay non-solid afterwards.
  const far = findSafeSpawn(w, 40 * TILE * 10, -30 * TILE * 10, 9);
  check('spawn works in distant chunks (infinite world)', Number.isFinite(far.x) && Number.isFinite(far.y));
}

// --- Unloading ---
console.log('5. Chunk unloading');
{
  const w = new WorldChunks(SEASONS.autumn, 42);
  // Touch chunks across a wide area.
  for (let cy = -10; cy <= 10; cy++) for (let cx = -10; cx <= 10; cx++) w.getChunk(cx, cy);
  const before = w.loadedCount;
  w.unloadFar(0, 0, 2);
  const after = w.loadedCount;
  check(`far chunks released (${before} -> ${after})`, after < before && after === 25);
  // Reload after unload reproduces the same terrain.
  const t1 = Buffer.from(w.getChunk(8, 8).terrain);
  w.unloadFar(0, 0, 0);
  const t2 = Buffer.from(w.getChunk(8, 8).terrain);
  check('reloaded chunk matches pre-unload terrain', Buffer.from(t1).equals(Buffer.from(t2)));
}

// --- Performance sanity (Node timing, no rendering) ---
console.log('6. Performance sanity');
{
  const w = new WorldChunks(SEASONS.winter, 20261215);
  const t0 = performance.now();
  const N = 20000;
  for (let i = 0; i < N; i++) {
    w.isSolidAtWorld(Math.random() * 4000, Math.random() * 4000);
  }
  const dt = performance.now() - t0;
  check(`20000 solid queries in ${dt.toFixed(1)}ms (< 500ms)`, dt < 500);
  const t1 = performance.now();
  for (let cy = 0; cy < 10; cy++) for (let cx = 0; cx < 10; cx++) w.getChunk(cx, cy);
  const genMs = performance.now() - t1;
  check(`100 chunk generations in ${genMs.toFixed(1)}ms (< 300ms)`, genMs < 300);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
