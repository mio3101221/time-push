import { createStage1 } from "./stage1.js?v=kakyuubusi-image";
import { createStage2 } from "./stage2.js";
import { createStage3 } from "./stage3.js?v=torinosu-image";
import { createStage4 } from "./stage4.js?v=table-under-manager";

const stageDefinitions = [
  { number: 1, name: "将軍の草履", roundTitle: "草履あたため", create: createStage1 },
  { number: 2, name: "お好み焼きあたため", roundTitle: "お好み焼きあたため", create: createStage2 },
  { number: 3, name: "卵", roundTitle: "卵あたため", create: createStage3 },
  { number: 4, name: "乾杯の場あたため", roundTitle: "乾杯の場あたため", create: createStage4 },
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
