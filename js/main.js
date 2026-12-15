import { createScene } from "./createScene.js?v=mannmosu";
import { createHomeScreen } from "./homeScreen.js";
import { createRoundFlow } from "./rounds.js?v=mannmosu-center";

const scene = await createScene();
const rounds = createRoundFlow(scene, showHome);

function showHome() {
  scene.show(createHomeScreen(rounds.start));
}

showHome();
