import type { Theme } from "../kelir-kit/kit-provider";
import { ATMOSPHERE_CLAY } from "./kelir-atmospheres/clay";
import { ATMOSPHERE_SKEUOMORPHIC } from "./kelir-atmospheres/skeuomorphic";
import { ATMOSPHERE_SURFACES } from "./kelir-atmospheres/surfaces";
import type { AtmosphereConfig } from "./kelir-atmospheres/types";

export type {
  AtmosphereConfig,
  AtmosphereLayer,
} from "./kelir-atmospheres/types";

export const KELIR_ATMOSPHERES: Record<Theme, AtmosphereConfig> = {
  ...ATMOSPHERE_SURFACES,
  ...ATMOSPHERE_CLAY,
  ...ATMOSPHERE_SKEUOMORPHIC,
};
