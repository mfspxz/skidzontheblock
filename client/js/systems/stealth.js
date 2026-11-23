// Owns the player's exposure profile: how visible the
// player IS, as a derived value other systems read
// (witness.js above all). This replaces the one-line stub
// that stood here through the factory waves ("Owns vision
// cones and eye-contact stealth" — the cones live in
// witness.js; this module is the other half of the pair:
// the thing being seen).
//
// CHANCE DOCTRINE: visibility is not a stat and never a
// roll. It is a pure function of dealt, readable inputs —
// the light where you stand (Lane F's night darkness reads
// the same clock), how fast you move, whether you stand
// still, and whether product is in your open hand. Same
// inputs, same number, every time; the factors are named
// on the returned record so any consequence is traceable
// to the input that caused it.
//
// The loop feeds it per tick; the witness organelle
// multiplies its perception rate by this visibility, so
// standing still in the dark is worth exactly what the
// dials say it is worth — no more, no hidden dice.

export const STEALTH_DIALS = Object.freeze({
  // Illumination is 0..1 (1 = full daylight, 0 = the
  // darkest the night overlay draws). Even at 0 light a
  // body is not invisible: silhouettes, sound, proximity.
  minLightFactor: 0.25,      // visibility multiplier at light 0
  // Motion: standing still shrinks the profile; running
  // grows it. Speeds are px/s on the world scale.
  stillFactor: 0.55,         // multiplier at speed 0
  walkSpeedPxS: 90,          // at/below: motion factor 1.0
  runFactor: 1.3,            // multiplier above walk speed
  // Product carried openly (a bag in hand, not pocketed).
  carryOpenFactor: 1.25,
  // Exposure bands on the composed visibility. Named,
  // never colour-only: HUD/glyphs pair these with shape.
  hiddenBelow: 0.34,         // visibility < this: 'hidden'
  exposedAbove: 0.67,        // visibility > this: 'exposed'
  minVisibility: 0.05,       // floor: nobody is a ghost
});

function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

// The exposure profile of one actor at one moment.
//   light          0..1 illumination where they stand
//   speedPxS       current speed, px/s
//   carryingOpenly product (or a piece) in the open hand
// Returns { visibility, band, factors } — factors names
// each multiplier so a witness record can cite its cause.
export function visibilityOf(profile = {}, dials = STEALTH_DIALS) {
  const light = clamp01(profile.light ?? 1);
  const speedPxS = Math.max(0, profile.speedPxS ?? 0);
  const lightFactor = dials.minLightFactor + (1 - dials.minLightFactor) * light;
  const motionFactor = speedPxS <= 0
    ? dials.stillFactor
    : speedPxS <= dials.walkSpeedPxS
      ? 1.0
      : dials.runFactor;
  const carryFactor = profile.carryingOpenly ? dials.carryOpenFactor : 1.0;
  const visibility = Math.min(1, Math.max(
    dials.minVisibility,
    lightFactor * motionFactor * carryFactor,
  ));
  const band = visibility < dials.hiddenBelow
    ? 'hidden'
    : visibility > dials.exposedAbove
      ? 'exposed'
      : 'dim';
  return {
    visibility,
    band,
    factors: { light: lightFactor, motion: motionFactor, carry: carryFactor },
    inputs: { light, speedPxS, carryingOpenly: !!profile.carryingOpenly },
  };
}

// Convenience for the loop: an actor is a body with an
// optional velocity (vx/vy) and an openly-carried flag.
export function visibilityOfBody(body = {}, light = 1, dials = STEALTH_DIALS) {
  const speedPxS = Math.hypot(body.vx ?? 0, body.vy ?? 0);
  return visibilityOf(
    { light, speedPxS, carryingOpenly: !!(body.carryingOpenly ?? body.carrying) },
    dials,
  );
}

export const Stealth = { STEALTH_DIALS, visibilityOf, visibilityOfBody };
export default Stealth;
