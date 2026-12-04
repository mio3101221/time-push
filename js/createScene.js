import { Application, Graphics } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";

export async function createScene(container) {
  const app = new Application();
  await app.init({
    antialias: true,
    background: 0x000000,
    resizeTo: window,
  });

  const circle = new Graphics().circle(0, 0, 50).fill(0xffffff);
  app.stage.addChild(circle);
  app.renderer.on("resize", () => {
    circle.position.set(app.renderer.width / 2, app.renderer.height / 2);
  });
  circle.position.set(app.renderer.width / 2, app.renderer.height / 2);
  container.appendChild(app.canvas);
}
