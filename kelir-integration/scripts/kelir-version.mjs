// Single source for the gate-script version (issue #114).
//
// Versioning policy: bump the MINOR when a rule change adds a significant
// number of new errors, or when the tooling gains a consumer-facing feature
// (e.g. --fix, .kelirrc, kelir-all), so consumers can pin a known-good kit tag;
// bump the PATCH for message, suggestion, or allow-only changes. Consumers can
// print the version from any gate (`kelir-guard`, `kelir-bury`, ...) to confirm
// which rule set they are running.
//
// 1.6.0 - shared scripts/shared/kelir-util.mjs (one walk/rel/root); kelir-gang
//         wired into kelir-all; --ignore honoured by alias/bury/split/barrel;
//         .kelirrc wired into swr/perf/plant; uniform exit codes.
export const TOOLS_VERSION = "2.0.0";
