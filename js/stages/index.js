import { createStage1 } from "./stage1.js";

const stageFactories = new Map([
  [1, createStage1],
]);

export function createStage(stageNumber, onHome) {
  const factory = stageFactories.get(stageNumber);
  if (!factory) {
    throw new RangeError(`Unknown stage: ${stageNumber}`);
  }
  return factory({ onHome });
}
