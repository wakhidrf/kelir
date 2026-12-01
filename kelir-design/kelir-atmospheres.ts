import type { Theme } from "../kelir-kit/kit-provider";
import type { AtmosphereConfig } from "./kelir-atmosphere-types";
import { ATMOSPHERE_GROUP_A } from "./kelir-atmospheres-a";
import { ATMOSPHERE_GROUP_B } from "./kelir-atmospheres-b";
import { ATMOSPHERE_GROUP_C } from "./kelir-atmospheres-c";

export type {
  AtmosphereConfig,
  AtmosphereLayer,
} from "./kelir-atmosphere-types";

export const KELIR_ATMOSPHERES: Record<Theme, AtmosphereConfig> = {
  ...ATMOSPHERE_GROUP_A,
  ...ATMOSPHERE_GROUP_B,
  ...ATMOSPHERE_GROUP_C,
};
