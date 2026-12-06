import { SVGPathCommander as S } from '../dist/sign-arch.mjs';

function num(n) {
  const s = Number(n).toFixed(4);
  return s === '-0.0000' ? '0.0000' : s;
}

function hit(r) {
  const arc = `M${r} 0 A${r} ${r} 0 0 1 ${-r} 0`;
  const line = `M0 ${r + 5} L0 -1`;
  const pts = S.pathsIntersection(arc, line, false);
  return pts.slice().sort((a, b) => Math.abs(a.x) - Math.abs(b.x) || b.y - a.y)[0];
}

function crown(r) {
  const arc = `M${r} 0 A${r} ${r} 0 0 1 ${-r} 0`;
  const pts = S.samplePolygon(S.pathToAbsolute(arc));
  let best = null;
  for (const p of pts) {
    if (!best || Math.abs(p[0]) < Math.abs(best[0])) best = p;
  }
  if (!best || Math.abs(best[0]) > 0.5) return null;
  return best;
}

function ends(r) {
  const arc = `M${r} 0 A${r} ${r} 0 0 1 ${-r} 0`;
  const pts = S.samplePolygon(S.pathToAbsolute(arc));
  return [pts[0], pts[pts.length - 1]];
}

const wide = hit(10);
const tight = hit(6);
const wideCrown = crown(10);
const tightCrown = crown(6);
const wideEnds = ends(10);
const tightEnds = ends(6);
const keep = S.pathsIntersection('M0 0 L10 0', 'M5 -1 L5 1', false)[0];
const rect = S.samplePolygon(S.pathToAbsolute('M0 0 L40 0 L40 20 L0 20 Z'));

function showEnd(name, p) {
  console.log(name + '-x ' + num(p[0]));
  console.log(name + '-y ' + num(p[1]));
}

console.log('wide-hit-x ' + num(wide.x));
console.log('wide-hit-y ' + num(wide.y));
console.log('wide-crown-x ' + (wideCrown ? num(wideCrown[0]) : 'none'));
console.log('wide-crown-y ' + (wideCrown ? num(wideCrown[1]) : 'none'));
showEnd('wide-start', wideEnds[0]);
showEnd('wide-end', wideEnds[1]);
console.log('tight-hit-x ' + num(tight.x));
console.log('tight-hit-y ' + num(tight.y));
console.log('tight-crown-x ' + (tightCrown ? num(tightCrown[0]) : 'none'));
console.log('tight-crown-y ' + (tightCrown ? num(tightCrown[1]) : 'none'));
showEnd('tight-start', tightEnds[0]);
showEnd('tight-end', tightEnds[1]);
console.log('keep-x ' + num(keep.x));
console.log('keep-y ' + num(keep.y));
console.log('rect-n ' + rect.length);
