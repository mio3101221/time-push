import { Application, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";

export async function createScene(stage) {
  const app = new Application();
  await app.init({
    antialias: true,
    background: 0x080d18,
    resizeTo: window,
  });

  const title = new Text({
    text: "あたた名人",
    style: {
      fill: 0xf5f2ec,
      fontFamily: "sans-serif",
      fontSize: 27,
      fontWeight: "700",
    },
  });
  stage.mount(app);
  title.anchor.set(0.5);
  app.stage.addChild(title);

  function layoutTitle() {
    title.position.set(app.renderer.width / 2, 34);
  }

  layoutTitle();
  app.renderer.on("resize", layoutTitle);
  document.body.appendChild(app.canvas);
}
