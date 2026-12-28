/**
 * The Department of Financial Administration: the reusable library under the names the series brief uses.
 * Everything is original: geometry, rigs, textures (canvas-drawn), audio (synthesized in tools/audio/dfa_score.py).
 */
// Environments
export { DFAHeadquarters } from "./shots_ext";
export { DFAInterviewOffice } from "./office";
export { DFAAdministrationHall, DFAAllocationCommittee, DFASubscriptionOffice, DFASavingsOffice, DFAEmergencyOffice } from "./shots_hall";
export { DFADocumentProcessingRoom } from "./shots_chamber";
// Characters
export { MartinWhitmoreRig, AlexRig, DFAEmployeeRig, MARTIN, ALEX_DFA, EMPLOYEES, HOME_PARTNER } from "./cast";
/** Staggered background-employee performance: activity("stamp" | "type" | "file" | ..., t, seed). */
export { activity as DFAEmployeeAnimation } from "./cast";
/** Path-following character walk with per-character gait: walkPath(spec, path, speed, t, t0). */
export { walkPath as DFAWalkingSystem } from "./cast";
/** Expression presets + blinks + saccades: faceAt(), MARTIN_FACE, ALEX_FACE, mixFace. */
export { faceAt as DFAFacialAnimation, MARTIN_FACE, ALEX_FACE, mixFace } from "./cast";
/** Lip shapes (open / round / wide per frame) measured from the final dialogue audio: withLips(face, who, t). */
export { withLips as DFALipSyncSystem } from "./cast";
export { LIP } from "./lipdata";
// Identity + documents
export { DFAInstitutionalSeal, PAL as DFAPalette } from "./identity";
export { DFAAppointmentLetter, DFACompensationStatement, DFABenefitsBrochure, DFAUnfoldingDocument } from "./office";
// Machinery + environmental animation
export * as DFAOfficeMachinery from "./machinery";
export { Conveyor as DFAEnvironmentalAnimationConveyor, StampPress as DFAEnvironmentalAnimationPress, Pigeon as DFAEnvironmentalAnimationPigeon, Beacon as DFAEnvironmentalAnimationBeacon } from "./machinery";
// Camera, lighting, timeline, end card
export { cam as DFACinematicCamera, push, fixed, Shot } from "./camera";
export * as DFALightingSystem from "./looks";
export { CUE, BEAT, SHOTS, CAPTIONS, M3_ITEMS, M5_ITEMS } from "./timeline";
export * as DFAAudioTimeline from "./timeline";
export { DFAEndCard } from "./overlay";
export { FiniumDFAEpisode01 } from "./Film";
