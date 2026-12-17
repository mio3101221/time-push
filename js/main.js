import { createScene } from "./createScene.js?v=mannmosu";
import { createHomeScreen } from "./homeScreen.js";
import { createRoundFlow } from "./rounds.js?v=earth-only";

const scene = await createScene();
const rounds = createRoundFlow(scene, showHome);

function showHome() {
  scene.show(createHomeScreen(rounds.start));
}

showHome();
