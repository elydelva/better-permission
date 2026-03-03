import { createInMemoryWhitelistStore } from "@better-permission/adapter-memory";
import { runWhitelistStoreConformanceTests } from "./index.js";

runWhitelistStoreConformanceTests({
  store: createInMemoryWhitelistStore(),
});
