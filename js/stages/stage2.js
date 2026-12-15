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
    return "完璧や！うちで働かへん？";
  }
  if (absoluteDifference <= 1) {
    return "まあ悪ないで。食べれる食べれる";
  }
  return difference < 0
    ? "生焼けや〜ん。お腹こわすで！"
    : "焦げ焦げやんけ！煙出とるがな！";
}

function createGame() {
  let targetSeconds = createTarget();
  let phase = "ready";
  let startedAt;
  let stoppedAt;
  let elapsedSeconds = 0;
  let remark = "";
  const listeners = new Set();

  function getSnapshot() {
    const now = Date.now();
    return {
      phase,
      targetSeconds,
      elapsedSeconds: phase === "warming" ? (now - startedAt) / 1000 : elapsedSeconds,
      difference: phase === "presenting" || phase === "result"
        ? elapsedSeconds - targetSeconds
        : 0,
      flipProgress: phase === "warming"
        ? Math.min((now - startedAt) / 420, 1)
        : phase === "presenting" || phase === "result"
          ? 1
          : 0,
      presentationProgress: phase === "presenting"
        ? Math.min((now - stoppedAt) / 700, 1)
        : phase === "result"
          ? 1
          : 0,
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
    stoppedAt = Date.now();
    elapsedSeconds = (stoppedAt - startedAt) / 1000;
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
    stoppedAt = undefined;
    elapsedSeconds = 0;
    remark = "";
    notify();
    return true;
  }

  function subscribe(listener) {
    listeners.add(listener);
    listener(getSnapshot());
  }

  return { start, stop, completePresentation, reset, getSnapshot, subscribe };
}

function createText(text, style) {
  const display = new Text({ text, style });
  display.anchor.set(TEXT_CONFIG.centerAnchor);
  return display;
}

function createShop(scenery, width, height) {
  scenery.clear()
    .rect(0, 0, width, height).fill(0x65443a)
    .rect(0, 0, width, height * 0.44).fill(0x795044)
    .rect(0, height * 0.34, width, 4).fill(0xa97954)
    .rect(0, height * 0.44, width, 6).fill(0x342a2b)
    .rect(0, height * 0.45, width, height * 0.40).fill(0x282b2c)
    .rect(0, height * 0.45, width, 5).fill(0x9b8064)
    .rect(0, height * 0.85, width, height * 0.15).fill(0x574139)
    .rect(0, height * 0.85, width, 6).fill(0xb27b51);

  const tileWidth = Math.max(34, width * 0.12);
  for (let x = 0; x < width; x += tileWidth) {
    scenery
      .rect(x, height * 0.08, tileWidth - 3, height * 0.22)
      .fill(Math.floor(x / tileWidth) % 2 ? 0x855847 : 0x91634e)
      .stroke({ color: 0x593d35, width: 2 });
  }
}

function createWaitress() {
  const figure = new Container();
  figure.addChild(
    new Graphics()
      .moveTo(-32, 0).lineTo(-27, -58).lineTo(-17, -78)
      .lineTo(17, -78).lineTo(27, -58).lineTo(32, 0)
      .closePath().fill(0x483a39),
    new Graphics()
      .moveTo(-26, -55).lineTo(-38, -40).lineTo(-29, -21)
      .lineTo(-13, -32).lineTo(13, -32).lineTo(29, -21)
      .lineTo(38, -40).lineTo(26, -55).closePath().fill(0xd87658),
    new Graphics()
      .moveTo(-16, -50).lineTo(16, -50).lineTo(12, -9)
      .lineTo(-12, -9).closePath().fill(0xf0d9b7),
    new Graphics().ellipse(0, -86, 15, 17).fill(0xf0c69d),
    new Graphics()
      .ellipse(0, -100, 19, 9).fill(0x322a2c)
      .ellipse(-15, -85, 5, 13).fill(0x322a2c)
      .ellipse(15, -85, 5, 13).fill(0x322a2c),
  );
  return figure;
}

export function createOkonomiyaki() {
  const food = new Container();
  const shadow = new Graphics()
    .ellipse(2, 9, 93, 87)
    .fill({ color: 0x211c18, alpha: 0.2 });
  const rawFace = new Graphics();
  const cookedFace = new Graphics();
  const rawIngredients = new Graphics();
  const cookedMottles = new Graphics();
  const burntFace = new Graphics();
  const burntMottles = new Graphics();
  const toppings = new Graphics();

  function drawWavyLayer(graphics, radiusX, radiusY, color) {
    graphics.clear()
      .moveTo(0, -radiusY)
      .bezierCurveTo(radiusX * 0.42, -radiusY * 1.04, radiusX * 0.83, -radiusY * 0.88, radiusX * 0.94, -radiusY * 0.50)
      .bezierCurveTo(radiusX * 1.06, -radiusY * 0.16, radiusX * 0.97, radiusY * 0.20, radiusX * 0.85, radiusY * 0.57)
      .bezierCurveTo(radiusX * 0.73, radiusY * 0.94, radiusX * 0.34, radiusY * 1.02, 0, radiusY)
      .bezierCurveTo(-radiusX * 0.42, radiusY * 1.06, -radiusX * 0.81, radiusY * 0.83, -radiusX * 0.93, radiusY * 0.46)
      .bezierCurveTo(-radiusX * 1.05, radiusY * 0.10, -radiusX * 0.97, -radiusY * 0.20, -radiusX * 0.86, -radiusY * 0.56)
      .bezierCurveTo(-radiusX * 0.74, -radiusY * 0.94, -radiusX * 0.36, -radiusY * 1.01, 0, -radiusY)
      .closePath()
      .fill(color);
  }

  drawWavyLayer(rawFace, 94, 88, 0xf3dfa8);
  drawWavyLayer(cookedFace, 94, 88, 0xd98a45);
  drawWavyLayer(burntFace, 94, 88, 0x2a1a12);

  const cabbage = [
    [-61, -43, 14, 22], [-31, -57, 20, -8], [5, -58, 12, 24],
    [42, -50, 20, 10], [66, -28, 10, 23], [-70, -9, 20, 8],
    [-43, -19, 12, 24], [-8, -31, 23, 10], [28, -24, 16, -12],
    [54, -3, 21, 12], [-57, 23, 22, -9], [-23, 8, 11, 23],
    [12, 4, 22, -8], [42, 23, 11, 21], [-34, 48, 20, -7],
    [4, 50, 15, -16], [64, 40, 10, -19], [-73, 43, 13, -17],
  ];
  cabbage.forEach(([x, y, dx, dy], index) => {
    rawIngredients
      .moveTo(x, y)
      .lineTo(x + dx, y + dy)
      .stroke({
        color: index % 2 === 0 ? 0x53813f : 0x71964c,
        width: 4,
        cap: "round",
      });
  });

  const pork = [
    [-47, -38, 12, -5], [-8, -47, 15, 5], [35, -34, 13, -6],
    [57, -1, 13, 5], [19, -4, 15, -6], [-28, 13, 12, 5],
    [-58, 41, 14, -5], [-2, 38, 15, -6], [45, 50, 13, -5],
  ];
  pork.forEach(([x, y, dx, dy], index) => {
    rawIngredients
      .moveTo(x, y)
      .lineTo(x + dx, y + dy)
      .stroke({
        color: index % 2 === 0 ? 0xe9a1a1 : 0xf1b7ad,
        width: 6,
        cap: "round",
      });
  });

  [
    [-50, -9], [-18, -64], [24, -48], [58, -37], [70, 12],
    [30, 37], [-11, 57], [-48, 30], [-69, 1], [4, 17],
    [43, 5], [-34, -48], [13, -20], [-4, -2],
  ].forEach(([x, y], index) => {
    rawIngredients.circle(x, y, index % 3 === 0 ? 3 : 2.4)
      .fill(index % 2 === 0 ? 0xc84b48 : 0xd85b51);
  });

  [
    [-61, -48, 12, 8], [-32, -60, 9, 6], [7, -56, 13, 8],
    [48, -44, 11, 9], [70, -11, 7, 12], [53, 24, 13, 8],
    [18, 54, 11, 7], [-22, 59, 13, 8], [-58, 38, 12, 9],
    [-73, 5, 7, 11], [-37, 18, 10, 7], [-4, -19, 12, 8],
    [31, 1, 12, 7], [5, 31, 8, 6],
  ].forEach(([x, y, radiusX, radiusY], index) => {
    cookedMottles
      .ellipse(x, y, radiusX, radiusY)
      .fill(index % 4 === 0 ? 0xe8a454 : 0x9a4a22);
  });

  [
    [-61, -48, 12, 8], [-29, -57, 10, 7], [10, -55, 14, 8],
    [48, -42, 12, 9], [68, -8, 9, 12], [51, 24, 14, 9],
    [15, 54, 12, 8], [-25, 57, 14, 8], [-60, 38, 12, 9],
    [-72, 4, 8, 12], [-36, 16, 11, 8], [-2, -19, 13, 9],
    [30, 0, 13, 8],
  ].forEach(([x, y, radiusX, radiusY]) => {
    burntMottles
      .ellipse(x, y, radiusX, radiusY)
      .fill({ color: 0x160f0c, alpha: 0.82 });
  });

  drawWavyLayer(toppings, 76, 57, 0x621c16);
  toppings
    .moveTo(-72, -28)
    .bezierCurveTo(-44, -43, -10, -14, 72, -30)
    .bezierCurveTo(54, -10, 14, -20, -72, -8)
    .bezierCurveTo(-48, 12, 20, -7, 72, 8)
    .bezierCurveTo(44, 30, -12, 14, -68, 30)
    .stroke({ color: 0xfbe8a6, width: 7, cap: "round", join: "round" });

  for (let index = 0; index < 58; index += 1) {
    const x = ((index * 47) % 145) - 72;
    const y = ((index * 31) % 61) - 30;
    const color = index % 2 === 0 ? 0x2f6b3a : 0x6e9b3c;
    toppings.rect(x, y, 3 + (index % 2), 4).fill(color);
  }

  for (let index = 0; index < 15; index += 1) {
    const x = ((index * 29) % 48) - 24;
    const y = -8 + (index % 5) * 4;
    const lean = index % 2 === 0 ? 8 : -7;
    toppings
      .moveTo(x, y)
      .lineTo(x + lean, y - 15 - (index % 3) * 3)
      .stroke({
        color: index % 2 === 0 ? 0xf3b990 : 0xe8926a,
        width: 3,
        cap: "round",
      });
  }

  toppings
    .moveTo(-64, -28).bezierCurveTo(-55, -34, -46, -32, -39, -28)
    .moveTo(20, -34).bezierCurveTo(29, -38, 38, -35, 44, -30)
    .moveTo(-4, 24).bezierCurveTo(5, 20, 11, 22, 16, 26)
    .stroke({ color: 0xffffff, alpha: 0.82, width: 3, cap: "round" });

  food.addChild(
    shadow,
    rawFace,
    rawIngredients,
    cookedFace,
    cookedMottles,
    burntFace,
    burntMottles,
    toppings,
  );
  cookedFace.visible = false;
  cookedMottles.visible = false;
  burntFace.visible = false;
  burntMottles.visible = false;
  toppings.visible = false;
  return {
    container: food,
    setFace(face, heat, squash) {
      rawFace.visible = face === "raw";
      rawIngredients.visible = face === "raw";
      cookedFace.visible = face === "cooked" || face === "finished";
      cookedMottles.visible = cookedFace.visible;
      cookedMottles.alpha = Math.max(0.18, heat);
      burntFace.visible = face === "burnt";
      burntMottles.visible = face === "burnt";
      toppings.visible = face === "finished";
      food.scale.y = squash;
    },
  };
}

function createSpatula() {
  const spatula = new Container();
  const blade = new Graphics()
    .moveTo(-106, -32).lineTo(-82, -40).lineTo(-7, -30)
    .lineTo(0, -18).lineTo(0, 18).lineTo(-7, 30)
    .lineTo(-82, 40).lineTo(-106, 32).closePath().fill(0xe6e6e6);
  const bladeLeft = new Graphics()
    .moveTo(-106, -32).lineTo(-82, -40).lineTo(-56, -34)
    .lineTo(-54, 0).lineTo(-106, 0).closePath().fill(0xd2d2d2);
  const bladeRight = new Graphics()
    .moveTo(-56, -34).lineTo(-7, -30).lineTo(0, -18)
    .lineTo(0, 18).lineTo(-7, 30).lineTo(-56, 34)
    .lineTo(-54, 0).closePath().fill(0xd2d2d2);
  const connector = new Graphics().rect(-8, -7, 17, 14).fill(0xc4c4c4);
  const handle = new Graphics()
    .roundRect(5, -6, 148, 12, 6)
    .fill(0x6b3a12)
    .circle(142, 0, 3)
    .fill(0x8a5a30);
  spatula.addChild(
    handle,
    blade,
    bladeLeft,
    bladeRight,
    connector,
  );
  return spatula;
}

export function createStage2({
  onHome,
  onResult,
  resultActionLabel = "もう一度",
} = {}) {
  const game = createGame();

  return {
    mount(app) {
      const textConfig = TEXT_CONFIG.stage2;
      const scenery = new Graphics();
      const waitress = createWaitress();
      const bubble = new Graphics();
      const prompt = new Container();
      const promptStyle = {
        fill: textConfig.prompt.color,
        fontFamily: textConfig.prompt.fontFamily,
        fontSize: textConfig.prompt.fontSize,
        fontWeight: textConfig.prompt.fontWeight,
      };
      const promptPrefix = createText("", { ...promptStyle });
      const promptSeconds = createText("", { ...promptStyle });
      const promptSuffix = createText("", { ...promptStyle });
      prompt.addChild(promptPrefix, promptSeconds, promptSuffix);
      const food = createOkonomiyaki();
      const steam = new Graphics();
      const spatula = createSpatula();
      const resultPanel = new Graphics();
      const resultTimes = createText("", {
        fill: textConfig.resultTimes.color,
        fontFamily: textConfig.resultTimes.fontFamily,
        fontSize: textConfig.resultTimes.fontSize,
      });
      const resultDifference = createText("", {
        fill: textConfig.resultDifference.color,
        fontFamily: textConfig.resultDifference.fontFamily,
        fontSize: textConfig.resultDifference.fontSize,
      });
      const remark = createText("", {
        fill: textConfig.remark.color,
        fontFamily: textConfig.remark.fontFamily,
        fontSize: textConfig.remark.fontSize,
        fontWeight: textConfig.remark.fontWeight,
      });
      const button = new Graphics();
      const buttonLabel = createText("", {
        fill: textConfig.buttonLabel.color,
        fontFamily: textConfig.buttonLabel.fontFamily,
        fontSize: textConfig.buttonLabel.fontSize,
        fontWeight: textConfig.buttonLabel.fontWeight,
      });
      const homeButton = new Graphics();
      const homeLabel = createText("ホームへ", {
        fill: textConfig.homeButtonLabel.color,
        fontFamily: textConfig.homeButtonLabel.fontFamily,
        fontSize: textConfig.homeButtonLabel.fontSize,
        fontWeight: textConfig.homeButtonLabel.fontWeight,
      });
      let activePointerId = null;
      let spaceHeld = false;
      let spaceStarted = false;
      let resultSubmitted = false;
      let waitressArrived = false;
      let layoutMetrics;
      let promptFontSize;
      let promptMaxWidth;
      let resultTimesFontSize;
      let resultDifferenceFontSize;
      let remarkFontSize;
      let resultTextMaxWidth;
      const enteredAt = Date.now();
      const waitressEntryDuration = 650;
      const waitressBounceDuration = 450;
      const baseFoodScale = { x: 1, y: 1 };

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
      homeButton.eventMode = "static";
      homeButton.cursor = "pointer";
      homeButton.on("pointerdown", () => {
        if (!onResult && game.getSnapshot().phase === "result") {
          onHome?.();
        }
      });

      app.stage.addChild(
        scenery,
        waitress,
        bubble,
        prompt,
        spatula,
        food.container,
        steam,
        resultPanel,
        resultTimes,
        resultDifference,
        remark,
        button,
        buttonLabel,
        homeButton,
        homeLabel,
      );

      function layout() {
        const { width, height } = app.renderer;
        layoutMetrics = { width, height };
        createShop(scenery, width, height);
        const scale = Math.min(1, width / 420, height / 620);
        waitress.scale.set(scale);
        waitress.position.set(width * -0.12, height * 0.55);
        const bubbleWidth = Math.min(
          width - 26,
          width * textConfig.prompt.bubbleWidthRatio,
          textConfig.prompt.bubbleMaxWidth,
        );
        promptMaxWidth = bubbleWidth - textConfig.prompt.textInsetX;
        const bubbleHeight = textConfig.prompt.bubbleHeight;
        const tailY = bubbleHeight / 2 - 2;
        bubble.clear()
          .roundRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 12)
          .fill(0xf2e4c9)
          .moveTo(-bubbleWidth / 2 + 25, tailY)
          .lineTo(-bubbleWidth / 2 + 10, tailY + 14)
          .lineTo(-bubbleWidth / 2 + 48, tailY)
          .closePath()
          .fill(0xf2e4c9);
        bubble.position.set(
          width * textConfig.prompt.xRatio,
          height * textConfig.prompt.yRatio,
        );
        prompt.position.copyFrom(bubble.position);
        promptFontSize = Math.min(
          textConfig.prompt.maxFontSize,
          width * textConfig.prompt.widthRatio,
        );
        food.container.position.set(width * 0.54, height * 0.64);
        baseFoodScale.x = scale;
        baseFoodScale.y = scale;
        food.container.scale.set(scale);
        steam.position.copyFrom(food.container.position);
        steam.scale.set(scale);
        spatula.scale.set(scale);
        spatula.position.set(width + 110 * scale, height * 0.64 + 12 * scale);
        spatula.visible = false;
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
          .fill({ color: 0x17243a, alpha: 0.88 })
          .stroke({ color: 0x8c8278, alpha: 0.8, width: 1 });
        resultPanel.position.set(width / 2, resultPanelY);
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
        drawState(game.getSnapshot());
      }

      function updateScene(snapshot, now) {
        const isReady = snapshot.phase === "ready";
        const isWarming = snapshot.phase === "warming";
        const isPresenting = snapshot.phase === "presenting";
        const heat = snapshot.phase === "ready"
          ? 0
          : Math.min(snapshot.elapsedSeconds / snapshot.targetSeconds, 1);
        let face = "raw";
        let flip = 0;
        if (isWarming) {
          flip = snapshot.flipProgress;
          face = flip < 0.5 ? "raw" : "cooked";
        } else if (isPresenting) {
          flip = snapshot.presentationProgress;
          if (flip >= 0.5) {
            face = snapshot.difference < -1
              ? "raw"
              : snapshot.difference > 1
                ? "burnt"
                : "finished";
          } else {
            face = "cooked";
          }
        } else if (snapshot.phase === "result") {
          face = snapshot.difference < -1
            ? "raw"
            : snapshot.difference > 1
              ? "burnt"
              : "finished";
        }

        const flipScale = isWarming || isPresenting
          ? Math.max(0.08, Math.abs(Math.cos(flip * Math.PI)))
          : 1;
        food.setFace(face, heat, baseFoodScale.y * flipScale);
        food.container.scale.x = baseFoodScale.x;

        const isBurnt = (isPresenting || snapshot.phase === "result")
          && snapshot.difference > 1;
        steam.clear();
        const steamCount = isWarming || isPresenting
          ? 1 + Math.round(heat * 4)
          : 2;
        const visibleSteamCount = isBurnt ? 5 : steamCount;
        for (let index = 0; index < visibleSteamCount; index += 1) {
          const x = (index - (visibleSteamCount - 1) / 2) * 18;
          const sway = Math.sin(now / 580 + index * 1.4) * (4 + heat * 8);
          const rise = 55 + heat * 18;
          steam
            .moveTo(x, -45)
            .bezierCurveTo(x - 8 + sway, -62, x + 10 - sway, -rise, x + sway, -rise - 18)
            .stroke({
              color: isBurnt ? 0x554b44 : 0xffead1,
              alpha: isBurnt ? 0.82 : 0.28 + heat * 0.55,
              width: isBurnt ? 6 : 3 + heat * 1.5,
              cap: "round",
            });
        }

        const isFlipping = isWarming || isPresenting;
        const flipProgress = isWarming
          ? snapshot.flipProgress
          : snapshot.presentationProgress;
        if (isFlipping && flipProgress < 1) {
          const approach = flipProgress < 0.32
            ? flipProgress / 0.32
            : flipProgress > 0.68
              ? (1 - flipProgress) / 0.32
              : 1;
          const easedApproach = approach * approach * (3 - 2 * approach);
          const startX = layoutMetrics.width + 110 * baseFoodScale.x;
          const targetX = layoutMetrics.width * 0.54 + 55 * baseFoodScale.x;
          const lift = Math.sin(flipProgress * Math.PI) * 24 * baseFoodScale.x;
          spatula.position.set(
            startX + (targetX - startX) * easedApproach,
            layoutMetrics.height * 0.64 + 12 * baseFoodScale.x - lift,
          );
          spatula.rotation = -Math.sin(flipProgress * Math.PI) * 0.1;
          spatula.visible = true;
        } else {
          spatula.visible = false;
          spatula.rotation = 0;
        }

        const entranceElapsed = now - enteredAt;
        const entrance = Math.min(entranceElapsed / waitressEntryDuration, 1);
        const easedEntrance = 1 - (1 - entrance) ** 3;
        const bounceElapsed = Math.max(entranceElapsed - waitressEntryDuration, 0);
        const bounce = Math.sin(bounceElapsed / 70) * Math.exp(-bounceElapsed / 220);
        waitressArrived = entranceElapsed
          >= waitressEntryDuration + waitressBounceDuration;
        waitress.position.set(
          layoutMetrics.width * (-0.12 + 0.25 * easedEntrance + 0.018 * bounce),
          layoutMetrics.height * 0.55 - bounce * layoutMetrics.height * 0.012,
        );
        bubble.visible = waitressArrived && (isReady || isWarming);
        prompt.visible = bubble.visible;

        if (isPresenting && snapshot.presentationProgress >= 1) {
          game.completePresentation();
        }
      }

      function drawState(snapshot) {
        const isReady = snapshot.phase === "ready";
        const isWarming = snapshot.phase === "warming";
        const isPresenting = snapshot.phase === "presenting";
        const isResult = snapshot.phase === "result";
        promptPrefix.text = isReady ? "ひっくり返したら" : "";
        promptSeconds.text = isReady ? `${snapshot.targetSeconds}秒` : "";
        promptSuffix.text = isReady ? "焼きや〜" : "じっくり焼いてや〜";
        fitInlineTextToWidth([
          { text: promptPrefix, fontSize: promptFontSize },
          { text: promptSeconds, fontSize: promptFontSize * 1.8 },
          { text: promptSuffix, fontSize: promptFontSize },
        ], promptMaxWidth, textConfig.prompt.secondsGap);
        bubble.visible = waitressArrived && (isReady || isWarming);
        prompt.visible = bubble.visible;
        buttonLabel.text = isReady
          ? "押してひっくり返す"
          : isWarming
            ? "離して仕上げる"
            : isPresenting
              ? "焼き上げ中…"
              : onResult
                ? resultActionLabel
                : "もう一度";
        homeButton.visible = isResult && !onResult && Boolean(onHome);
        homeLabel.visible = homeButton.visible;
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
        const { width, height } = layoutMetrics ?? {
          width: app.renderer.width,
          height: app.renderer.height,
        };
        const split = isResult && !onResult && onHome;
        const compactWidth = Math.min(144, (width - 36) / 2);
        const buttonWidth = isResult && split
          ? compactWidth
          : Math.min(264, width - 32);
        fitTextToWidth(
          buttonLabel,
          buttonWidth - textConfig.button.textInsetX,
          textConfig.buttonLabel.fontSize,
        );
        fitTextToWidth(
          homeLabel,
          compactWidth - textConfig.button.textInsetX,
          textConfig.homeButtonLabel.fontSize,
        );
        const offset = split ? compactWidth / 2 + textConfig.button.splitGap : 0;
        button.position.set(
          width * textConfig.button.xRatio - offset,
          height - textConfig.button.yOffset,
        );
        buttonLabel.position.copyFrom(button.position);
        homeButton.position.set(
          width * textConfig.button.xRatio + offset,
          height - textConfig.button.yOffset,
        );
        homeLabel.position.copyFrom(homeButton.position);
        button.clear()
          .roundRect(-buttonWidth / 2, -25, buttonWidth, 50, 25)
          .fill(0xffd791)
          .stroke({ color: 0xffe6bd, width: 2 });
        homeButton.clear()
          .roundRect(-compactWidth / 2, -25, compactWidth, 50, 25)
          .fill(0xffd791)
          .stroke({ color: 0xffe6bd, width: 2 });
      }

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
          spaceStarted = game.start();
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
        if (spaceStarted) {
          spaceStarted = false;
          game.stop();
        }
      };

      const onBlur = () => {
        const shouldStop = spaceStarted || activePointerId !== null;
        spaceHeld = false;
        spaceStarted = false;
        activePointerId = null;
        if (shouldStop) {
          game.stop();
        }
      };

      layout();
      game.subscribe(drawState);
      app.renderer.on("resize", layout);
      const tick = () => {
        const snapshot = game.getSnapshot();
        updateScene(snapshot, Date.now());
      };
      app.ticker.add(tick);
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
