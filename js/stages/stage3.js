import { Container, Graphics, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";
import { TEXT_CONFIG } from "../config.js";
import { fitInlineTextToWidth, fitTextToWidth } from "../fitText.js";

const presentationDuration = 900;

function createTarget(previousTarget) {
  if (previousTarget === undefined) {
    return Math.floor(Math.random() * 7) + 2;
  }
  const choice = Math.floor(Math.random() * 6) + 2;
  return choice >= previousTarget ? choice + 1 : choice;
}

function getOutcome(difference) {
  const absoluteDifference = Math.abs(difference);
  if (absoluteDifference <= 0.3) {
    return { type: "lively", remark: "おお、元気に生まれたのう！" };
  }
  if (absoluteDifference <= 1) {
    return { type: "sleepy", remark: "ちと眠そうじゃな" };
  }
  if (difference < 0) {
    return { type: "early", remark: "まだ早かったのう…" };
  }
  return { type: "grown", remark: "育ちすぎじゃ！" };
}

function createGame() {
  let targetSeconds = createTarget();
  let phase = "ready";
  let startedAt;
  let stoppedAt;
  let elapsedSeconds = 0;
  let outcome;
  const listeners = new Set();

  function getSnapshot() {
    const now = Date.now();
    return {
      phase,
      targetSeconds,
      elapsedSeconds: phase === "warming"
        ? (now - startedAt) / 1000
        : elapsedSeconds,
      difference: phase === "presenting" || phase === "result"
        ? elapsedSeconds - targetSeconds
        : 0,
      presentationProgress: phase === "presenting"
        ? Math.min((now - stoppedAt) / presentationDuration, 1)
        : phase === "result"
          ? 1
          : 0,
      outcome,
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
    outcome = getOutcome(elapsedSeconds - targetSeconds);
    phase = "presenting";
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
    outcome = undefined;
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

function createFarmyard(scenery, width, height) {
  scenery.clear()
    .rect(0, 0, width, height).fill(0x9bcce8)
    .circle(width * 0.82, height * 0.16, Math.min(width, height) * 0.07)
    .fill(0xffedb5)
    .rect(0, height * 0.53, width, height * 0.47).fill(0xdce6c7)
    .rect(0, height * 0.72, width, height * 0.28).fill(0xc9d5b5);

  const shedX = width * 0.66;
  const shedY = height * 0.25;
  const shedWidth = width * 0.31;
  const shedHeight = height * 0.30;
  scenery
    .rect(shedX, shedY, shedWidth, shedHeight).fill(0x956445)
    .moveTo(shedX - 10, shedY + 2)
    .lineTo(shedX + shedWidth / 2, shedY - height * 0.11)
    .lineTo(shedX + shedWidth + 10, shedY + 2)
    .closePath().fill(0x684638)
    .rect(shedX + shedWidth * 0.37, shedY + shedHeight * 0.36, shedWidth * 0.28, shedHeight * 0.64)
    .fill(0x543a31)
    .rect(shedX + shedWidth * 0.08, shedY + shedHeight * 0.22, shedWidth * 0.20, shedHeight * 0.25)
    .fill(0xc3b28e);

  const fenceY = height * 0.51;
  const postSpacing = Math.max(34, width * 0.105);
  scenery
    .rect(0, fenceY, width, height * 0.025).fill(0x936b47)
    .rect(0, fenceY + height * 0.11, width, height * 0.025).fill(0x936b47);
  for (let x = 0; x <= width; x += postSpacing) {
    scenery
      .rect(x, fenceY - height * 0.06, Math.max(8, width * 0.025), height * 0.21)
      .fill(0xb1885d);
  }
}

function createGrandfather() {
  const figure = new Container();
  figure.addChild(
    new Graphics()
      .moveTo(-28, 0).lineTo(-23, -57).lineTo(-16, -77)
      .lineTo(16, -77).lineTo(24, -55).lineTo(29, 0)
      .closePath().fill(0x58674d),
    new Graphics()
      .moveTo(-25, -56).lineTo(-34, -35).lineTo(-26, -23)
      .lineTo(-13, -38).lineTo(13, -38).lineTo(26, -23)
      .lineTo(35, -36).lineTo(24, -57).closePath().fill(0x6c795e),
    new Graphics()
      .ellipse(0, -89, 15, 17).fill(0xd8b898)
      .ellipse(-15, -87, 4, 9).fill(0xd8b898)
      .ellipse(15, -87, 4, 9).fill(0xd8b898),
    new Graphics()
      .ellipse(0, -102, 24, 6).fill(0x8c704c)
      .ellipse(0, -107, 12, 8).fill(0x9a7d56),
    new Graphics()
      .circle(-5, -91, 1.5).fill(0x463c34)
      .circle(5, -91, 1.5).fill(0x463c34)
      .moveTo(-4, -80).bezierCurveTo(0, -77, 4, -77, 7, -81)
      .stroke({ color: 0x766052, width: 2, cap: "round" }),
    new Graphics()
      .roundRect(-19, -6, 15, 6, 2).fill(0x493a32)
      .roundRect(5, -6, 15, 6, 2).fill(0x493a32),
  );
  return figure;
}

function createHen() {
  const bird = new Container();
  bird.addChild(
    new Graphics()
      .ellipse(-2, -31, 40, 28).fill(0xf3eee1)
      .ellipse(-9, -27, 24, 15).fill(0xe2d6c3)
      .ellipse(22, -57, 17, 18).fill(0xf3eee1)
      .ellipse(21, -54, 11, 12).fill(0xe2d6c3),
    new Graphics()
      .ellipse(-36, -46, 11, 13).fill(0xf3eee1)
      .ellipse(-43, -37, 10, 9).fill(0xf3eee1)
      .ellipse(-35, -60, 9, 10).fill(0xf3eee1)
      .ellipse(26, -77, 4, 8).fill(0xc84b3f)
      .ellipse(19, -78, 4, 7).fill(0xc84b3f)
      .ellipse(12, -75, 4, 6).fill(0xc84b3f),
    new Graphics()
      .moveTo(35, -57).lineTo(50, -52).lineTo(35, -47)
      .closePath().fill(0xe5a33e)
      .circle(27, -61, 2).fill(0x302b28),
    new Graphics()
      .moveTo(-13, -8).lineTo(-13, 0)
      .moveTo(10, -8).lineTo(10, 0)
      .stroke({ color: 0xc98e39, width: 3, cap: "round" })
      .moveTo(-20, 0).lineTo(-8, 0)
      .moveTo(4, 0).lineTo(16, 0)
      .stroke({ color: 0xc98e39, width: 2, cap: "round" }),
  );
  return bird;
}

function createNest() {
  const nest = new Container();
  nest.addChild(
    new Graphics()
      .ellipse(0, 0, 89, 32).fill(0x9b6736)
      .ellipse(0, -7, 75, 23).fill(0xd1a35a)
      .ellipse(0, -12, 58, 15).fill(0x9c6a37),
  );
  const straw = new Graphics();
  for (let index = 0; index < 19; index += 1) {
    const angle = index * Math.PI / 19;
    const x = Math.cos(angle) * 61;
    const y = Math.sin(angle) * 16 - 8;
    straw
      .moveTo(x - 14, y + 3)
      .lineTo(x + 13, y - 3)
      .stroke({
        color: index % 2 === 0 ? 0xe0b968 : 0xb58242,
        width: 3,
        cap: "round",
      });
  }
  nest.addChild(straw);
  return nest;
}

function createEgg() {
  const egg = new Container();
  const shell = new Graphics()
    .ellipse(0, 0, 27, 36)
    .fill(0xfff4db)
    .ellipse(-8, -13, 7, 12)
    .fill({ color: 0xffffff, alpha: 0.68 });
  const crackLines = new Graphics()
    .moveTo(-18, 12).lineTo(-8, 7).lineTo(-11, 17).lineTo(0, 12)
    .moveTo(18, 9).lineTo(9, 5).lineTo(12, 16).lineTo(2, 12)
    .stroke({ color: 0xb79761, width: 2, cap: "round", join: "round" });
  egg.addChild(shell, crackLines);
  crackLines.visible = false;
  return { container: egg, shell, crackLines };
}

export function createHatchling(sleepy, { includeShellPieces = true } = {}) {
  const chick = new Container();
  const body = new Graphics()
    .ellipse(0, -25, 25, 24).fill(0xffdf72)
    .ellipse(4, -48, 17, 17).fill(0xffe98a)
    .ellipse(-13, -24, 9, 7).fill(0xf5c84f)
    .moveTo(19, -48).lineTo(32, -43).lineTo(19, -39)
    .closePath().fill(0xe89438)
    .ellipse(7, -67, 4, 6).fill(0xffdf72)
    .ellipse(-1, -65, 4, 5).fill(0xffdf72);
  if (sleepy) {
    body
      .moveTo(7, -49).lineTo(12, -47)
      .moveTo(20, -49).lineTo(25, -47)
      .stroke({ color: 0x554331, width: 2, cap: "round" });
  } else {
    body
      .circle(10, -50, 2).fill(0x332c27)
      .circle(22, -50, 2).fill(0x332c27);
  }
  if (includeShellPieces) {
    const shellPieces = new Graphics()
      .moveTo(-33, -2).lineTo(-21, -27).lineTo(-14, -4).closePath().fill(0xf1dfbb)
      .moveTo(17, -4).lineTo(28, -29).lineTo(36, -1).closePath().fill(0xf1dfbb);
    chick.addChild(shellPieces);
  }
  chick.addChild(body);
  return chick;
}

function createAdultChicken() {
  const chicken = new Container();
  chicken.addChild(
    new Graphics()
      .ellipse(0, -33, 41, 31).fill(0xf3eee1)
      .ellipse(26, -68, 20, 21).fill(0xf3eee1)
      .ellipse(23, -64, 13, 13).fill(0xe4d8c4)
      .ellipse(-41, -48, 11, 13).fill(0xf3eee1)
      .ellipse(-48, -39, 10, 9).fill(0xf3eee1)
      .ellipse(-40, -62, 9, 10).fill(0xf3eee1)
      .ellipse(30, -91, 5, 9).fill(0xc84b3f)
      .ellipse(21, -92, 5, 8).fill(0xc84b3f)
      .ellipse(12, -88, 5, 7).fill(0xc84b3f)
      .moveTo(45, -69).lineTo(62, -63).lineTo(45, -57)
      .closePath().fill(0xe5a33e)
      .circle(35, -72, 2.5).fill(0x302b28),
    new Graphics()
      .moveTo(-13, -6).lineTo(-13, 12)
      .moveTo(12, -6).lineTo(12, 12)
      .stroke({ color: 0xc98e39, width: 4, cap: "round" })
      .moveTo(-22, 12).lineTo(-7, 12)
      .moveTo(4, 12).lineTo(20, 12)
      .stroke({ color: 0xc98e39, width: 3, cap: "round" }),
  );
  return chicken;
}

export function createStage3({
  onHome,
  onResult,
  resultActionLabel = "もう一度",
} = {}) {
  const game = createGame();

  return {
    mount(app) {
      const textConfig = TEXT_CONFIG.stage3;
      const scenery = new Graphics();
      const grandfather = createGrandfather();
      const nest = createNest();
      const hen = createHen();
      const eggVisual = createEgg();
      const livelyChick = createHatchling(false);
      const sleepyChick = createHatchling(true);
      const grownChicken = createAdultChicken();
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
      let metrics;
      let promptFontSize;
      let promptMaxWidth;
      let resultTimesFontSize;
      let resultDifferenceFontSize;
      let remarkFontSize;
      let resultTextMaxWidth;
      const enteredAt = Date.now();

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
        nest,
        hen,
        eggVisual.container,
        livelyChick,
        sleepyChick,
        grownChicken,
        grandfather,
        bubble,
        prompt,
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
        metrics = { width, height };
        createFarmyard(scenery, width, height);

        const scale = Math.min(1, width / 430, height / 620);
        grandfather.scale.set(scale);
        grandfather.position.set(width * 0.15, height * 0.72);
        nest.position.set(width * 0.53, height * 0.79);
        hen.scale.set(scale);
        hen.position.set(width * 0.68, height * 0.78);
        eggVisual.container.scale.set(scale);
        eggVisual.container.position.set(width * 0.53, height * 0.735);
        livelyChick.scale.set(scale);
        livelyChick.position.set(width * 0.53, height * 0.755);
        sleepyChick.scale.set(scale);
        sleepyChick.position.set(width * 0.53, height * 0.755);
        grownChicken.scale.set(scale * 0.92);
        grownChicken.position.set(width * 0.53, height * 0.78);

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
          .fill(0xf2e5cb)
          .moveTo(-bubbleWidth / 2 + 28, tailY)
          .lineTo(-bubbleWidth / 2 + 12, tailY + 16)
          .lineTo(-bubbleWidth / 2 + 50, tailY)
          .closePath()
          .fill(0xf2e5cb);
        bubble.position.set(
          width * textConfig.prompt.xRatio,
          height * textConfig.prompt.yRatio,
        );
        prompt.position.copyFrom(bubble.position);
        promptFontSize = Math.min(
          textConfig.prompt.maxFontSize,
          width * textConfig.prompt.widthRatio,
        );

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
          .fill({ color: 0x243349, alpha: 0.89 })
          .stroke({ color: 0x8895a4, alpha: 0.8, width: 1 });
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
        const isWarming = snapshot.phase === "warming";
        const isPresenting = snapshot.phase === "presenting";
        const isResult = snapshot.phase === "result";
        const warmth = isWarming
          ? Math.min(snapshot.elapsedSeconds / snapshot.targetSeconds, 1)
          : 0;
        const wiggle = isWarming
          ? warmth * 0.14 * Math.sin(snapshot.elapsedSeconds * (9 + warmth * 13))
          : 0;
        eggVisual.container.rotation = wiggle;
        eggVisual.container.position.x = metrics.width * 0.53
          + (isWarming ? Math.sin(snapshot.elapsedSeconds * 16) * warmth * 3 : 0);

        const presentation = isPresenting
          ? snapshot.presentationProgress
          : isResult
            ? 1
            : 0;
        const henTargetX = isWarming
          ? metrics.width * 0.54
          : isPresenting || isResult
            ? metrics.width * 0.69
            : metrics.width * 0.68;
        const henTargetY = isWarming
          ? metrics.height * 0.79
          : metrics.height * 0.78 - presentation * metrics.height * 0.035;
        const entrance = Math.min((now - enteredAt) / 550, 1);
        const easedEntrance = entrance * entrance * (3 - 2 * entrance);
        const henStartX = metrics.width * 0.92;
        hen.position.set(
          henStartX + (henTargetX - henStartX) * easedEntrance,
          henTargetY,
        );
        hen.scale.set(
          (isWarming ? 0.82 : 1) * Math.min(1, metrics.width / 430, metrics.height / 620),
          (isWarming ? 0.78 : 1) * Math.min(1, metrics.width / 430, metrics.height / 620),
        );

        const outcomeType = snapshot.outcome?.type;
        const revealResult = isResult || (isPresenting && presentation > 0.38);
        const isHatched = revealResult && (outcomeType === "lively" || outcomeType === "sleepy");
        const isGrown = revealResult && outcomeType === "grown";
        eggVisual.container.visible = !isHatched && !isGrown;
        eggVisual.crackLines.visible = isPresenting && presentation > 0.25 && outcomeType !== "early";
        livelyChick.visible = isHatched && outcomeType === "lively";
        sleepyChick.visible = isHatched && outcomeType === "sleepy";
        grownChicken.visible = isGrown;
        livelyChick.scale.set(Math.min(1, metrics.width / 430, metrics.height / 620) * Math.max(0.25, presentation));
        sleepyChick.scale.set(Math.min(1, metrics.width / 430, metrics.height / 620) * Math.max(0.25, presentation));
        grownChicken.scale.set(Math.min(1, metrics.width / 430, metrics.height / 620) * 0.92 * Math.max(0.25, presentation));

        if (isPresenting && snapshot.presentationProgress >= 1) {
          game.completePresentation();
        }
      }

      function drawState(snapshot) {
        const isReady = snapshot.phase === "ready";
        const isWarming = snapshot.phase === "warming";
        const isPresenting = snapshot.phase === "presenting";
        const isResult = snapshot.phase === "result";
        promptPrefix.text = "";
        promptSeconds.text = isReady ? `${snapshot.targetSeconds}秒` : "";
        promptSuffix.text = isReady
          ? "あたためたら、かえるでな"
          : "もうすぐ生まれるかのう…";
        fitInlineTextToWidth([
          { text: promptPrefix, fontSize: promptFontSize },
          { text: promptSeconds, fontSize: promptFontSize * 1.8 },
          { text: promptSuffix, fontSize: promptFontSize },
        ], promptMaxWidth, textConfig.prompt.secondsGap);
        bubble.visible = isReady || isWarming;
        prompt.visible = bubble.visible;
        buttonLabel.text = isReady
          ? "押し続けて温める"
          : isWarming
            ? "離して結果を見る"
            : isPresenting
              ? "卵がかえるところ…"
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
          remark.text = snapshot.outcome.remark;
          fitTextToWidth(resultTimes, resultTextMaxWidth, resultTimesFontSize);
          fitTextToWidth(resultDifference, resultTextMaxWidth, resultDifferenceFontSize);
          fitTextToWidth(remark, resultTextMaxWidth, remarkFontSize);
        }

        const { width, height } = metrics ?? {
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

      app.stage.addChild(
        scenery,
        nest,
        hen,
        eggVisual.container,
        livelyChick,
        sleepyChick,
        grownChicken,
        grandfather,
        bubble,
        prompt,
        resultPanel,
        resultTimes,
        resultDifference,
        remark,
        button,
        buttonLabel,
        homeButton,
        homeLabel,
      );

      layout();
      game.subscribe(drawState);
      app.renderer.on("resize", layout);
      const tick = () => updateScene(game.getSnapshot(), Date.now());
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