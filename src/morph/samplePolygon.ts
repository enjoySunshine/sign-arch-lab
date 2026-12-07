// src/morph/samplePolygon.ts

import { error } from "../util/error.ts";
import { iterate } from "../process/iterate.ts";
import { getArcExtremaPoints } from "../math/arcTools.ts";
import type { ASegment, NormalArray, PointTuple } from "../types.ts";

/**
 * Samples points from a path to form a polygon approximation.
 * Collects endpoints of each segment (M start + ends of L/C/etc).
 *
 * An arc is only bounded by its endpoints, but the chord between them cuts
 * across the curve: the extrema of the ellipse that lie on the arc (the
 * crown of a semicircle, for instance) are sampled as well, so the polygon
 * reaches the same points the arc itself reaches. The extrema are sampled in
 * the direction of the sweep, before the end point of the arc.
 *
 * @param path `PolygonPathArray` or `CurvePathArray`
 * @returns Array of [x, y] points
 */
export function samplePolygon<T extends NormalArray>(path: T): PointTuple[] {
  const points: PointTuple[] = [];

  let [mx, my] = [0, 0];

  iterate(path, (seg, _index, lastX, lastY) => {
    const cmd = seg[0];
    if (cmd === "M") {
      [mx, my] = [seg[1] as number, seg[2] as number];
      points.push([mx, my]);
    } else if (cmd === "L") {
      points.push([seg[1] as number, seg[2] as number]);
    } else if (cmd === "C") {
      points.push([seg[5] as number, seg[6] as number]);
    } else if (cmd === "Q") {
      points.push([seg[3] as number, seg[4] as number]);
    } else if (cmd === "A") {
      const [, rx, ry, angle, LAF, SF, x2, y2] = seg as ASegment;
      // the extrema strictly inside the sweep keep the polygon on the arc,
      // the end point is sampled below as for every other segment
      points.push(...getArcExtremaPoints(lastX, lastY, rx, ry, angle, LAF, SF, x2, y2));
      points.push([x2, y2]);
    } else if (cmd === "Z") {
      points.push([mx, my]);
    } else {
      throw new TypeError(`${error}: path command "${String(cmd)}" is not supported`);
    }
  });

  return points;
}
