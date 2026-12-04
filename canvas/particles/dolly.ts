import {
  Matrix4,
  Quaternion,
  Vector3,
  type Object3D,
  type PerspectiveCamera,
} from "three";
import { LAPTOP_SCREEN_FILL } from "@/content/devices";
import type { RoomLayout } from "../shapes/room";

/**
 * Where a device's dolly ends (R2.2 parts 2–3; liveDevice.aim):
 * - `screen` (the laptop, tictacOS board "1 · Dolly in"): square onto the screen, which fills
 *   LAPTOP_SCREEN_FILL of the view; the DOM bezel matches that rectangle exactly.
 * - `lens` (the camera, Tony board "1 · To your eye"): right up to the lens, so the eyecup
 *   vignette closes over a view filled by the camera's face.
 * - `past` (the controller, JoyStation board "1 · Pick up"): straight through it and out the
 *   other side; the points it passes fade at the lens (the shader's near fade).
 */
export const DOLLY_AIM = { screen: 0, lens: 1, past: 2 } as const;

/** The lens on the camera's front face, as fractions of its box (x across, y up from the base). */
const LENS = { x: 0.4, y: 0.3 };
/** How close the lens dolly ends: the camera's box width over this many view widths. */
const LENS_FILL = 1.4;
/** How far past the controller's centre the `past` dolly ends, in shape units. */
const PAST = 0.6;

const rest = { position: new Vector3(), quaternion: new Quaternion(), saved: false };
const centre = new Vector3();
const right = new Vector3();
const up = new Vector3();
const normal = new Vector3();
const eye = new Vector3();
const tmp = new Vector3();
const look = new Matrix4();
const facing = new Quaternion();

/**
 * The camera's pose for `amount` (0 rest – 1 the aim's end), computed per frame from the mesh's
 * current transform (a few vector ops), so a resize mid-dolly still lands. `object` is the
 * device's index in the layout's boxes.
 */
export function applyDolly(
  camera: PerspectiveCamera,
  mesh: Object3D,
  layout: RoomLayout | undefined,
  object: number,
  aim: number,
  amount: number,
): void {
  if (!rest.saved) {
    rest.position.copy(camera.position);
    rest.quaternion.copy(camera.quaternion);
    rest.saved = true;
  }
  if (amount <= 0 || !layout || !aimAt(mesh, layout, object, aim, camera)) {
    camera.position.copy(rest.position);
    camera.quaternion.copy(rest.quaternion);
    return;
  }
  camera.position.lerpVectors(rest.position, eye, amount);
  camera.quaternion.slerpQuaternions(rest.quaternion, facing, amount);
  camera.updateMatrixWorld();
}

/** Sets `eye` and `facing` for the aim; false when the layout has nothing to aim at. */
function aimAt(
  mesh: Object3D,
  layout: RoomLayout,
  object: number,
  aim: number,
  camera: PerspectiveCamera,
): boolean {
  mesh.updateMatrixWorld();
  const m = mesh.matrixWorld;
  const tan = Math.tan((camera.fov * Math.PI) / 360);

  if (aim === DOLLY_AIM.screen) {
    const screen = layout.screen;
    if (!screen) return false;
    centre.set(...screen.centre).applyMatrix4(m);
    // Edges as world vectors (points through the matrix, minus the centre: keeps the scale).
    right.set(...screen.centre).add(tmp.set(...screen.right)).applyMatrix4(m).sub(centre);
    up.set(...screen.centre).add(tmp.set(...screen.up)).applyMatrix4(m).sub(centre);
    const w = right.length();
    const h = up.length();
    normal.crossVectors(right, up).normalize();
    faceTowardRest();
    const distance = Math.max(
      w / (LAPTOP_SCREEN_FILL * 2 * tan * camera.aspect),
      h / (LAPTOP_SCREEN_FILL * 2 * tan),
    );
    eye.copy(centre).addScaledVector(normal, distance);
    look.lookAt(eye, centre, up.normalize());
    facing.setFromRotationMatrix(look);
    return true;
  }

  // The camera and the controller: from the object's box (shape units).
  const b = object * 6;
  const box = layout.boxes;
  const x0 = box[b];
  if (x0 === undefined || Number.isNaN(x0)) return false;
  const [y0, z0, x1, y1, z1] = [box[b + 1]!, box[b + 2]!, box[b + 3]!, box[b + 4]!, box[b + 5]!];
  if (aim === DOLLY_AIM.lens) {
    centre.set(x0 + (x1 - x0) * LENS.x, y0 + (y1 - y0) * LENS.y, z1).applyMatrix4(m);
  } else {
    centre.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).applyMatrix4(m);
  }
  // Facing out of the desk toward the viewer: the model's +z through the mesh's tilt.
  normal.set(0, 0, 1).transformDirection(m);
  faceTowardRest();
  up.set(0, 1, 0).transformDirection(m);
  if (aim === DOLLY_AIM.lens) {
    // The mesh only tilts and scales uniformly: the box's world width is its width × the scale.
    const width = (x1 - x0) * mesh.scale.x;
    eye.copy(centre).addScaledVector(normal, width / (LENS_FILL * 2 * tan * camera.aspect));
  } else {
    eye.copy(centre).addScaledVector(normal, -PAST * mesh.scale.x);
  }
  // Look along -normal (square to the desk's front), whatever side of the object the eye is on.
  tmp.copy(eye).add(normal);
  look.lookAt(tmp, eye, up);
  facing.setFromRotationMatrix(look);
  return true;
}

/** Point `normal` toward the side the camera rests on. */
function faceTowardRest() {
  if (normal.dot(tmp.copy(rest.position).sub(centre)) < 0) normal.negate();
}
