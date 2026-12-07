import { createScene } from "./createScene.js";
import { createStage } from "./stages/index.js";
import { createHomeScreen } from "./homeScreen.js";

const scene = await createScene();

function showHome() {
  scene.show(createHomeScreen(() => scene.show(createStage(1, showHome))));
}

showHome();
