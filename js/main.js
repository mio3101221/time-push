import { createScene } from "./createScene.js?v=bubble-right";
import { createHomeScreen } from "./homeScreen.js";
import { createRoundFlow } from "./rounds.js?v=bubble-right";

const scene = await createScene();
const rounds = createRoundFlow(scene, showHome);

function showHome() {
  scene.show(createHomeScreen(rounds.start));
}

showHome();
