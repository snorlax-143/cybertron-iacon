// Soles are defined by their world-space support, never by the camera.
// Seven sets of offline fitted parameters. See checks/fit.cjs for the cost,
// bounds, training conditions and held-out replay; no runtime dependency.
const gaits = __PROFILES__;
const shortestAngle = (a, b) => atan2(sin(b - a), cos(b - a));
function unpoint(p) {
  const q = sub(p, M[3]);
  return [dot(q, M[0]) / dot(M[0], M[0]), dot(q, M[1]) / dot(M[1], M[1]), dot(q, M[2]) / dot(M[2], M[2])];
}
function unaxis(v) {
  return [dot(v, M[0]) / dot(M[0], M[0]), dot(v, M[1]) / dot(M[1], M[1]), dot(v, M[2]) / dot(M[2], M[2])];
}
function surfaceFrame(p, up, forward, fn) {
  const y = norm(unaxis(up)),
    z0 = norm(unaxis(forward)),
    x = norm(cross(y, z0));
  return basis(p, x, y, cross(x, y), fn);
}
function swingPose(g, t) {
  const q = clamp(t),
    w = q * (1 - q),
    ramp = q + g.skew * 4 * w;
  const b = ramp * ramp * (3 - 2 * ramp);
  const f = lerp(b, ramp ** 3 * (10 + ramp * (6 * ramp - 15)), g.curve);
  const arc = 16 * w * w;
  return { f, lift: g.clear * arc * (1 + g.skew * (1 - 2 * q)), toe: arc * (1 - 2 * q) * g.roll };
}
// Kinematic rails and prescribed paths can be sampled at the exact next
// support position. A planted foot does not turn when the pelvis turns.
function gaitClock(g, cycle, speedScale = 1) {
  const u = mod(cycle, 1),
    s = g.stance,
    r = (u - s) / (1 - s);
  const q = TAU * (u - s * 0.5);
  const d = swingPose(g, max(0, r));
  return {
    ...d,
    u,
    stance: u <= s,
    fraction: r,
    rate: g.hz * speedScale,
    rise: -g.bob * cos(2 * q - g.delay),
    weight: cos(q - g.delay),
    arm: sin(TAU * u + g.delay),
  };
}
function railFoot(g, time, offset, anchor, speedScale = 1) {
  const hz = g.hz * speedScale;
  const c = gaitClock(g, time * hz + offset, speedScale);
  // Compute in integer cycle coordinates to avoid subpixel drift after scrubbing.
  const start = (floor(time * hz + offset) - offset) / hz;
  const contact = start + (g.lead * g.stance) / hz;
  const a = anchor(contact),
    b = c.stance ? a : anchor(contact + 1 / hz);
  const p = mix(a.p, b.p, c.f),
    up = norm(mix(a.up || Y, b.up || Y, c.f)),
    forward = norm(mix(a.forward || Z, b.forward || Z, c.f));
  return { ...c, p: V(p, mul(up, c.lift * (a.scale || 1))), up, forward, start };
}
// Fixed-step predictive support for agents that can be diverted at any time.
// Velocity and yaw are read from the actual root displacement after avoidance.
// No foot is released during stance, including on reversals or uneven ground.
function walkSupport(a, g, scale, homes, ground, dt, rateScale = 1) {
  function home(i, x, z, yaw) {
    const [xx, zz] = homes[i],
      c = cos(yaw),
      s = sin(yaw);
    return [x + scale * (c * xx + s * zz), z + scale * (c * zz - s * xx)];
  }
  const point = (x, z, h = 0) => [x, ground(x, z) + h, z];
  if (!a.support) {
    a.support = {
      x: a.x,
      z: a.z,
      yaw: a.yaw,
      rate: 0,
      distance: 0,
      phase: mod((a.cycle || 0) / TAU, 1),
      feet: homes.map((h, i) => {
        const p = point(...home(i, a.x, a.z, a.yaw));
        return { p, source: p, goal: p, u: 1, yaw: a.yaw, arc: 0, tilt: 0, step: 0, since: 1, planted: true };
      }),
    };
    return a.support;
  }
  const b = a.support;
  const ax = (a.x - b.x) / dt,
    az = (a.z - b.z) / dt,
    turn = shortestAngle(b.yaw, a.yaw) / dt;
  // One-frame collision corrections are not intended travel. Bound their
  // contribution before extrapolating a touchdown several frames ahead.
  const quadruped = homes.length === 4;
  const predict = (d, drive) =>
    !quadruped || drive == null ? d : drive + clamp(d - drive, -0.58 * scale, 0.58 * scale) * 0.532;
  const response = 1 - exp(-dt * (g.canters ? 38 : 27));
  const vx = (b.vx = lerp(b.vx ?? ax, predict(ax, a.vx), response));
  const vz = (b.vz = lerp(b.vz ?? az, predict(az, a.vz), response));
  const yawRate = (b.turn = lerp(b.turn ?? turn, turn, response));
  const speed = hypot(vx, vz) / scale,
    demand = speed + abs(yawRate) * (homes.length > 2 ? 0.282 : 0.132);
  const freq = g.hz * rateScale * clamp(pow(max(0.01, demand) / g.speed, 0.69), 0.52, 2.05);
  b.x = a.x;
  b.z = a.z;
  b.yaw = a.yaw;
  b.rate = freq;
  b.distance += dt * speed;
  const moving = demand > 0.042;
  if (moving) b.phase += freq * dt;
  const feet = b.feet;
  let lifted = feet.reduce((n, f) => n + (!f.planted ? 1 : 0), 0);
  const canter = g.canters ? smooth(1.42, 3.25, speed) : 0;
  const duty = g.canters ? lerp(0.57, g.stance, canter) : g.stance;
  let error = 0;
  for (let i = 0; i < feet.length; i++) {
    const f = feet[i],
      [x, z] = home(i, a.x, a.z, a.yaw);
    const h = homes[i];
    const deviation = hypot(x - f.p[0], z - f.p[2]) / scale;
    const lag = deviation + 0.11 * abs(shortestAngle(f.yaw, a.yaw));
    const u = mod(b.phase + lerp(h[2], h[3] ?? h[2], canter), 1);
    f.since += dt;
    const timeToLift = u >= duty && u < duty + min(0.16, dt * freq * 1.64);
    const urgent = quadruped && deviation > (g.canters ? 0.329 : 0.281);
    const need = lag > (0.5 * g.speed * g.stance) / g.hz + 0.025;
    const cap = quadruped ? (canter > 0.2 ? 4 : 3) : 1;
    const settle = !moving && lag > 0.055 && f.since > 0.17;
    if (
      f.planted &&
      ((urgent && f.since > dt * 0.71) ||
        (lifted < cap && f.since > min(0.13, (duty * 0.46) / freq) && ((moving && (timeToLift || need)) || settle)))
    ) {
      f.planted = false;
      f.u = 0;
      f.source = f.p;
      f.startYaw = f.yaw;
      f.step++;
      f.goal = f.p;
      f.clearance = g.clear * scale * clamp(0.43 + (0.63 * demand) / g.speed, 0.43, g.canters ? 0.896 : 1.15);
      f.duration = clamp((1 - duty) / freq, 0.105, 0.49);
      f.supportTime = duty / freq;
      lifted++;
    }
    if (!f.planted) {
      if (quadruped) f.duration = min(f.duration, clamp((1.102 * (1 - duty)) / freq, 0.114, 0.49));
      f.u = min(1, f.u + dt / f.duration);
      if (f.u <= g.commit || f.u <= dt / f.duration + 1e-6) {
        const lead = f.duration * (1 - f.u) + g.lead * min(f.supportTime, duty / freq);
        const yaw = a.yaw + clamp(yawRate * lead, -0.49, 0.49);
        const xdir = cos(yaw),
          zdir = -sin(yaw);
        const turnLead = clamp(yawRate * lead * 0.31, -0.18, 0.18);
        const foot = home(i, a.x + (vx + turnLead * vz) * lead, a.z + (vz - turnLead * vx) * lead, yaw);
        const sign = h[0] > 0 ? 1 : -1,
          other = feet[i ^ 1].p;
        const gap = ((foot[0] - other[0]) * xdir + (foot[1] - other[2]) * zdir) * sign;
        const nudge = clamp(abs(h[0]) * scale * 0.86 - gap, 0, 0.18 * scale);
        foot[0] += nudge * sign * xdir;
        foot[1] += nudge * sign * zdir;
        const dx = foot[0] - x,
          dz = foot[1] - z;
        const maxStep = scale * ((g.speed / g.hz) * 1.19 + 0.12);
        const l = min(1, maxStep / max(0.0001, hypot(dx, dz)));
        const goal = point(x + dx * l, z + dz * l);
        const first = f.u <= dt / f.duration + 1e-6;
        const adjust = scale * (0.274 + g.speed * 1.089) * dt;
        const gain = first ? 1 : min(response, adjust / max(0.00001, dist(goal, f.goal)));
        f.goal = mix(f.goal, goal, gain);
        f.endYaw = first ? yaw : f.endYaw + shortestAngle(f.endYaw, yaw) * gain;
      }
      const c = swingPose(g, f.u);
      const p = mix(f.source, f.goal, c.f);
      f.arc = c.lift / g.clear;
      f.tilt = c.toe;
      if (quadruped) {
        // A newly airborne paw can redirect. A planted paw may only lift.
        const travel = scale * ((g.canters ? 0.286 : 0.225) + f.arc * (g.canters ? 0.163 : 0.129));
        const near = limitReach([x, 0, z], [p[0], 0, p[2]], travel, 0.051 * scale);
        const w = smooth(0, 0.22, f.u);
        p[0] = lerp(p[0], near[0], w);
        p[2] = lerp(p[2], near[2], w);
        p[1] = ground(p[0], p[2]);
      }
      p[1] = max(p[1], ground(p[0], p[2])) + f.arc * f.clearance;
      f.p = p;
      f.yaw = f.startYaw + shortestAngle(f.startYaw, f.endYaw) * c.f;
      if (f.u === 1) {
        f.goal = point(p[0], p[2]);
        f.p = f.goal;
        f.yaw = f.endYaw;
        f.planted = true;
        f.since = 0;
        lifted--;
      }
    }
    error = max(error, deviation);
  }
  b.error = error;
  return b;
}
// A body shift starts before the free leg. A contact stays fixed for the
// remainder of the weight transfer; the second step absorbs residual motion.
function catchStep(time, start, duration, from, to, height) {
  const u = clamp((time - start) / duration);
  const f = u * u * u * (10 + u * (6 * u - 15));
  const arc = (4 * u * (1 - u)) ** 2;
  const p = mix(from, to, f);
  p[1] += height * arc;
  return { p, arc, tilt: (1 - 2 * u) * arc * 0.62, planted: u === 0 || u === 1 };
}
// Damped articulation for hinged ornaments and secondary follow-through.
function springPose(body, key, goal, omega, damper, dt) {
  const a = body[key] ?? (body[key] = { x: goal, v: 0 });
  const f = 1 + 2 * dt * damper * omega,
    h = dt * omega * omega,
    den = 1 / (f + dt * h);
  const next = (f * a.x + dt * a.v + dt * h * goal) * den;
  a.v = (a.v + h * (goal - a.x)) * den;
  return (a.x = next);
}
function settlePulse(t, delay, rate, decay) {
  if (t < delay) return 0;
  const u = t - delay;
  return sin(u * rate) * exp(-decay * u) * smooth(0, 0.056, u);
}
// Soft limit only for the swing or reach target, never drag a supporting
// foot. C1 blend into maximum extension keeps the IK pole well-conditioned.
function limitReach(start, target, span, soft = 0.082) {
  const d = dist(start, target),
    range = span - soft;
  return d <= range ? target : mix(start, target, (range + soft * (1 - exp((range - d) / soft))) / d);
}
