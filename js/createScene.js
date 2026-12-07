import { Application, Container, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";

export async function createScene() {
  const brushFonts = await document.fonts.load('400 32px "Yuji Boku"');
  if (brushFonts.length === 0) {
    throw new Error("The Yuji Boku web font could not be loaded.");
  }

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
      fontFamily: '"Yuji Boku", serif',
      fontSize: 32,
      fontWeight: "400",
    },
  });
  title.anchor.set(0.5);
  app.stage.addChild(title);

  let stageRoot;
  let cleanup;
  function show(stage) {
    cleanup?.();
    if (stageRoot) {
      app.stage.removeChild(stageRoot);
      stageRoot.destroy({ children: true });
    }

    stageRoot = new Container();
    app.stage.addChildAt(stageRoot, 0);
    title.visible = stage.showGlobalTitle !== false;
    cleanup = stage.mount({
      stage: stageRoot,
      renderer: app.renderer,
      ticker: app.ticker,
    });
  }

  function layoutTitle() {
    title.position.set(app.renderer.width / 2, 34);
  }

  layoutTitle();
  app.renderer.on("resize", layoutTitle);
  document.body.appendChild(app.canvas);
  return { show };
}
