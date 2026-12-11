import { Container, Graphics, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";
import { TEXT_CONFIG } from "../config.js";
import { fitInlineTextToWidth, fitTextToWidth } from "../fitText.js";

function createTarget(previousTarget) {
  if (previousTarget === undefined) {
    return Math.floor(Math.random() * 5) + 1;
  }

  const choice = Math.floor(Math.random() * 4) + 1;
  return choice >= previousTarget ? choice + 1 : choice;
}

function getRemark(difference) {
  const absoluteDifference = Math.abs(difference);
  if (absoluteDifference <= 0.3) {
    return "あっぱれ！草履取りの頭としよう";
  }
  if (absoluteDifference <= 1) {
    return "なかなかやるではないか";
  }
  return difference < 0 ? "冷たいわ！" : "さては尻に敷いておったな！";
}

function createGame() {
  let targetSeconds = createTarget();
  let phase = "ready";
  let startedAt;
  let presentationStartedAt;
  let elapsedSeconds = 0;
  let remark = "";
  const listeners = new Set();

  function getSnapshot() {
    const elapsed = phase === "warming"
      ? (Date.now() - startedAt) / 1000
      : elapsedSeconds;
    const presentationProgress = phase === "presenting"
      ? Math.min((Date.now() - presentationStartedAt) / 900, 1)
      : phase === "result"
        ? 1
        : 0;

    return {
      phase,
      targetSeconds,
      elapsedSeconds: elapsed,
      difference: phase === "presenting" || phase === "result"
        ? elapsedSeconds - targetSeconds
        : 0,
      presentationProgress,
      remark,
    };
  }

  function notify() {
    const snapshot = getSnapshot();
    listeners.forEach((listener) => listener(snapshot));
  }

  function start() {
    if (phase !== "ready") {
      return false;
    }

    startedAt = Date.now();
    phase = "warming";
    notify();
    return true;
  }

  function stop() {
    if (phase !== "warming") {
      return false;
    }

    const stoppedAt = Date.now();
    elapsedSeconds = (stoppedAt - startedAt) / 1000;
    presentationStartedAt = stoppedAt;
    phase = "presenting";
    remark = getRemark(elapsedSeconds - targetSeconds);
    notify();
    return true;
  }

  function completePresentation() {
    if (phase !== "presenting" || getSnapshot().presentationProgress < 1) {
      return false;
    }

    phase = "result";
    notify();
    return true;
  }

  function reset() {
    if (phase !== "result") {
      return false;
    }

    targetSeconds = createTarget(targetSeconds);
    phase = "ready";
    startedAt = undefined;
    presentationStartedAt = undefined;
    elapsedSeconds = 0;
    remark = "";
    notify();
    return true;
  }

  function subscribe(listener) {
    listeners.add(listener);
    listener(getSnapshot());
  }

  return {
    start,
    stop,
    completePresentation,
    reset,
    getSnapshot,
    subscribe,
  };
}

function createText(text, style) {
  const display = new Text({ text, style });
  display.anchor.set(TEXT_CONFIG.centerAnchor);
  return display;
}

export function createSandal() {
  const sandal = new Container();
  const glow = new Graphics()
    .ellipse(0, 2, 58, 96)
    .fill({ color: 0xf28a3d, alpha: 0 });
  const shadow = new Graphics()
    .ellipse(0, 2, 46, 83)
    .fill({ color: 0x86b9e8, alpha: 0.22 });
  const sole = new Graphics()
    .moveTo(0, -84)
    .bezierCurveTo(28, -87, 47, -67, 46, -40)
    .bezierCurveTo(45, -4, 36, 43, 25, 70)
    .bezierCurveTo(19, 84, 9, 88, 0, 88)
    .bezierCurveTo(-9, 88, -19, 84, -25, 70)
    .bezierCurveTo(-36, 43, -45, -4, -46, -40)
    .bezierCurveTo(-47, -67, -28, -87, 0, -84)
    .closePath()
    .fill(0xa88634);
  const straw = new Graphics()
    .moveTo(0, -78)
    .bezierCurveTo(24, -80, 39, -63, 39, -39)
    .bezierCurveTo(39, -5, 31, 39, 21, 65)
    .bezierCurveTo(16, 77, 8, 81, 0, 81)
    .bezierCurveTo(-8, 81, -16, 77, -21, 65)
    .bezierCurveTo(-31, 39, -39, -5, -39, -39)
    .bezierCurveTo(-39, -63, -24, -80, 0, -78)
    .closePath()
    .fill(0xc9a54a);
  const weave = new Graphics();
  for (let y = -60; y <= 60; y += 12) {
    const halfWidth = 31 * Math.sqrt(1 - (y / 79) ** 2);
    for (let x = -halfWidth + 4; x < halfWidth - 3; x += 11) {
      weave
        .moveTo(x, y)
        .lineTo(x + 5, y + 1)
        .stroke({ color: 0xa88634, alpha: 0.78, width: 2, cap: "round" });
    }
  }
  const frost = new Graphics();
  [
    [-20, -50, 3], [8, -56, 2], [22, -32, 2.5], [-8, -25, 2],
    [-25, 2, 2], [12, 8, 3], [25, 34, 2], [-13, 46, 2.5],
    [4, 63, 2],
  ].forEach(([x, y, radius]) => {
    frost.circle(x, y, radius).fill({ color: 0xffffff, alpha: 0.88 });
  });
  const straps = new Graphics()
    .moveTo(0, -43)
    .lineTo(-24, 17)
    .moveTo(0, -43)
    .lineTo(24, 17)
    .stroke({ color: 0xd8bc62, width: 12, cap: "round", join: "round" });
  for (let step = 0; step < 5; step += 1) {
    const y = -31 + step * 9;
    const x = 5 + step * 3.2;
    straps
      .moveTo(-x - 3, y - 2)
      .lineTo(-x + 3, y + 2)
      .moveTo(x - 3, y - 2)
      .lineTo(x + 3, y + 2)
      .stroke({ color: 0xf0d88d, width: 2.2, cap: "round" });
  }
  straps.circle(0, -43, 5).fill(0xd8bc62);

  sandal.addChild(glow, shadow, sole, straw, weave, frost, straps);
  return {
    container: sandal,
    setHeat(progress) {
      glow.alpha = 0.38 * progress;
      shadow.alpha = 0.22 * (1 - progress);
      frost.alpha = 1 - progress;
    },
  };
}

function createPolygon(points, color) {
  const shape = new Graphics().moveTo(points[0][0], points[0][1]);
  points.slice(1).forEach(([x, y]) => shape.lineTo(x, y));
  shape.closePath().fill(color);
  return shape;
}

function addPolygon(container, points, color) {
  const shape = createPolygon(points, color);
  container.addChild(shape);
  return shape;
}

function drawScenery(scenery, width, height) {
  const houseWidth = width * 0.59;
  const groundY = height * 0.78;
  const wallTop = height * 0.28;
  const platformY = height * 0.66;

  scenery.removeChildren();
  const background = new Graphics();
  scenery.addChild(background);
  background
    .rect(0, 0, width, height)
    .fill(0x18263b)
    .rect(houseWidth, 0, width - houseWidth, groundY)
    .fill(0x344b65)
    .rect(0, groundY, width, height - groundY)
    .fill(0x91a7bd);

  addPolygon(scenery, [
    [houseWidth + width * 0.02, groundY],
    [houseWidth + width * 0.055, height * 0.49],
    [houseWidth + width * 0.09, groundY],
  ], 0x19283b);
  addPolygon(scenery, [
    [houseWidth + width * 0.35, groundY],
    [houseWidth + width * 0.40, height * 0.54],
    [houseWidth + width * 0.45, groundY],
  ], 0x1b2b40);
  addPolygon(scenery, [
    [houseWidth, groundY],
    [houseWidth + width * 0.10, groundY - height * 0.015],
    [width, groundY + height * 0.005],
    [width, height],
    [houseWidth, height],
  ], 0xb3c3d3);

  background
    .rect(0, wallTop, houseWidth, platformY - wallTop)
    .fill(0x484650);
  addPolygon(scenery, [
    [0, height * 0.29],
    [houseWidth, height * 0.29],
    [houseWidth - width * 0.07, height * 0.21],
    [width * 0.06, height * 0.21],
  ], 0x171d2b);
  addPolygon(scenery, [
    [width * 0.06, height * 0.21],
    [houseWidth - width * 0.07, height * 0.21],
    [houseWidth - width * 0.09, height * 0.20],
    [width * 0.08, height * 0.20],
  ], 0xc2cfdd);
  background
    .rect(0, height * 0.285, houseWidth, 5)
    .fill(0x695447);

  const panelY = height * 0.34;
  const panelHeight = height * 0.27;
  const panelWidth = houseWidth * 0.30;
  const panelXs = [houseWidth * 0.06, houseWidth * 0.39];
  panelXs.forEach((panelX) => {
    background.rect(panelX, panelY, panelWidth, panelHeight).fill(0xc7b99f);
    background.rect(panelX, panelY, 3, panelHeight).fill(0x685748);
    background.rect(panelX + panelWidth - 3, panelY, 3, panelHeight).fill(0x685748);
    background.rect(panelX, panelY, panelWidth, 3).fill(0x685748);
    background.rect(panelX, panelY + panelHeight - 3, panelWidth, 3).fill(0x685748);
    background.rect(panelX + panelWidth / 3, panelY, 2, panelHeight).fill(0x88755e);
    background.rect(panelX + panelWidth * 2 / 3, panelY, 2, panelHeight).fill(0x88755e);
    background.rect(panelX, panelY + panelHeight / 2, panelWidth, 2).fill(0x88755e);
  });

  const doorX = houseWidth * 0.76;
  const doorWidth = houseWidth * 0.18;
  background
    .rect(doorX, panelY, doorWidth, panelHeight)
    .fill(0x393844)
    .rect(doorX + doorWidth * 0.2, panelY, 2, panelHeight)
    .fill(0x76644f)
    .rect(doorX + doorWidth * 0.6, panelY, 2, panelHeight)
    .fill(0x76644f);

  background
    .rect(0, platformY, houseWidth, height * 0.075)
    .fill(0x806248)
    .rect(0, platformY + height * 0.075, houseWidth, 5)
    .fill(0x493a34);
  const stepX = houseWidth * 0.57;
  background
    .rect(stepX, platformY + height * 0.075, houseWidth * 0.37, groundY - platformY - height * 0.075)
    .fill(0x735743)
    .rect(stepX, groundY - 3, houseWidth * 0.37, 3)
    .fill(0x9a7958);

  return houseWidth;
}

export function createShogun() {
  const figure = new Container();

  addPolygon(figure, [
    [-14, -43], [14, -43], [23, -8], [14, -3], [-14, -3], [-23, -8],
  ], 0x303b52);
  addPolygon(figure, [
    [-29, -67], [-15, -74], [15, -74], [29, -67], [35, -51],
    [23, -43], [-23, -43], [-35, -51],
  ], 0x703949);
  addPolygon(figure, [
    [-12, -68], [12, -68], [16, -43], [-16, -43],
  ], 0x4b3040);
  addPolygon(figure, [
    [-7, -47], [7, -47], [0, -8],
  ], 0xe0c89f);
  const face = new Graphics().ellipse(0, -77, 11, 14).fill(0xe3c7a8);
  const hair = new Graphics()
    .ellipse(0, -91, 4, 7)
    .fill(0x151820)
    .rect(-4, -91, 8, 2)
    .fill(0x9b7855)
    .ellipse(-10, -78, 2.5, 6)
    .fill(0x151820)
    .ellipse(10, -78, 2.5, 6)
    .fill(0x151820);
  const nose = createPolygon([
    [9, -77], [15, -74], [9, -72],
  ], 0xe3c7a8);
  const feet = new Graphics()
    .roundRect(-21, -6, 18, 6, 2)
    .fill(0x171b25)
    .roundRect(4, -6, 18, 6, 2)
    .fill(0x171b25);

  figure.addChild(face, hair, nose, feet);
  return figure;
}

function createServant() {
  const figure = new Container();
  const robeColor = 0x27344b;
  const lowerBody = new Container();

  addPolygon(lowerBody, [
    [-5, -24], [10, -23], [21, -5], [14, 0], [-9, 0], [-17, -12],
  ], robeColor);
  addPolygon(lowerBody, [
    [-7, -28], [-18, -22], [-36, -16], [-44, -9], [-38, -3],
    [-22, -8], [-3, -13], [9, -20],
  ], robeColor);
  const torso = createPolygon([
    [-13, -56], [11, -56], [22, -24], [14, -12], [-18, -12], [-25, -31],
  ], robeColor);
  const arms = new Graphics();
  const head = new Graphics()
    .ellipse(-5, -66, 10, 12)
    .fill(robeColor)
    .ellipse(-5, -80, 3.5, 6)
    .fill(robeColor);
  const collar = new Graphics()
    .moveTo(-11, -55)
    .lineTo(0, -38)
    .lineTo(11, -55)
    .stroke({ color: 0x1b2538, width: 1.5 });
  const obi = new Graphics()
    .rect(-15, -30, 30, 5)
    .fill(0x56647b);

  function setOfferProgress(progress) {
    const upperReach = -8 - 45 * progress;
    const lowerReach = -8 - 45 * progress;
    arms.clear();
    [
      [
        [-12, -50], [-20, -47], [upperReach - 7, -44 - progress * 4],
        [upperReach, -38 - progress * 4], [-16, -39], [-5, -38],
      ],
      [
        [-8, -43], [-17, -39], [lowerReach - 4, -35 - progress * 7],
        [lowerReach + 4, -28 - progress * 7], [-7, -31], [3, -34],
      ],
    ].forEach((points) => {
      arms.moveTo(points[0][0], points[0][1]);
      points.slice(1).forEach(([x, y]) => arms.lineTo(x, y));
      arms.closePath().fill(robeColor);
    });
  }

  figure.addChild(lowerBody, torso, arms, head, collar, obi);
  setOfferProgress(0);
  return {
    container: figure,
    setOfferProgress,
  };
}

function createStageText(style) {
  return createText("", style);
}

export function createStage1({ onHome, onResult, resultActionLabel = "もう一度" } = {}) {
  const game = createGame();

  return {
    mount(app) {
      const textConfig = TEXT_CONFIG.stage1;
      const scenery = new Container();
      const snowfall = new Container();
      const shogun = createShogun();
      const servantVisual = createServant();
      const servant = servantVisual.container;
      const speechBubble = new Graphics();
      const prompt = new Container();
      const promptStyle = {
        fill: textConfig.prompt.color,
        fontFamily: textConfig.prompt.fontFamily,
        fontSize: textConfig.prompt.fontSize,
        fontWeight: textConfig.prompt.fontWeight,
      };
      const promptPrefix = createStageText({ ...promptStyle });
      const promptSeconds = createStageText({ ...promptStyle });
      const promptSuffix = createStageText({ ...promptStyle });
      prompt.addChild(promptPrefix, promptSeconds, promptSuffix);
      const resultTimes = createStageText({
        fill: textConfig.resultTimes.color,
        fontFamily: textConfig.resultTimes.fontFamily,
        fontSize: textConfig.resultTimes.fontSize,
      });
      const resultDifference = createStageText({
        fill: textConfig.resultDifference.color,
        fontFamily: textConfig.resultDifference.fontFamily,
        fontSize: textConfig.resultDifference.fontSize,
      });
      const resultPanel = new Graphics();
      const remark = createStageText({
        fill: textConfig.remark.color,
        fontFamily: textConfig.remark.fontFamily,
        fontSize: textConfig.remark.fontSize,
        fontWeight: textConfig.remark.fontWeight,
      });
      const sandal = createSandal();
      const sandalTray = new Graphics();
      const button = new Graphics();
      const buttonLabel = createStageText({
        fill: textConfig.buttonLabel.color,
        fontFamily: textConfig.buttonLabel.fontFamily,
        fontSize: textConfig.buttonLabel.fontSize,
        fontWeight: textConfig.buttonLabel.fontWeight,
      });
      const homeButton = new Graphics();
      const homeButtonLabel = createStageText({
        fill: textConfig.homeButtonLabel.color,
        fontFamily: textConfig.homeButtonLabel.fontFamily,
        fontSize: textConfig.homeButtonLabel.fontSize,
        fontWeight: textConfig.homeButtonLabel.fontWeight,
      });
      const flakes = [];
      let layoutMetrics;
      let promptFontSize;
      let promptMaxWidth;
      let resultTimesFontSize;
      let resultDifferenceFontSize;
      let remarkFontSize;
      let resultTextMaxWidth;
      let activePointerId = null;
      let spaceHeld = false;
      let spaceStartedWarming = false;
      let resultSubmitted = false;

      function handleResultAction() {
        if (game.getSnapshot().phase !== "result") {
          return;
        }
        if (onResult) {
          if (!resultSubmitted) {
            resultSubmitted = true;
            onResult(game.getSnapshot());
          }
          return;
        }
        game.reset();
      }

      button.eventMode = "static";
      button.cursor = "pointer";
      button.on("pointerdown", (event) => {
        const phase = game.getSnapshot().phase;
        if (phase === "ready") {
          if (game.start()) {
            activePointerId = event.pointerId;
          }
        } else if (phase === "result") {
          handleResultAction();
        }
      });
      homeButton.eventMode = "static";
      homeButton.cursor = "pointer";
      homeButton.on("pointerdown", () => {
        if (!onResult && game.getSnapshot().phase === "result") {
          onHome?.();
        }
      });

      function releasePointer(event) {
        if (activePointerId === null || event.pointerId !== activePointerId) {
          return;
        }

        activePointerId = null;
        game.stop();
      }

      button.on("pointerup", releasePointer);
      button.on("pointerupoutside", releasePointer);
      button.on("pointerout", releasePointer);
      button.on("pointercancel", releasePointer);

      for (let index = 0; index < 30; index += 1) {
        const dot = new Graphics()
          .circle(0, 0, 1 + Math.random() * 1.5)
          .fill({ color: 0xe3edf8, alpha: 0.45 + Math.random() * 0.45 });
        snowfall.addChild(dot);
        flakes.push({
          dot,
          xRatio: Math.random(),
          yRatio: Math.random(),
          speed: 0.18 + Math.random() * 0.42,
          drift: Math.random() * Math.PI * 2,
        });
      }

      app.stage.addChild(
        scenery,
        snowfall,
        sandalTray,
        shogun,
        servant,
        sandal.container,
        speechBubble,
        prompt,
        resultPanel,
        resultTimes,
        resultDifference,
        remark,
        button,
        buttonLabel,
        homeButton,
        homeButtonLabel,
      );

      function updateScene(snapshot) {
        if (!layoutMetrics) {
          return;
        }

        const {
          width,
          height,
          houseWidth,
          characterScale,
          platformY,
        } = layoutMetrics;
        const isReady = snapshot.phase === "ready";
        const isPresenting = snapshot.phase === "presenting" || snapshot.phase === "result";
        const progress = snapshot.phase === "presenting"
          ? snapshot.presentationProgress
          : isPresenting
            ? 1
            : 0;
        const easedProgress = progress * progress * (3 - 2 * progress);
        const startX = width * 0.82;
        const startY = height * 0.78;
        const finalX = width * 0.52;
        const finalY = platformY + height * 0.075;
        const servantX = startX + (finalX - startX) * easedProgress;
        const servantY = startY + (finalY - startY) * easedProgress;

        servant.position.set(servantX, servantY);
        servantVisual.setOfferProgress(easedProgress);

        let sandalScale;
        let sandalX;
        let sandalY;
        if (isReady) {
          sandalScale = characterScale * 0.6;
          sandalX = houseWidth * 0.88;
          sandalY = platformY - 89 * sandalScale;
        } else {
          sandalScale = characterScale * 0.25;
          const chestX = servantX - 5 * characterScale;
          const chestY = servantY - 43 * characterScale;
          const offeredX = servantX - 50 * characterScale;
          const offeredY = servantY - 42 * characterScale;
          sandalX = chestX + (offeredX - chestX) * easedProgress;
          sandalY = chestY + (offeredY - chestY) * easedProgress;
        }
        sandal.container.position.set(sandalX, sandalY);
        sandal.container.scale.set(sandalScale);
      }

      function layout() {
        const { width, height } = app.renderer;
        const centerX = width / 2;
        const houseWidth = drawScenery(scenery, width, height);
        const characterScale = Math.min(1, width / 420, height / 410);
        const bubbleWidth = Math.min(
          width - 28,
          width * textConfig.prompt.bubbleWidthRatio,
          textConfig.prompt.bubbleMaxWidth,
        );
        const bubbleHeight = textConfig.prompt.bubbleHeight;
        const bubbleX = width * textConfig.prompt.xRatio;
        const bubbleY = height * textConfig.prompt.yRatio;
        promptMaxWidth = bubbleWidth - textConfig.prompt.textInsetX;
        const platformY = height * 0.66;
        layoutMetrics = { width, height, houseWidth, characterScale, platformY };

        sandalTray.clear()
          .roundRect(houseWidth * 0.78, platformY - 5, houseWidth * 0.20, 8, 2)
          .fill(0x594638)
          .stroke({ color: 0xa1845e, width: 1 });
        sandalTray.position.set(0, 0);
        shogun.position.set(width * 0.18, platformY);
        shogun.scale.set(characterScale);
        servant.scale.set(characterScale * 0.9);

        const tailStartX = -bubbleWidth / 2 + 26;
        const tailEndX = -bubbleWidth / 2 + 48;
        const tailY = bubbleHeight / 2 - 2;
        const tailTipX = -bubbleWidth / 2 + 10;
        const tailTipY = bubbleHeight / 2 + 12;
        speechBubble.clear()
          .roundRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 12)
          .fill(0xeee1c6);
        speechBubble
          .moveTo(tailStartX, tailY)
          .lineTo(tailTipX, tailTipY)
          .lineTo(tailEndX, tailY)
          .closePath()
          .fill(0xeee1c6);
        speechBubble.position.set(bubbleX, bubbleY);
        prompt.position.set(bubbleX, bubbleY);
        const resultPanelWidth = Math.min(width - 20, 400);
        const resultPanelHeight = textConfig.resultPanel.height;
        const resultPanelY = Math.min(
          height * textConfig.resultPanel.centerYRatio,
          height
            - textConfig.button.yOffset
            - 25
            - resultPanelHeight / 2
            - textConfig.resultPanel.bottomGap,
        );
        resultTextMaxWidth = resultPanelWidth - textConfig.resultPanel.textInsetX;
        resultPanel.clear()
          .roundRect(
            -resultPanelWidth / 2,
            -resultPanelHeight / 2,
            resultPanelWidth,
            resultPanelHeight,
            14,
          )
          .fill({ color: 0x17243a, alpha: 0.86 })
          .stroke({ color: 0x718198, alpha: 0.7, width: 1 });
        resultPanel.position.set(centerX, resultPanelY);
        resultTimes.position.set(
          width * textConfig.resultTimes.xRatio,
          resultPanelY + textConfig.resultPanel.timesOffsetY,
        );
        resultDifference.position.set(
          width * textConfig.resultDifference.xRatio,
          resultPanelY + textConfig.resultPanel.differenceOffsetY,
        );
        remark.position.set(
          width * textConfig.remark.xRatio,
          resultPanelY + textConfig.resultPanel.remarkOffsetY,
        );
        promptFontSize = Math.min(
          textConfig.prompt.maxFontSize,
          width * textConfig.prompt.widthRatio,
        );
        resultTimesFontSize = Math.min(
          textConfig.resultTimes.maxFontSize,
          width * textConfig.resultTimes.widthRatio,
        );
        resultTimes.style.fontSize = resultTimesFontSize;
        resultDifferenceFontSize = Math.min(
          textConfig.resultDifference.maxFontSize,
          width * textConfig.resultDifference.widthRatio,
        );
        resultDifference.style.fontSize = resultDifferenceFontSize;
        remarkFontSize = Math.min(
          textConfig.remark.maxFontSize,
          width * textConfig.remark.widthRatio,
        );
        remark.style.fontSize = remarkFontSize;
        button.position.set(
          width * textConfig.button.xRatio,
          height - textConfig.button.yOffset,
        );
        buttonLabel.position.copyFrom(button.position);
        homeButton.position.set(
          width * textConfig.button.xRatio,
          height - textConfig.button.yOffset,
        );
        homeButtonLabel.position.copyFrom(homeButton.position);

        flakes.forEach((flake) => {
          flake.dot.position.set(
            houseWidth + flake.xRatio * (width - houseWidth),
            flake.yRatio * height,
          );
        });
        drawState(game.getSnapshot());
      }

      function drawState(snapshot) {
        const isReady = snapshot.phase === "ready";
        const isWarming = snapshot.phase === "warming";
        const isPresenting = snapshot.phase === "presenting";
        const isResult = snapshot.phase === "result";

        promptPrefix.text = "";
        promptSeconds.text = isReady ? `${snapshot.targetSeconds}秒` : "";
        promptSuffix.text = isReady ? "、温めて参れ" : "頃合いを見て参れ";
        fitInlineTextToWidth([
          { text: promptPrefix, fontSize: promptFontSize },
          { text: promptSeconds, fontSize: promptFontSize * 1.8 },
          { text: promptSuffix, fontSize: promptFontSize },
        ], promptMaxWidth, textConfig.prompt.secondsGap);
        speechBubble.visible = isReady || isWarming;
        prompt.visible = isReady || isWarming;
        buttonLabel.text = isReady
          ? "押し続けて温める"
          : isWarming
            ? "離して取り出す"
            : isPresenting
              ? "差し出し中…"
              : onResult
                ? resultActionLabel
                : "もう一度";
        homeButton.visible = isResult && !onResult && Boolean(onHome);
        homeButtonLabel.visible = homeButton.visible;

        resultPanel.visible = isResult;
        resultTimes.visible = isResult;
        resultDifference.visible = isResult;
        remark.visible = isResult;
        if (isResult) {
          const sign = snapshot.difference < 0 ? "-" : "+";
          resultTimes.text =
            `目標 ${snapshot.targetSeconds.toFixed(1)}秒　実際 ${snapshot.elapsedSeconds.toFixed(1)}秒`;
          resultDifference.text =
            `差 ${sign}${Math.abs(snapshot.difference).toFixed(1)}秒`;
          remark.text = snapshot.remark;
          fitTextToWidth(resultTimes, resultTextMaxWidth, resultTimesFontSize);
          fitTextToWidth(resultDifference, resultTextMaxWidth, resultDifferenceFontSize);
          fitTextToWidth(remark, resultTextMaxWidth, remarkFontSize);
        }

        const warmth = isReady ? 0 : Math.min(snapshot.elapsedSeconds / snapshot.targetSeconds, 1);
        sandal.setHeat(warmth);
        updateScene(snapshot);
        const { width } = layoutMetrics ?? { width: app.renderer.width };
        const resultButtonWidth = Math.min(144, (width - 36) / 2);
        const buttonWidth = isResult
          ? onResult || !onHome
            ? Math.min(264, width - 32)
            : resultButtonWidth
          : Math.min(264, width - 32);
        fitTextToWidth(
          buttonLabel,
          buttonWidth - textConfig.button.textInsetX,
          textConfig.buttonLabel.fontSize,
        );
        fitTextToWidth(
          homeButtonLabel,
          resultButtonWidth - textConfig.button.textInsetX,
          textConfig.homeButtonLabel.fontSize,
        );
        const buttonOffset = isResult && !onResult && onHome
          ? resultButtonWidth / 2 + textConfig.button.splitGap
          : 0;
        button.position.x = app.renderer.width * textConfig.button.xRatio - buttonOffset;
        buttonLabel.position.copyFrom(button.position);
        homeButton.position.x = app.renderer.width * textConfig.button.xRatio + buttonOffset;
        homeButtonLabel.position.copyFrom(homeButton.position);
        button.clear()
          .roundRect(-buttonWidth / 2, -25, buttonWidth, 50, 25)
          .fill(0xffd791)
          .stroke({ color: 0xffe6bd, width: 2 });
        homeButton.clear()
          .roundRect(-resultButtonWidth / 2, -25, resultButtonWidth, 50, 25)
          .fill(0xffd791)
          .stroke({ color: 0xffe6bd, width: 2 });
        homeButtonLabel.text = "ホームへ";
      }

      layout();
      game.subscribe(drawState);
      app.renderer.on("resize", layout);
      const tick = (ticker) => {
        flakes.forEach((flake) => {
          flake.dot.y += flake.speed * ticker.deltaTime;
          flake.dot.x += Math.sin(flake.dot.y * 0.015 + flake.drift) * 0.04 * ticker.deltaTime;
          if (flake.dot.y > app.renderer.height + 3) {
            flake.dot.y = -3;
          }
        });

        const snapshot = game.getSnapshot();
        if (snapshot.phase === "warming") {
          sandal.setHeat(Math.min(snapshot.elapsedSeconds / snapshot.targetSeconds, 1));
        } else if (snapshot.phase === "presenting") {
          updateScene(snapshot);
          if (snapshot.presentationProgress >= 1) {
            game.completePresentation();
          }
        }
      };
      app.ticker.add(tick);

      const onKeyDown = (event) => {
        if (event.code !== "Space") {
          return;
        }
        event.preventDefault();
        if (event.repeat || spaceHeld) {
          return;
        }

        spaceHeld = true;
        const phase = game.getSnapshot().phase;
        if (phase === "ready") {
          spaceStartedWarming = game.start();
        } else if (phase === "result") {
          handleResultAction();
        }
      };

      const onKeyUp = (event) => {
        if (event.code !== "Space") {
          return;
        }
        event.preventDefault();
        spaceHeld = false;
        if (spaceStartedWarming) {
          spaceStartedWarming = false;
          game.stop();
        }
      };

      const onBlur = () => {
        const releaseWarming = spaceStartedWarming || activePointerId !== null;
        spaceHeld = false;
        spaceStartedWarming = false;
        activePointerId = null;
        if (releaseWarming) {
          game.stop();
        }
      };
      document.addEventListener("keydown", onKeyDown);
      document.addEventListener("keyup", onKeyUp);
      window.addEventListener("blur", onBlur);

      return () => {
        app.renderer.off("resize", layout);
        app.ticker.remove(tick);
        document.removeEventListener("keydown", onKeyDown);
        document.removeEventListener("keyup", onKeyUp);
        window.removeEventListener("blur", onBlur);
      };
    },
  };
}
