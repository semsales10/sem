import type { Pose } from "../characters/poses";
/** Full rig pose: the body Pose plus wrists, shoulder yaw, neck roll and kneel. All optional. */
export type Rig = Pose & {
  wristL?: number;
  wristR?: number;
  /** Shoulder yaw: positive swings the arm across the body (hugs, holding a wide box). */
  inL?: number;
  inR?: number;
  headRoll?: number;
  /** Ankle side-roll (for balance wobble). */
  ankleRollL?: number;
  ankleRollR?: number;
};
