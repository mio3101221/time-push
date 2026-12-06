import { createGame } from "./game.js";
import { createScene } from "./createScene.js";

const game = createGame();
await createScene(game);
