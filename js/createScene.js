import { Application, Assets, Container, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";
import { CANVAS_CONFIG, TEXT_CONFIG } from "./config.js";
import { fitTextToWidth } from "./fitText.js";

export async function createScene() {
  const titleConfig = TEXT_CONFIG.globalTitle;
  await Assets.load([
    "./assets/images/yakumae.png",
    "./assets/images/okonomiyaki.png",
    "./assets/images/kogekoge.png",
    "./assets/images/namayake.png",
    "./assets/images/hera.png",
    "./assets/images/torinosu.png",
    "./assets/images/kongari.png",
    "./assets/images/ojisan.png",
    "./assets/images/obatyan.png",
    "./assets/images/wakatesyain.png",
    "./assets/images/kakyuubusi.png",
    "./assets/images/chikyuu.png",
    "./assets/images/kamisama.png",
    "./assets/images/mannmosu.png",
    "./assets/images/nagadukue.png",
  ]);
  const brushFonts = await document.fonts.load(`400 ${titleConfig.fontSize}px "Yuji Boku"`);
  if (brushFonts.length === 0) {
    throw new Error("The Yuji Boku web font could not be loaded.");
  }

  const canvasContainer = document.createElement("main");
  canvasContainer.id = "game-canvas-container";
  document.body.appendChild(canvasContainer);

  function resizeCanvasContainer() {
    if (window.innerWidth < CANVAS_CONFIG.desktopBreakpoint) {
      canvasContainer.style.width = "100vw";
      canvasContainer.style.height = "100dvh";
      return;
    }

    const height = Math.min(
      window.innerHeight * CANVAS_CONFIG.desktopHeightRatio,
      CANVAS_CONFIG.desktopMaxHeight,
    );
    const width = Math.min(
      window.innerWidth,
      CANVAS_CONFIG.desktopMaxWidth,
      height * CANVAS_CONFIG.aspectRatio,
    );
    canvasContainer.style.width = `${width}px`;
    canvasContainer.style.height = `${height}px`;
  }
  resizeCanvasContainer();
  window.addEventListener("resize", resizeCanvasContainer);

  const app = new Application();
  await app.init({
    antialias: true,
    background: 0x080d18,
    resizeTo: canvasContainer,
  });

  const title = new Text({
    text: "あたた名人",
    style: {
      fill: titleConfig.color,
      fontFamily: titleConfig.fontFamily,
      fontSize: titleConfig.fontSize,
      fontWeight: "400",
    },
  });
  title.anchor.set(TEXT_CONFIG.centerAnchor);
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
    title.position.set(
      app.renderer.width * titleConfig.xRatio,
      titleConfig.y,
    );
    fitTextToWidth(title, app.renderer.width - 40, titleConfig.fontSize);
  }

  layoutTitle();
  app.renderer.on("resize", layoutTitle);
  canvasContainer.appendChild(app.canvas);
  return { show };
}
