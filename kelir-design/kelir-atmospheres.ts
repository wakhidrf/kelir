import type { Theme } from "../kelir-kit/kit-provider";
import { ATMOSPHERE_GROUP_A } from "./kelir-atmospheres/group-a";
import { ATMOSPHERE_GROUP_B } from "./kelir-atmospheres/group-b";
import { ATMOSPHERE_GROUP_C } from "./kelir-atmospheres/group-c";
import type { AtmosphereConfig } from "./kelir-atmospheres/types";

export type {
  AtmosphereConfig,
  AtmosphereLayer,
} from "./kelir-atmospheres/types";

export const KELIR_ATMOSPHERES: Record<Theme, AtmosphereConfig> = {
  ...ATMOSPHERE_GROUP_A,
  ...ATMOSPHERE_GROUP_B,
  ...ATMOSPHERE_GROUP_C,
};
