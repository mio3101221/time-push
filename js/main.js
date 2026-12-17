import { createScene } from "./createScene.js?v=nagadukue-lower";
import { createHomeScreen } from "./homeScreen.js";
import { createRoundFlow } from "./rounds.js?v=nagadukue-lower";

const scene = await createScene();
const rounds = createRoundFlow(scene, showHome);

function showHome() {
  scene.show(createHomeScreen(rounds.start));
}

showHome();
