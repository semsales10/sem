/** Finium living-city hero backdrop: public API. Each named system is reusable on its own. */
export { CityBackdrop, DEFAULT_CROPS, STILL_TIME, type CityBackdropProps, type Crop } from "./CityBackdrop";
export { createCity, depthScale } from "./engine/city";
import { buildCity, BuildingFacade, GROUND, VP } from "./engine/architecture";
import { buildRig, makeSpec, walkPose, idlePose, sitPose, reachPose, phonePose, pedalPose } from "./engine/rig";
import { compile, sample } from "./engine/paths";
import { simulate, buildVehicles, buildSignals, vehSignal, walkSignal, CYCLE } from "./engine/traffic";
import { storefront } from "./engine/storefront";
import { buildFinance, routeTo, HUB, PURPOSE, type TxEvent } from "./engine/finance";
import { buildEnvironment, tree, steam } from "./engine/environment";

export const CityArchitecture = { build: buildCity, GROUND, VP };
export { BuildingFacade };
export const PedestrianRig = { build: buildRig, makeSpec, poses: { walkPose, idlePose, sitPose, reachPose, phonePose, pedalPose } };
export const PedestrianPath = { compile, sample };
export const VehicleSystem = { simulate, build: buildVehicles };
export const TrafficSignal = { build: buildSignals, vehicle: vehSignal, walk: walkSignal, CYCLE };
export const StorefrontActivity = { create: storefront };
export type FinancialTransactionEvent = TxEvent;
export const TransactionSignal = { routeTo };
export const ProgrammableFinancialNetwork = { build: buildFinance, HUB, PURPOSE };
export const EnvironmentalMotion = { build: buildEnvironment, tree, steam };
