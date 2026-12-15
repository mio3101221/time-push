import { createScene } from "./createScene.js";
import { createHomeScreen } from "./homeScreen.js";
import { createRoundFlow } from "./rounds.js?v=table-under-manager";

const scene = await createScene();
const rounds = createRoundFlow(scene, showHome);

function showHome() {
  scene.show(createHomeScreen(rounds.start));
}

showHome();
