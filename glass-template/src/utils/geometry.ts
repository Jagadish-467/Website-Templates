import * as THREE from 'three';

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Solves a 4-point projective transformation (homography)
 * mapping src rect [0, 0, w, h] to 4 quad corners in CSS pixels:
 * [TL, TR, BR, BL].
 * Returns a 16-element array for CSS matrix3d(m0, m1, ..., m15).
 */
export function getHomographyMatrix3D(
  w: number,
  h: number,
  quad: [Point2D, Point2D, Point2D, Point2D]
): string {
  // Source coordinates: (0,0), (w,0), (w,h), (0,h)
  const x0 = quad[0].x, y0 = quad[0].y;
  const x1 = quad[1].x, y1 = quad[1].y;
  const x2 = quad[2].x, y2 = quad[2].y;
  const x3 = quad[3].x, y3 = quad[3].y;

  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const sumX = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const sumY = y0 - y1 + y2 - y3;

  let g = 0, h_val = 0;
  if (Math.abs(sumX) < 1e-7 && Math.abs(sumY) < 1e-7) {
    // Affine transform
    const a = (x1 - x0) / w;
    const b = (x3 - x0) / h;
    const c = x0;
    const d = (y1 - y0) / w;
    const e = (y3 - y0) / h;
    const f = y0;
    return `matrix3d(${a}, ${d}, 0, 0, ${b}, ${e}, 0, 0, 0, 0, 1, 0, ${c}, ${f}, 0, 1)`;
  } else {
    const det = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(det) < 1e-9) {
      return `matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ${x0}, ${y0}, 0, 1)`;
    }
    g = (sumX * dy2 - sumY * dx2) / det;
    h_val = (dx1 * sumY - dy1 * sumX) / det;

    const a = (x1 - x0 + g * x1) / w;
    const b = (x3 - x0 + h_val * x3) / h;
    const c = x0;
    const d = (y1 - y0 + g * y1) / w;
    const e = (y3 - y0 + h_val * y3) / h;
    const f = y0;

    return `matrix3d(${a}, ${d}, 0, ${g}, ${b}, ${e}, 0, ${h_val}, 0, 0, 1, 0, ${c}, ${f}, 0, 1)`;
  }
}

/**
 * Insets a 2D simple polygon by distance `insetDist` and smooths each corner with radius `radius`.
 * Points are in counter-clockwise order in (x, y).
 */
export function createRoundedPolygonShape(
  pts: Point2D[],
  insetDist: number,
  radius: number
): THREE.Shape {
  const n = pts.length;
  if (n < 3) return new THREE.Shape();

  // 1. Ensure counter-clockwise winding (positive signed area)
  let area = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
  }
  const orderedPts = area < 0 ? [...pts].reverse() : [...pts];

  // 2. Inset edges
  // For each edge i -> i+1, compute the unit inward normal
  // In CCW polygon, inward normal is (-dy, dx) / length
  const offsetLines: { p: Point2D; d: Point2D }[] = [];
  for (let i = 0; i < n; i++) {
    const p1 = orderedPts[i];
    const p2 = orderedPts[(i + 1) % n];
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);
    if (len < 1e-5) continue;
    const nx = -dy / len;
    const ny = dx / len;
    offsetLines.push({
      p: { x: p1.x + nx * insetDist, y: p1.y + ny * insetDist },
      d: { x: dx / len, y: dy / len },
    });
  }

  const m = offsetLines.length;
  if (m < 3) return new THREE.Shape();

  // Find intersection of adjacent offset lines
  const insetVerts: Point2D[] = [];
  for (let i = 0; i < m; i++) {
    const prev = offsetLines[(i - 1 + m) % m];
    const curr = offsetLines[i];

    // Intersection of line (prev.p + t * prev.d) and (curr.p + s * curr.d)
    const cross = prev.d.x * curr.d.y - prev.d.y * curr.d.x;
    if (Math.abs(cross) < 1e-5) {
      // Parallel lines, just use curr.p
      insetVerts.push(curr.p);
    } else {
      const dx = curr.p.x - prev.p.x;
      const dy = curr.p.y - prev.p.y;
      const t = (dx * curr.d.y - dy * curr.d.x) / cross;
      // Clamp extreme miter spikes
      const origCorner = orderedPts[i];
      let ix = prev.p.x + t * prev.d.x;
      let iy = prev.p.y + t * prev.d.y;
      const distToOrig = Math.hypot(ix - origCorner.x, iy - origCorner.y);
      if (distToOrig > insetDist * 3.5) {
        const factor = (insetDist * 3.5) / distToOrig;
        ix = origCorner.x + (ix - origCorner.x) * factor;
        iy = origCorner.y + (iy - origCorner.y) * factor;
      }
      insetVerts.push({ x: ix, y: iy });
    }
  }

  // 3. Build THREE.Shape with corner fillets
  const shape = new THREE.Shape();
  const vCount = insetVerts.length;
  if (vCount < 3) return shape;

  // Compute tangent entry and exit points for each corner
  const filletSegments: { entry: Point2D; corner: Point2D; exit: Point2D }[] = [];

  for (let i = 0; i < vCount; i++) {
    const prev = insetVerts[(i - 1 + vCount) % vCount];
    const curr = insetVerts[i];
    const next = insetVerts[(i + 1) % vCount];

    const dInX = curr.x - prev.x;
    const dInY = curr.y - prev.y;
    const lenIn = Math.hypot(dInX, dInY);

    const dOutX = next.x - curr.x;
    const dOutY = next.y - curr.y;
    const lenOut = Math.hypot(dOutX, dOutY);

    if (lenIn < 1e-4 || lenOut < 1e-4) {
      filletSegments.push({ entry: curr, corner: curr, exit: curr });
      continue;
    }

    const uInX = dInX / lenIn;
    const uInY = dInY / lenIn;
    const uOutX = dOutX / lenOut;
    const uOutY = dOutY / lenOut;

    // Dot product between -uIn and uOut
    const dot = -uInX * uOutX + -uInY * uOutY;
    const angle = Math.acos(Math.max(-1, Math.min(1, dot)));
    const halfAngle = angle * 0.5;
    const tanHalf = Math.tan(halfAngle);

    let filletDist = tanHalf > 1e-4 ? radius / tanHalf : 0;
    // Cap fillet distance so it doesn't cross half edge length
    filletDist = Math.min(filletDist, lenIn * 0.45, lenOut * 0.45);

    const entry = {
      x: curr.x - uInX * filletDist,
      y: curr.y - uInY * filletDist,
    };
    const exit = {
      x: curr.x + uOutX * filletDist,
      y: curr.y + uOutY * filletDist,
    };

    filletSegments.push({ entry, corner: curr, exit });
  }

  // Draw shape
  shape.moveTo(filletSegments[0].exit.x, filletSegments[0].exit.y);

  for (let i = 1; i < vCount; i++) {
    shape.lineTo(filletSegments[i].entry.x, filletSegments[i].entry.y);
    shape.quadraticCurveTo(
      filletSegments[i].corner.x,
      filletSegments[i].corner.y,
      filletSegments[i].exit.x,
      filletSegments[i].exit.y
    );
  }

  // Connect back to start
  shape.lineTo(filletSegments[0].entry.x, filletSegments[0].entry.y);
  shape.quadraticCurveTo(
    filletSegments[0].corner.x,
    filletSegments[0].corner.y,
    filletSegments[0].exit.x,
    filletSegments[0].exit.y
  );

  return shape;
}

/**
 * Assigns UV coordinates to ShapeGeometry so they match the whole panel coordinate space
 */
export function assignPanelUVs(
  geometry: THREE.BufferGeometry,
  panelLeft: number,
  panelBottom: number,
  panelWidth: number,
  panelHeight: number
) {
  const posAttr = geometry.getAttribute('position');
  if (!posAttr) return;

  const count = posAttr.count;
  const uvs = new Float32Array(count * 2);

  for (let i = 0; i < count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const u = (x - panelLeft) / panelWidth;
    const v = (y - panelBottom) / panelHeight;
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }

  const uvAttr = new THREE.BufferAttribute(uvs, 2);
  geometry.setAttribute('uv', uvAttr);
  uvAttr.needsUpdate = true;
}
