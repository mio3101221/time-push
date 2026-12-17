import { createStage1 } from "./stage1.js?v=kakyuubusi-image";
import { createStage2 } from "./stage2.js?v=bubble-right";
import { createStage3 } from "./stage3.js?v=torinosu-image";
import { createStage4 } from "./stage4.js?v=mug-center-above-button";
import { createStage5 } from "./stage5.js?v=earth-only";

const stageDefinitions = [
  { number: 1, name: "将軍の草履", roundTitle: "草履あたため", create: createStage1 },
  { number: 2, name: "お好み焼きあたため", roundTitle: "お好み焼きあたため", create: createStage2 },
  { number: 3, name: "卵", roundTitle: "卵あたため", create: createStage3 },
  { number: 4, name: "乾杯の場あたため", roundTitle: "乾杯の場あたため", create: createStage4 },
  { number: 5, name: "地球温め", roundTitle: "地球温め", create: createStage5 },
];

const stageFactories = new Map(stageDefinitions.map((definition) => [
  definition.number,
  definition.create,
]));

export function createStage(stageNumber, options) {
  const factory = stageFactories.get(stageNumber);
  if (!factory) {
    throw new RangeError(`Unknown stage: ${stageNumber}`);
  }
  return factory(options);
}

export function getStages() {
  return stageDefinitions.map(({ number, name, roundTitle }) => ({
    number,
    name,
    roundTitle,
  }));
}
