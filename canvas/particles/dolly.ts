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
 * The laptop's dolly (R2.2 part 2, tictacOS board "1 · Dolly in · 0–600 ms"): the camera moves from
 * its resting pose straight to a point on the screen's normal, close enough that the screen
 * fills LAPTOP_SCREEN_FILL of the view, turning to face it square (the screen's up is the view's
 * up). At 1 the screen is a centred rectangle the DOM bezel matches exactly. Computed per frame
 * from the mesh's current transform (cheap: a few vector ops), so a resize mid-dolly still lands.
 */
const rest = { position: new Vector3(), quaternion: new Quaternion(), saved: false };
const centre = new Vector3();
const right = new Vector3();
const up = new Vector3();
const normal = new Vector3();
const eye = new Vector3();
const look = new Matrix4();
const facing = new Quaternion();

export function applyDolly(
  camera: PerspectiveCamera,
  mesh: Object3D,
  screen: RoomLayout["screen"],
  amount: number,
): void {
  if (!rest.saved) {
    rest.position.copy(camera.position);
    rest.quaternion.copy(camera.quaternion);
    rest.saved = true;
  }
  if (amount <= 0 || !screen) {
    camera.position.copy(rest.position);
    camera.quaternion.copy(rest.quaternion);
    return;
  }
  mesh.updateMatrixWorld();
  const m = mesh.matrixWorld;
  centre.set(...screen.centre).applyMatrix4(m);
  // Edges as world vectors (points through the matrix, minus the centre: keeps the scale).
  right.set(...screen.centre).add(eye.set(...screen.right)).applyMatrix4(m).sub(centre);
  up.set(...screen.centre).add(eye.set(...screen.up)).applyMatrix4(m).sub(centre);
  const w = right.length();
  const h = up.length();
  normal.crossVectors(right, up).normalize();
  // Face the camera's side.
  if (normal.dot(eye.copy(rest.position).sub(centre)) < 0) normal.negate();

  const tan = Math.tan((camera.fov * Math.PI) / 360);
  const distance = Math.max(
    w / (LAPTOP_SCREEN_FILL * 2 * tan * camera.aspect),
    h / (LAPTOP_SCREEN_FILL * 2 * tan),
  );
  eye.copy(centre).addScaledVector(normal, distance);
  look.lookAt(eye, centre, up.normalize());
  facing.setFromRotationMatrix(look);

  camera.position.lerpVectors(rest.position, eye, amount);
  camera.quaternion.slerpQuaternions(rest.quaternion, facing, amount);
  camera.updateMatrixWorld();
}
