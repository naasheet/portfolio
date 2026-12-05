// Particle vertex shader (CLAUDE.md §9.2). noise.glsl is prepended at build time.
// Every §9.2 uniform is declared now; the ones marked "later" are unused until their chunk.

uniform float uTime;
uniform float uMorph;            // 0 -> 1 between aFrom and aTo (3.3 tweens it)
uniform float uScroll;           // later (3.3)
uniform vec2 uPointer;           // pointer on the z = 0 plane, world units (3.4; AR in 8.5)
uniform float uPointerRadius;    // world units at z = 0
uniform float uPointerStrength;  // 0–1, rises while moving, decays when still
uniform vec2 uPointerVelocity;   // world units / s, for the swirl
uniform vec4 uRipples[4];        // click ripples: x, y (z = 0 plane), age s, amplitude (0 = off)
uniform float uBass;             // music (5.4): smoothed bass, 0–1 → point size
uniform float uMid;              // music (5.4): unused since the calm-down (no stirred drift)
uniform float uHigh;             // music (5.4): smoothed high → colour toward the accent
uniform float uPulse;            // music (5.4): unused since the calm-down (no beat push)
uniform float uTheme;            // 0 dark, 1 light
uniform vec3 uColorA;            // canvas/particle-a (teal)
uniform vec3 uColorB;            // canvas/particle-b (amber)
uniform float uPixelRatio;
uniform float uSize;             // point size in CSS px at depth 1 (base 16 x the mood's size)
uniform float uDriftTime;        // drift clock: seconds x the mood's drift speed (3.5)
uniform float uSpread;           // the mood's spread: how far points drift from their shape

// The desk (R.3, R2.1). aRoom is fixed per particle (canvas/shapes/room.ts) and only read while
// uRoom > 0, so on every other shape the particles behave as object -1.
uniform float uRoom;             // 0 -> 1 as the desk assembles (tweened with the morph)
uniform float uPhone;            // 0 desktop, 1 phone layout (keyboard and mouse become dust)
uniform float uLamp;             // 1 lamp on (dark theme), 0 off (light theme)
uniform float uDeskY;            // the desk plane's height, shape units (reflections flip here)
uniform vec4 uPool;              // light pool: centre xyz, radius
// R.4: hover / focus highlight per object (content/room.ts order) and the strongest of them.
uniform float uHot[13];
uniform float uAnyHot;
// R.4: opening a page from the room (or coming back): the focus object grows first, the rest
// bursts outward (uBurst 0 -> 1 -> 0) and re-forms. uFocus -1 = none. Matches morph.ts.
uniform float uFocus;
uniform float uBurst;
// 6.5: the terminal's `particles --explode`: every particle pushed out from the shape's centre.
uniform float uExplode;          // 0 -> 1 -> 0
// R.5: the watered plant grows a leaf: a few of its particles stretch up and out.
uniform float uLeaf;             // 0 -> 1
uniform vec4 uLeafAxis;          // plant box: centre x, base y, centre z, height
uniform float uPlant;            // the plant's object id
// R.6 intro: the screens type in row by row, the lamp's bulb flickers on.
uniform float uType;             // 0 -> 1: screen rows with aRoom.w above it are hidden
uniform float uBulb;             // 0 -> 1, times uLamp
// R2.2: opening a device from the desk. uDeviceObj: its object id (-1 none). uDolly 0 -> 1: the
// camera moves into the laptop's screen (the device stays crisp, the rest goes out of focus).
// uLift 0 -> 1: the device's own particles fade out while its DOM twin lifts off (the phone).
uniform float uDeviceObj;
uniform float uDolly;
uniform float uLift;
// R2.9 Daylight: the desk drawn in graphite ink, colour only where it means something.
uniform vec3 uInk;               // canvas/ink: graphite
uniform vec3 uRed;               // the camera
uniform vec3 uGreen;             // the ivy
uniform float uCamera;           // the camera's object id

attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec4 aRandom;          // x: morph delay, y: size, z: seed, w: spare
// x: object (0-12, content/room.ts order; -1 none), y: kind, z: tint, w: extra.
// Kinds (ROOM_KIND in room.ts): 0 object, 1 drawn face (screen or poster), 3 dust, 4 front edge,
// 5 light pool, 6 light cone, 7 mote. Tint: 0 own colour, 1 teal, 2 amber, 3 grey (white).
// Extra: a screen's row (1/n … 1, R.6 typing; posters 0); an object's points: 1 = becomes dust
// on phones (the keyboard and the mouse aren't on the phone desk).
attribute vec4 aRoom;

varying vec3 vColor;
varying float vAlpha;

void main() {
  // Each particle's own morph progress: later delays start later, all end by uMorph = 1.
  float delay = aRandom.x;
  if (uFocus > -0.5) {
    delay = abs(aRoom.x - uFocus) < 0.5 ? delay * 0.15 : 0.3 + delay * 0.7;
  }
  delay *= 0.4;
  float progress = clamp((uMorph - delay) / (1.0 - 0.4), 0.0, 1.0);
  progress = progress * progress * (3.0 - 2.0 * progress);
  vec3 pos = mix(aFrom, aTo, progress);

  float isRoom = uRoom * step(-0.5, aRoom.y);
  int kind = int(floor(aRoom.y + 0.5));

  // The leaf (R.5): one particle in seven of the plant's upper part reaches up and out.
  if (uLeaf > 0.0 && kind == 0 && abs(aRoom.x - uPlant) < 0.5 && aRandom.w > 0.86) {
    float up = clamp((pos.y - uLeafAxis.y) / max(uLeafAxis.w, 1e-3), 0.0, 1.0);
    vec2 side = pos.xz - uLeafAxis.xz;
    vec3 dir = normalize(vec3(side / max(length(side), 1e-3), 0.0) .xzy + vec3(0.0, 1.1, 0.0));
    float reach = (aRandom.w - 0.86) / 0.14;
    pos += dir * uLeaf * isRoom * up * (0.08 + 0.25 * reach) * uLeafAxis.w;
  }

  // Slow drift: one smooth noise field, so neighbours move together and outlines stay crisp
  // (3.2: per-particle seeds in the field smeared thin strokes), plus a tiny per-particle wobble.
  // The mood (3.5) sets the speed (uDriftTime runs at its drift rate) and the reach (uSpread).
  float t = uDriftTime * 0.06;
  vec3 q = pos * 0.35;

  // Colour (3.5): about one particle in six is amber, but the cut is shifted by a slow noise
  // field, so amber gathers in soft patches that drift across the shape.
  float cluster = snoise(q * 1.4 + vec3(0.0, 0.0, t * 0.5));
  vec3 color = mix(uColorA, uColorB, smoothstep(0.8, 0.88, aRandom.z + cluster * 0.12));

  // Room colour, size and strength per kind (R.3).
  vec3 roomColor = color;
  float roomAlpha = 1.0;
  float roomSize = 1.0;
  vec3 grey = mix(vec3(0.86), vec3(0.18), uTheme);
  if (aRoom.z > 0.5) roomColor = aRoom.z < 1.5 ? uColorA : (aRoom.z < 2.5 ? uColorB : grey);
  float lamp = uLamp * uBulb;
  // Objects a little bigger and brighter than other shapes (R2.1: the desk must read clearly).
  if (kind == 0) { roomSize = 1.15; roomAlpha = 1.3; }
  else if (kind == 1) { roomSize = 1.05; roomAlpha = 1.3 * step(aRoom.w, uType + 0.001); }
  // Dust: 60% of its old strength on OLED (R2.9: the black stays black around the desk).
  else if (kind == 3) { roomAlpha = mix(0.18, 0.3, uTheme); roomSize = 0.55; }
  else if (kind == 4) { roomAlpha = 0.7; roomSize = 0.65; }
  else if (kind == 5) { roomAlpha = 0.85 * lamp; roomSize = 0.75; }
  else if (kind == 6) { roomAlpha = 0.12 * lamp; roomSize = 0.7; }
  else if (kind == 7) { roomAlpha = 0.45; roomSize = 0.8; }
  // Warm light: objects, dust and motes near the pool take on the lamp's amber.
  if (kind == 0 || kind == 3 || kind == 4 || kind == 7) {
    vec2 pd = pos.xz - uPool.xz;
    float warm = uPool.w > 0.0 ? exp(-dot(pd, pd) / (uPool.w * uPool.w)) : 0.0;
    roomColor = mix(roomColor, uColorB, warm * lamp * 0.7);
  }
  // Daylight (R2.9, Theme v2 board): graphite ink at about 60% with a 10% accent sprinkle; the
  // camera red, the ivy green. Drawn faces (posters, the laptop's screen) keep their accent and
  // amber. No lamp pool or glow (uLamp is 0 in light). Weighed by uTheme, so the theme tween
  // slides between the two looks.
  if (kind == 0 || kind == 3 || kind == 4 || kind == 7) {
    vec3 ink = uInk;
    if (kind == 0) {
      if (abs(aRoom.x - uCamera) < 0.5) ink = uRed;
      else if (abs(aRoom.x - uPlant) < 0.5) ink = uGreen;
      else if (aRandom.z > 0.9) ink = uColorA;
    }
    roomColor = mix(roomColor, ink, uTheme);
    // The ink at about 60%: objects lose their extra strength, the ambience stays soft.
    if (kind == 0) roomAlpha = mix(roomAlpha, 0.75, uTheme);
  }

  // Objects that aren't on the phone desk (keyboard, mouse) become desk dust there.
  float toDust = kind == 0 && aRoom.w > 0.5 ? uPhone : 0.0;
  roomColor = mix(roomColor, color, toDust);
  roomAlpha = mix(roomAlpha, 0.3, toDust);
  roomSize = mix(roomSize, 0.55, toDust);

  // Hover / focus (R.4, R2.1 Home v3 board): the hot object brightens (colour 1.35x, a little
  // more alpha); other objects dim to 35%, the ambience to 70%. Nothing moves or grows (R2.1,
  // Nasheet: the desk stays static). Daylight (R2.9): it gets darker and sharper instead of
  // glowing (colour 0.6x, smaller points).
  if (aRoom.x > -0.5) {
    float hot = uHot[int(floor(aRoom.x + 0.5))];
    roomColor *= 1.0 + mix(0.35, -0.4, uTheme) * hot;
    roomSize *= 1.0 - 0.12 * uTheme * hot;
    // 0.27 of the objects' 1.3 alpha: the board's 35%.
    roomAlpha = (roomAlpha + 0.3 * hot) * mix(1.0, 0.27, uAnyHot * (1.0 - hot));
  } else {
    roomAlpha *= mix(1.0, 0.7, uAnyHot);
  }

  // Opening a device (R2.2). The dolly's depth of field: the device's points shrink back toward
  // their resting size as the camera nears them (so the screen stays sharp), everything else
  // grows and fades like an out-of-focus background. The lift hides the device's points.
  if (aRoom.x > -0.5 && abs(aRoom.x - uDeviceObj) < 0.5) {
    roomSize *= mix(1.0, 0.4, uDolly);
    roomAlpha *= 1.0 - uLift;
  } else {
    roomSize *= 1.0 + 1.6 * uDolly;
    roomAlpha *= 1.0 - 0.8 * uDolly;
  }

  vColor = mix(color, roomColor, isRoom);
  float alphaScale = mix(1.0, roomAlpha, isRoom);
  float sizeScale = mix(1.0, roomSize, isRoom);

  // Music (5.4, calmed after 8.5: Nasheet found it dizzying). The music never moves a particle:
  // no beat push, no stirred drift. It only breathes: a slowly smoothed bass grows the points a
  // little, and the highs tint them a little toward the accent. Half as strong in the room.
  const float AUDIO_SIZE = 0.1;   // bass (smoothed ~0.5 s): up to +10 % point size
  const float AUDIO_TINT = 0.15;  // high (smoothed): up to 15 % of the way to the accent
  float react = mix(1.0, 0.5, isRoom);
  sizeScale *= 1.0 + AUDIO_SIZE * uBass * react;
  vColor = mix(vColor, uColorA, AUDIO_TINT * uHigh * react);

  // The desk is static (R2.1, Nasheet): no drift while it's shown.
  float moving = 1.0 - isRoom;
  pos += vec3(
    snoise(q + vec3(t, 0.0, 0.0)),
    snoise(q + vec3(0.0, t, 3.7)),
    snoise(q + vec3(7.1, 0.0, t))
  ) * 0.14 * uSpread * moving;
  float phase = aRandom.z * 6.2831 + uDriftTime * 0.8;
  pos += vec3(sin(phase), cos(phase * 1.3), sin(phase * 0.7)) * 0.008 * uSpread * moving;

#ifdef REFLECT
  // The second pass (Home only, same geometry). OLED (R.3): the desk's reflection, the points
  // flipped about the desk, faint, fading with height; objects and their drawn faces only.
  // Daylight (R2.9): soft contact shadows instead, the points laid on the desk and thrown right
  // and back by their height (the window light comes from the top left, in front), in ink,
  // darkest where an object meets the desk. Objects only (not the faces on the wall).
  float above = max(pos.y - uDeskY, 0.0);
  vec3 mirrored = vec3(pos.x, uDeskY - (pos.y - uDeskY), pos.z);
  vec3 shadow = vec3(pos.x + above * 0.28, uDeskY + 0.002, pos.z - above * 0.38);
  pos = mix(mirrored, shadow, uTheme);
  float reflective = kind <= 1 ? 1.0 : 0.0;
  float casts = kind == 0 ? 1.0 : 0.0;
  alphaScale *= isRoom * mix(
    0.16 * exp(-above * 1.8) * reflective,
    // Contact shadows only: nothing high up (the lamp's head, the phone's top) throws a streak.
    0.22 * exp(-above * 2.6) * smoothstep(0.7, 0.3, above) * casts,
    uTheme
  );
  sizeScale *= mix(1.0, 1.9, uTheme);
  vColor = mix(vColor, uInk, uTheme);
#endif

  // Pointer (3.4), in world space so the scroll rotation doesn't skew it. The pointer is a ray
  // from the camera; take its point at this particle's depth, so the parting sits under the
  // cursor whatever the depth.
  vec4 world = modelMatrix * vec4(pos, 1.0);

  // The burst (R.4): everything but the focus object flies out about 380 px and comes back.
  if (uFocus > -0.5 && uBurst > 0.0 && abs(aRoom.x - uFocus) >= 0.5) {
    float len = max(length(world.xy), 0.3);
    world.xy += world.xy / len * uBurst * 1.6 * (0.6 + 0.4 * aRandom.w);
    world.z += uBurst * 0.5 * (aRandom.z - 0.5);
  }
  // The terminal's explode (6.5): a big, uneven push out from the shape's centre.
  if (uExplode > 0.0) {
    vec3 away = world.xyz - modelMatrix[3].xyz;
    float reach = max(length(away), 0.3);
    world.xyz += away / reach * uExplode * 2.2 * (0.4 + 0.6 * aRandom.w);
  }
  float depth = (world.z - cameraPosition.z) / (0.0 - cameraPosition.z);
  vec2 pointerAt = cameraPosition.xy + (uPointer - cameraPosition.xy) * depth;
  vec2 d = world.xy - pointerAt;
  float dist = max(length(d), 1e-4);
  vec2 dir = d / dist;

  vec2 vel = uPointerVelocity;
  float speed = length(vel);
  if (speed > 4.0) {
    vel *= 4.0 / speed;
    speed = 4.0;
  }
  vec2 vdir = speed > 1e-3 ? vel / speed : vec2(0.0);

  // Wake: behind the motion the field stretches (up to 2x), like a finger drawn through water,
  // instead of staying a circle.
  float behind = max(-dot(d, vdir), 0.0);
  float stretch = 1.0 + speed * 0.25;
  vec2 dWake = d + vdir * behind * (1.0 - 1.0 / stretch);

  // Soft, organic edge: a Gaussian whose width wobbles with slow noise.
  float wobble = snoise(vec3(world.xy * 1.6, uTime * 0.25));
  float sigma = uPointerRadius * depth * 0.55 * (1.0 + 0.25 * wobble);
  float fall = exp(-dot(dWake, dWake) / (sigma * sigma));

  // A lens push, d * LENS * fall: zero at the centre, strongest at ~0.7 sigma (~0.3 units), so
  // particles thin smoothly toward the cursor like a dimple in water. LENS stays under ~2.2,
  // so neighbours never cross: no empty hole and no bright rim.
  const float LENS = 1.6;
  float grain = 0.75 + 0.5 * aRandom.w; // per-particle, so the edge isn't a clean line

  // Swirl: particles either side of the motion turn opposite ways.
  float side = dir.x * vel.y - dir.y * vel.x;
  vec2 tangent = vec2(-dir.y, dir.x);
  // Not on the desk (R2.1: the cursor no longer pushes the desk's particles; it stays static).
  float amount = fall * uPointerStrength * moving;
  world.xy += (d * LENS * grain + tangent * side * 0.05) * amount;
  world.z += 0.15 * amount; // a slight bulge toward the camera, for depth

  // Click ripples: a soft ring runs out from each click (2.0 units/s), pushing the particles it
  // passes outward and toward the camera and lighting them up (bigger points), then fades.
  // It eases in over 0.12 s, so a click never pops.
  float glow = 0.0;
  vec3 rippleOffset = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec4 r = uRipples[i];
    if (r.w <= 0.0) continue;
    vec2 c = cameraPosition.xy + (r.xy - cameraPosition.xy) * depth;
    vec2 rd = world.xy - c;
    float rdist = max(length(rd), 1e-4);
    float ring = rdist - r.z * 2.0 * depth + wobble * 0.07; // a slightly uneven ring
    float band = exp(-(ring * ring) / 0.05);
    float amp = r.w * exp(-r.z * 1.8) * smoothstep(0.0, 0.12, r.z) * moving;
    rippleOffset += vec3((rd / rdist) * 0.22, 0.15) * band * amp;
    glow += band * amp;
  }
  // Overlapping ripples (quick clicks) add up to at most one full ripple.
  float cap = 1.0 / max(glow, 1.0);
  world.xyz += rippleOffset * cap;
  glow *= cap;

  vec4 mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;

  // Size by depth and pixel ratio (perspective: nearer is bigger).
  gl_PointSize = uSize * aRandom.y * sizeScale * uPixelRatio / -mvPosition.z * (1.0 + glow * 1.2);
  // R2.2: the dolly brings the camera close to the desk; nothing balloons past this, and points
  // right at the lens fade out instead of filling the view.
  gl_PointSize = min(gl_PointSize, 72.0 * uPixelRatio);

  vAlpha = min(1.0, (0.55 + 0.45 * aRandom.y / 1.5 + glow * 0.6) * alphaScale);
  vAlpha *= smoothstep(0.08, 0.45, -mvPosition.z);
}
