// Geometry of the card and its engravings (from the vgpu holographic-card example).

export fn roundedBox(p: vec2f, halfSize: vec2f, radius: f32) -> f32 {
  let q = abs(p) - halfSize + radius;
  return length(max(q, vec2f(0))) + min(max(q.x, q.y), 0.0) - radius;
}

export fn segment(p: vec2f, a: vec2f, b: vec2f) -> f32 {
  let v = b - a;
  return length(p - a - v * clamp(dot(p - a, v) / dot(v, v), 0.0, 1.0));
}

export fn stroke(distance: f32, width: f32, aa: f32) -> f32 {
  return 1.0 - smoothstep(width, width + aa, abs(distance));
}

export fn etchedPhase(p: vec2f) -> f32 {
  // Warp the surface before tracing contours, so their spacing flows in soft waves.
  let warp = vec2f(
    sin(p.y * 7.0 + sin(p.x * 4.0)) * 0.085,
    sin(p.x * 6.0 - p.y * 3.0) * 0.07
  );
  let q = p + warp - vec2f(0.13, 0.08);
  let radius = length(q * vec2f(1.0, 0.76));
  return radius * 142.0 + sin(atan2(q.y, q.x) * 3.0 + radius * 8.0) * 1.7;
}

// Signed edge distance inside an equilateral triangle centered at its centroid.
export fn triangleBoundary(p: vec2f, height: f32) -> f32 {
  return max((abs(p.x) * sqrt(3.0) - p.y - height * (2.0 / 3.0)) * 0.5, p.y - height / 3.0);
}

export fn triangleGrooves(edgeDistances: vec3f) -> vec2f {
  if (edgeDistances.x <= edgeDistances.y && edgeDistances.x <= edgeDistances.z) {
    return vec2f(0, -1);
  }
  if (edgeDistances.y <= edgeDistances.z) {
    return vec2f(-sqrt(3.0) * 0.5, 0.5);
  }
  return vec2f(sqrt(3.0) * 0.5, 0.5);
}

export struct FractalMark {
  coverage: f32,
  across: vec2f,
}

// Recursive triangular engraving, with screen-space antialiasing at every scale.
export fn fractalEngraving(p: vec2f, halfWidth: f32, height: f32, aa: f32) -> FractalMark {
  let apex = (height / 3.0 - p.y) / height;
  var barycentric = vec3f(apex, (1.0 - apex - p.x / halfWidth) * 0.5, (1.0 - apex + p.x / halfWidth) * 0.5);
  var cellHeight = height;
  for (var level = 0; level < 6; level++) {
    let largest = max(barycentric.x, max(barycentric.y, barycentric.z));
    if (largest < 0.5) {
      // Each removed central triangle leaves a fine foil border.
      return FractalMark(stroke((0.5 - largest) * cellHeight, 0.0008, aa * 0.65), triangleGrooves(0.5 - barycentric));
    }
    var corner = vec3f(0, 0, 1);
    if (barycentric.x >= barycentric.y && barycentric.x >= barycentric.z) {
      corner = vec3f(1, 0, 0);
    } else if (barycentric.y >= barycentric.z) {
      corner = vec3f(0, 1, 0);
    }
    barycentric = barycentric * 2.0 - corner;
    cellHeight *= 0.5;
  }
  let leafEdge = min(barycentric.x, min(barycentric.y, barycentric.z)) * cellHeight;
  return FractalMark(stroke(leafEdge, 0.0006, aa * 0.5) * 0.65, triangleGrooves(barycentric));
}
