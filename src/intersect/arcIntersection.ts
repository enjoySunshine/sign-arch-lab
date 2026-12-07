import type { ASegment, IntersectionPoint, LSegment, PathArray, PointTuple } from "../types.ts";
import { normalizePath } from "../process/normalizePath.ts";
import { getArcProps } from "../math/arcTools.ts";

/**
 * Normalizes an angle to the [0, 2*PI) interval.
 *
 * @param angle the angle in radians
 * @returns the same angle, normalized to a full turn
 */
const normalizeAngle = (angle: number): number => {
  const turn = Math.PI * 2;
  return ((angle % turn) + turn) % turn;
};

/**
 * Tells whether an angle lies on the sweep of an arc.
 *
 * The sweep is described by its start angle and its signed sweep and is
 * followed in its own direction, clockwise or counter-clockwise.
 *
 * @param angle the angle to test, in radians
 * @param startAngle the start angle of the arc, in radians
 * @param sweep the signed sweep of the arc, in radians
 * @returns true when the angle is reached by the arc
 */
const isAngleOnArc = (angle: number, startAngle: number, sweep: number): boolean => {
  if (Math.abs(sweep) < 1e-12) return false;
  const turn = Math.PI * 2;
  const span = Math.abs(sweep) % turn;
  const offset =
    sweep > 0
      ? (normalizeAngle(angle) - normalizeAngle(startAngle) + turn) % turn
      : (normalizeAngle(startAngle) - normalizeAngle(angle) + turn) % turn;
  return offset <= span + 1e-9;
};

/**
 * Returns the parameter of a point of an arc, from its angle.
 *
 * The parameter follows the direction of the sweep from 0 at the start to 1
 * at the end, so it matches the parameter the cubic-bezier intersection
 * helper reports on the converted arc.
 *
 * @param angle the angle of the point, in radians
 * @param startAngle the start angle of the arc, in radians
 * @param sweep the signed sweep of the arc, in radians
 * @returns the parameter of the point, in the [0, 1] interval
 */
const arcParam = (angle: number, startAngle: number, sweep: number): number => {
  const turn = Math.PI * 2;
  const span = Math.abs(sweep) % turn;
  if (span < 1e-12) return 0;
  const offset =
    sweep > 0
      ? (normalizeAngle(angle) - normalizeAngle(startAngle) + turn) % turn
      : (normalizeAngle(startAngle) - normalizeAngle(angle) + turn) % turn;
  return Math.min(1, Math.max(0, offset / span));
};

/**
 * Finds the intersections between an elliptical arc and a straight segment,
 * computed on the ellipse itself instead of on a cubic approximation of it.
 *
 * A cubic approximation of a wide arc overshoots its crown: the intersection
 * with a line crossing the crown is then measured off the real arc, and a
 * coarse polygonization can miss it altogether. The ellipse is a quadratic
 * curve, so its intersections with a line solve a quadratic equation exactly.
 *
 * @param arc the absolute arc segment
 * @param arcStart the start point of the arc segment
 * @param line the absolute line segment
 * @param lineStart the start point of the line segment
 * @returns the intersections, with parameters relative to each segment
 */
const arcLineIntersection = (
  arc: ASegment,
  arcStart: PointTuple,
  line: LSegment,
  lineStart: PointTuple,
): IntersectionPoint[] => {
  const [, RX, RY, angle, LAF, SF, arcX2, arcY2] = arc;
  const [x1, y1] = arcStart;
  const [lx1, ly1] = lineStart;
  const [lx2, ly2] = [line[1], line[2]];

  // a zero radius is a straight line, it has no ellipse to intersect
  if (RX === 0 || RY === 0) {
    return [];
  }

  const { center, rx, ry, startAngle, endAngle } = getArcProps(
    x1,
    y1,
    RX,
    RY,
    angle,
    LAF,
    SF,
    arcX2,
    arcY2,
  );
  const sweep = endAngle - startAngle;
  const alpha = (((angle % 360) + 360) % 360) * (Math.PI / 180);
  const { cos, sin, sqrt } = Math;
  const cosA = cos(alpha);
  const sinA = sin(alpha);
  const cx = center.x;
  const cy = center.y;

  // the line is written as a point plus a direction vector
  const dx = lx2 - lx1;
  const dy = ly2 - ly1;
  const lineLen2 = dx * dx + dy * dy;
  if (lineLen2 < 1e-12) {
    return [];
  }

  // point of the line in the frame of the (rotated) ellipse:
  // x = px + qx*t, y = py + qy*t, with (x/rx)^2 + (y/ry)^2 = 1
  const px = cosA * (lx1 - cx) + sinA * (ly1 - cy);
  const py = -sinA * (lx1 - cx) + cosA * (ly1 - cy);
  const qx = cosA * dx + sinA * dy;
  const qy = -sinA * dx + cosA * dy;

  const a = (qx * qx) / (rx * rx) + (qy * qy) / (ry * ry);
  const b = 2 * ((px * qx) / (rx * rx) + (py * qy) / (ry * ry));
  const c = (px * px) / (rx * rx) + (py * py) / (ry * ry) - 1;
  const discriminant = b * b - 4 * a * c;

  if (discriminant < -1e-9 || a < 1e-12) {
    return [];
  }

  const roots: number[] = [];
  if (discriminant <= 1e-9) {
    roots.push(-b / (2 * a));
  } else {
    const d = sqrt(discriminant);
    roots.push((-b - d) / (2 * a), (-b + d) / (2 * a));
  }

  const result: IntersectionPoint[] = [];
  const seen = new Set<string>();

  for (const t of roots) {
    // the root is the parameter of the point on the line segment
    if (t < -1e-9 || t > 1 + 1e-9) {
      continue;
    }
    const x = lx1 + dx * t;
    const y = ly1 + dy * t;

    // the same point, expressed in the frame of the ellipse, gives its angle
    const ex = cosA * (x - cx) + sinA * (y - cy);
    const ey = -sinA * (x - cx) + cosA * (y - cy);
    const theta = Math.atan2(ey / ry, ex / rx);

    if (!isAngleOnArc(theta, startAngle, sweep)) {
      continue;
    }

    const key = x.toFixed(4) + "," + y.toFixed(4);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);

    result.push({
      x,
      y,
      t1: arcParam(theta, startAngle, sweep),
      t2: Math.min(1, Math.max(0, t)),
    });
  }

  return result;
};

/**
 * Finds the intersection of two straight segments.
 *
 * The segments are written as a start point plus a direction vector and the
 * intersection solves their two parametric equations, so it also covers the
 * vertical and horizontal segments the cubic pipeline has to special-case.
 *
 * @param line1 the first absolute line segment
 * @param start1 the start point of the first segment
 * @param line2 the second absolute line segment
 * @param start2 the start point of the second segment
 * @returns the intersection, or an empty array when the segments do not meet
 */
const lineLineIntersection = (
  line1: LSegment,
  start1: PointTuple,
  line2: LSegment,
  start2: PointTuple,
): IntersectionPoint[] => {
  const [x1, y1] = start1;
  const [x2, y2] = [line1[1], line1[2]];
  const [x3, y3] = start2;
  const [x4, y4] = [line2[1], line2[2]];
  const r1x = x2 - x1;
  const r1y = y2 - y1;
  const r2x = x4 - x3;
  const r2y = y4 - y3;
  const denominator = r1x * r2y - r1y * r2x;

  if (Math.abs(denominator) < 1e-12) {
    // parallel or coincident segments do not hold a single intersection
    return [];
  }

  const t1 = ((x3 - x1) * r2y - (y3 - y1) * r2x) / denominator;
  const t2 = ((x3 - x1) * r1y - (y3 - y1) * r1x) / denominator;
  if (t1 < -1e-9 || t1 > 1 + 1e-9 || t2 < -1e-9 || t2 > 1 + 1e-9) {
    return [];
  }

  return [
    {
      x: x1 + r1x * t1,
      y: y1 + r1y * t1,
      t1: Math.min(1, Math.max(0, t1)),
      t2: Math.min(1, Math.max(0, t2)),
    },
  ];
};

/** A segment ready for a geometric test: an arc or a straight chord. */
type FlatSegment =
  | { type: "A"; segment: ASegment; start: PointTuple }
  | { type: "L"; segment: LSegment; start: PointTuple };

/**
 * Flattens a normalized path into the geometric segments of its sub-paths.
 *
 * A close segment is a straight line back to the moveto point, so it is
 * turned into the line it draws instead of being skipped.
 *
 * @param path the normalized path to flatten
 * @returns the arc and line segments of every sub-path, with their starts
 */
const flattenSegments = (path: PathArray): FlatSegment[][] => {
  const subPaths: FlatSegment[][] = [];
  let current: FlatSegment[] | null = null;
  let moveto: PointTuple = [0, 0];
  let point: PointTuple = [0, 0];

  for (const segment of path) {
    if (segment[0] === "M") {
      moveto = [segment[1], segment[2]];
      point = [segment[1], segment[2]];
      current = [];
      subPaths.push(current);
      continue;
    }
    if (!current) {
      continue;
    }
    const start: PointTuple = [point[0], point[1]];
    if (segment[0] === "A") {
      // a zero radius is a straight line to the end point, the same way the
      // arc-to-cubic conversion treats it
      if (segment[1] === 0 || segment[2] === 0) {
        current.push({
          type: "L",
          segment: ["L", segment[6], segment[7]] as LSegment,
          start,
        });
      } else {
        current.push({ type: "A", segment: segment as ASegment, start });
      }
      point = [segment[6], segment[7]];
    } else if (segment[0] === "L") {
      current.push({ type: "L", segment: segment as LSegment, start });
      point = [segment[1], segment[2]];
    } else if (segment[0] === "Z") {
      current.push({
        type: "L",
        segment: ["L", moveto[0], moveto[1]] as LSegment,
        start,
      });
      point = [moveto[0], moveto[1]];
    }
  }

  return subPaths;
};

/**
 * Finds the intersections between two paths, computed on the arcs and the
 * lines themselves rather than on cubic approximations.
 *
 * The cubic-bezier pipeline stays the reference for curves made of `C` and
 * `Q` segments: this helper answers exactly for the paths that hold an `A`,
 * `L` or `Z` segment, which are the ones a cubic approximation measures off
 * the real geometry. Every reported point carries the same
 * `{ x, y, t1, t2 }` shape as the generic intersection helper.
 *
 * @param pathInput1 the first path string or PathArray
 * @param pathInput2 the second path string or PathArray
 * @returns the intersections of the two paths
 */
export const pathsArcIntersection = (
  pathInput1: string | PathArray,
  pathInput2: string | PathArray,
): IntersectionPoint[] => {
  const path1 = normalizePath(pathInput1);
  const path2 = normalizePath(pathInput2);

  const holdsArcOrLine = (path: PathArray): boolean =>
    path.some((segment) => segment[0] === "A" || segment[0] === "L" || segment[0] === "Z");
  if (!holdsArcOrLine(path1) || !holdsArcOrLine(path2)) {
    return [];
  }

  const points: IntersectionPoint[] = [];
  const seen = new Set<string>();

  const collect = (point: IntersectionPoint) => {
    const key = point.x.toFixed(4) + "," + point.y.toFixed(4);
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    points.push(point);
  };

  const intersect = (flat1: FlatSegment, flat2: FlatSegment): IntersectionPoint[] => {
    if (flat1.type === "A" && flat2.type === "L") {
      return arcLineIntersection(flat1.segment, flat1.start, flat2.segment, flat2.start);
    }
    if (flat1.type === "L" && flat2.type === "A") {
      // the parameters are reported relative to the first path, so the arc
      // answer is swapped back to the order of the two inputs
      return arcLineIntersection(flat2.segment, flat2.start, flat1.segment, flat1.start).map(
        (point) => ({ ...point, t1: point.t2, t2: point.t1 }),
      );
    }
    if (flat1.type === "L" && flat2.type === "L") {
      return lineLineIntersection(flat1.segment, flat1.start, flat2.segment, flat2.start);
    }
    return [];
  };

  for (const sub1 of flattenSegments(path1)) {
    for (const seg1 of sub1) {
      for (const sub2 of flattenSegments(path2)) {
        for (const seg2 of sub2) {
          intersect(seg1, seg2).forEach(collect);
        }
      }
    }
  }

  return points;
};
