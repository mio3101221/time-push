import { Container, Graphics, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";
import { TEXT_CONFIG } from "../config.js";
import { fitTextToWidth } from "../fitText.js";

const presentationDuration = 1100;

function createTarget() {
  return Math.floor(Math.random() * 5) + 3;
}

function getOutcome(difference) {
  const absoluteDifference = Math.abs(difference);
  if (absoluteDifference <= 0.3) {
    return { type: "great", remark: "最高の乾杯！" };
  }
  if (absoluteDifference <= 1) {
    return { type: "good", remark: "いい挨拶でした！さすが部長！" };
  }
  if (difference < 0) {
    return { type: "early", remark: "挨拶、結構あっさりやっちゃうんすね" };
  }
  return { type: "late", remark: "部長、ビールぬるいっす…" };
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
    targetSeconds = createTarget();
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

function createRoom(scenery, width, height) {
  scenery.clear()
    .rect(0, 0, width, height).fill(0x5b3e34)
    .rect(0, 0, width, height * 0.60).fill(0x80604d)
    .rect(0, height * 0.60, width, height * 0.40).fill(0xcbb68e);

  const beamY = height * 0.13;
  scenery.rect(0, beamY, width, height * 0.018).fill(0x55382e);
  for (let index = 0; index < 5; index += 1) {
    const x = width * index / 4;
    scenery
      .rect(x, height * 0.02, Math.max(width * 0.012, 4), height * 0.57)
      .fill({ color: 0x684938, alpha: 0.52 });
  }

  for (let index = 0; index < 4; index += 1) {
    const y = height * (0.66 + index * 0.075);
    scenery
      .moveTo(0, y)
      .lineTo(width, y)
      .stroke({ color: 0x9f8968, alpha: 0.56, width: 2 });
  }

  const tableY = height * 0.62;
  scenery
    .moveTo(width * 0.03, tableY)
    .lineTo(width * 0.97, tableY)
    .lineTo(width, height * 0.77)
    .lineTo(0, height * 0.77)
    .closePath()
    .fill(0x8e4e31)
    .moveTo(width * 0.03, tableY)
    .lineTo(width * 0.97, tableY)
    .lineTo(width, height * 0.77)
    .lineTo(0, height * 0.77)
    .closePath()
    .stroke({ color: 0x573426, width: 4 });
  scenery
    .rect(width * 0.11, height * 0.77, width * 0.055, height * 0.14)
    .fill(0x603a2b)
    .rect(width * 0.83, height * 0.77, width * 0.055, height * 0.14)
    .fill(0x603a2b);

}

function createMug() {
  const mug = new Container();
  const beer = new Graphics();
  const foam = new Graphics();
  const glass = new Graphics()
    .roundRect(-19, -31, 38, 64, 6)
    .fill({ color: 0xffffff, alpha: 0.12 })
    .stroke({ color: 0xfff1d0, alpha: 0.88, width: 3 })
    .moveTo(19, -20)
    .bezierCurveTo(39, -22, 39, 19, 19, 19)
    .stroke({ color: 0xfff1d0, alpha: 0.88, width: 5 });
  mug.addChild(beer, foam, glass);

  function setFill(progress) {
    const remaining = Math.max(0, 1 - progress);
    const fillTop = 25 - remaining * 43;
    beer.clear()
      .rect(-15, fillTop, 30, 34 - fillTop)
      .fill(0xe4a52e);
    foam.clear();
    if (remaining > 0.04) {
      const foamY = fillTop - 2;
      foam
        .ellipse(0, foamY, 14, Math.max(2, 6 * remaining))
        .fill(0xfff3cf);
      for (let index = 0; index < 5; index += 1) {
        const x = -10 + index * 5;
        const bubbleY = foamY - (index % 2) * 4;
        foam.circle(x, bubbleY, 2.2 * remaining).fill(0xfff8e7);
      }
    }
  }

  setFill(0);
  return { container: mug, setFill };
}

function createGuest() {
  const guest = new Container();
  const body = new Graphics()
    .moveTo(-28, 17).lineTo(-25, -12).lineTo(-17, -25)
    .lineTo(17, -25).lineTo(25, -12).lineTo(28, 17)
    .closePath().fill(0x3e5960);
  const face = new Graphics()
    .ellipse(0, -42, 17, 20).fill(0xf0c69d);
  const hair = new Graphics()
    .ellipse(0, -54, 18, 8).fill(0x332a28)
    .ellipse(-15, -47, 5, 9).fill(0x332a28)
    .ellipse(15, -47, 5, 9).fill(0x332a28);
  const eyes = new Graphics()
    .circle(-6, -44, 1.8).fill(0x342824)
    .circle(6, -44, 1.8).fill(0x342824);
  const mouth = new Graphics();
  const mugVisual = createMug();
  mugVisual.container.scale.set(0.42);
  mugVisual.container.position.set(24, 5);
  guest.addChild(body, face, hair, eyes, mouth, mugVisual.container);

  function setMood(progress, mood, foamProgress = progress) {
    mouth.clear();
    if (mood === "tired") {
      eyes.clear()
        .moveTo(-9, -44).lineTo(-3, -42)
        .moveTo(3, -42).lineTo(9, -44)
        .stroke({ color: 0x342824, width: 2.5, cap: "round" });
      mouth
        .ellipse(0, -33, 5, 4)
        .fill(0x6a3730);
    } else {
      eyes.clear()
        .circle(-6, -44, 1.8).fill(0x342824)
        .circle(6, -44, 1.8).fill(0x342824);
      const smile = Math.max(0, Math.min(1, progress));
      if (smile > 0.28 || mood === "great" || mood === "good") {
        const curve = mood === "great" ? 9 : 5 + smile * 4;
        mouth
          .moveTo(-8, -35)
          .bezierCurveTo(-4, -35 + curve, 4, -35 + curve, 8, -35)
          .stroke({ color: 0x8c4239, width: 2.6, cap: "round" });
      } else {
        mouth
          .moveTo(-5, -35).lineTo(5, -35)
          .stroke({ color: 0x8c4239, width: 2.2, cap: "round" });
      }
    }
    mugVisual.setFill(foamProgress);
  }

  return { container: guest, setMood, mug: mugVisual.container };
}

function createManager() {
  const manager = new Container();
  const body = new Graphics()
    .moveTo(-25, 30).lineTo(-21, -28).lineTo(-15, -42)
    .lineTo(15, -42).lineTo(21, -28).lineTo(25, 30)
    .closePath().fill(0x384b67)
    .moveTo(-11, -40).lineTo(0, -19).lineTo(11, -40)
    .closePath().fill(0xf2eee6);
  const face = new Graphics()
    .ellipse(0, -59, 16, 19).fill(0xf0c69d)
    .circle(-5, -60, 1.8).fill(0x302722)
    .circle(5, -60, 1.8).fill(0x302722)
    .moveTo(-5, -51).bezierCurveTo(-2, -48, 2, -48, 5, -51)
    .stroke({ color: 0x8c4239, width: 2, cap: "round" });
  const arm = new Container();
  arm.addChild(
    new Graphics()
      .moveTo(14, -34).lineTo(29, -28).lineTo(34, -9)
      .lineTo(24, -4).lineTo(13, -20).closePath().fill(0x384b67),
  );
  const mugVisual = createMug();
  mugVisual.container.scale.set(0.5);
  mugVisual.container.position.set(33, -18);
  arm.addChild(mugVisual.container);
  manager.addChild(body, face, arm);

  function setPose(progress, celebrating) {
    arm.rotation = -Math.min(progress, 1) * (celebrating ? 1.1 : 0.78);
    mugVisual.container.rotation = celebrating ? -0.25 : 0;
    mugVisual.setFill(0);
  }

  return { container: manager, setPose };
}

function drawTableDetails(details, width, height) {
  details.clear();
  [
    0.12, 0.31, 0.50, 0.69,
  ].forEach((x, index) => {
    const centerX = width * x;
    const centerY = height * (0.67 + (index % 2) * 0.025);
    details
      .ellipse(centerX, centerY, width * 0.055, height * 0.018)
      .fill(0xf0e3c7)
      .ellipse(centerX, centerY, width * 0.044, height * 0.012)
      .fill(0xfff8e9);
  });
}

export function createStage4({
  onHome,
  onResult,
  resultActionLabel = "もう一度",
} = {}) {
  const game = createGame();

  return {
    mount(app) {
      const textConfig = TEXT_CONFIG.stage4;
      const scenery = new Graphics();
      const audience = Array.from({ length: 6 }, () => createGuest());
      const manager = createManager();
      const tableDetails = new Graphics();
      const foregroundMug = createMug();
      const promptBubble = new Graphics();
      const prompt = createText("", {
        fill: textConfig.prompt.color,
        fontFamily: textConfig.prompt.fontFamily,
        fontSize: textConfig.prompt.fontSize,
        fontWeight: "700",
        align: "center",
        lineHeight: textConfig.prompt.lineHeight,
      });
      const toast = createText("それでは、かんぱーい！", {
        fill: textConfig.toast.color,
        fontFamily: textConfig.toast.fontFamily,
        fontSize: textConfig.toast.fontSize,
        fontWeight: "700",
        dropShadow: {
          color: 0x4a271d,
          blur: textConfig.toast.shadowBlur,
          distance: textConfig.toast.shadowDistance,
        },
      });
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
      let layoutMetrics;
      let promptFontSize;
      let promptMaxWidth;
      let resultTextMaxWidth;
      let resultTimesFontSize;
      let resultDifferenceFontSize;
      let remarkFontSize;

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

      function layout() {
        const { width, height } = app.renderer;
        layoutMetrics = { width, height };
        createRoom(scenery, width, height);

        const roomScale = Math.min(1, width / 390, height / 580);
        const audienceX = [0.08, 0.24, 0.39, 0.61, 0.76, 0.92];
        audience.forEach((guest, index) => {
          const size = index === 0 || index === 5 ? 0.82 : 0.94;
          guest.container.scale.set(roomScale * size);
          guest.container.position.set(width * audienceX[index], height * 0.55);
        });
        manager.container.scale.set(roomScale * 1.22);
        manager.container.position.set(width * 0.5, height * 0.53);
        drawTableDetails(tableDetails, width, height);
        foregroundMug.container.scale.set(roomScale * 1.2);
        foregroundMug.container.position.set(width * 0.82, height * 0.74);

        const bubbleWidth = Math.min(
          width - 24,
          width * textConfig.prompt.bubbleWidthRatio,
          textConfig.prompt.bubbleMaxWidth,
        );
        const bubbleHeight = textConfig.prompt.bubbleHeight;
        promptMaxWidth = bubbleWidth - textConfig.prompt.textInsetX;
        promptBubble.clear()
          .roundRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 12)
          .fill(0xf2e5cb)
          .moveTo(-16, bubbleHeight / 2 - 2)
          .lineTo(-7, bubbleHeight / 2 + 11)
          .lineTo(0, bubbleHeight / 2 - 2)
          .closePath()
          .fill(0xf2e5cb);
        promptBubble.position.set(
          width * textConfig.prompt.xRatio,
          height * textConfig.prompt.yRatio,
        );
        prompt.position.copyFrom(promptBubble.position);
        promptFontSize = Math.min(
          textConfig.prompt.maxFontSize,
          width * textConfig.prompt.widthRatio,
        );
        prompt.style.fontSize = promptFontSize;

        toast.style.fontSize = Math.min(
          textConfig.toast.maxFontSize,
          width * textConfig.toast.widthRatio,
        );
        toast.position.set(width * textConfig.toast.xRatio, height * textConfig.toast.yRatio);

        const panelWidth = Math.min(width - 20, 400);
        const panelHeight = textConfig.resultPanel.height;
        const panelY = Math.min(
          height * textConfig.resultPanel.centerYRatio,
          height
            - textConfig.button.yOffset
            - 25
            - panelHeight / 2
            - textConfig.resultPanel.bottomGap,
        );
        resultTextMaxWidth = panelWidth - textConfig.resultPanel.textInsetX;
        resultPanel.clear()
          .roundRect(-panelWidth / 2, -panelHeight / 2, panelWidth, panelHeight, 14)
          .fill({ color: 0x26374a, alpha: 0.92 })
          .stroke({ color: 0xc5a67c, alpha: 0.72, width: 1 });
        resultPanel.position.set(width / 2, panelY);
        resultTimes.position.set(
          width * textConfig.resultTimes.xRatio,
          panelY + textConfig.resultPanel.timesOffsetY,
        );
        resultDifference.position.set(
          width * textConfig.resultDifference.xRatio,
          panelY + textConfig.resultPanel.differenceOffsetY,
        );
        remark.position.set(
          width * textConfig.remark.xRatio,
          panelY + textConfig.resultPanel.remarkOffsetY,
        );
        resultTimesFontSize = Math.min(
          textConfig.resultTimes.maxFontSize,
          width * textConfig.resultTimes.widthRatio,
        );
        resultDifferenceFontSize = Math.min(
          textConfig.resultDifference.maxFontSize,
          width * textConfig.resultDifference.widthRatio,
        );
        remarkFontSize = Math.min(
          textConfig.remark.maxFontSize,
          width * textConfig.remark.widthRatio,
        );
        resultTimes.style.fontSize = resultTimesFontSize;
        resultDifference.style.fontSize = resultDifferenceFontSize;
        remark.style.fontSize = remarkFontSize;

        drawState(game.getSnapshot());
      }

      function updateScene(snapshot) {
        const isWarming = snapshot.phase === "warming";
        const isPresenting = snapshot.phase === "presenting";
        const isResult = snapshot.phase === "result";
        const warmth = isWarming
          ? Math.min(snapshot.elapsedSeconds / snapshot.targetSeconds, 1)
          : 0;
        const outcomeType = snapshot.outcome?.type;
        const celebration = isPresenting
          ? snapshot.presentationProgress
          : isResult
            ? 1
            : 0;
        const partyMood = isResult ? outcomeType : isPresenting ? outcomeType : "warming";
        const guestMood = partyMood === "late" ? "tired" : partyMood;
        const guestProgress = guestMood === "warming"
          ? warmth
          : partyMood === "great"
            ? 1
            : partyMood === "good"
              ? 0.78
              : partyMood === "late"
                ? 0
                : 0.08;
        const beerFoamProgress = isWarming
          ? warmth
          : isPresenting || isResult
            ? outcomeType === "late"
                ? 1
                : Math.min(snapshot.elapsedSeconds / snapshot.targetSeconds, 1)
            : 0;

        audience.forEach((guest, index) => {
          guest.setMood(guestProgress, guestMood, beerFoamProgress);
          if (isPresenting || isResult) {
            const raise = partyMood === "great"
              ? celebration * 0.65
              : partyMood === "good"
                ? celebration * 0.25
                : 0;
            guest.mug.rotation = raise + (partyMood === "early" ? (index % 2 ? 0.12 : -0.18) : 0);
            guest.mug.position.y = 5 - raise * 18;
          } else {
            guest.mug.rotation = 0;
            guest.mug.position.y = 5;
          }
        });

        manager.setPose(celebration, partyMood === "great");
        foregroundMug.setFill(
          isWarming
            ? warmth
            : isPresenting || isResult
              ? outcomeType === "late" ? 1 : Math.min(snapshot.elapsedSeconds / snapshot.targetSeconds, 1)
              : 0,
        );
        if (isPresenting && snapshot.presentationProgress >= 1) {
          game.completePresentation();
        }
      }

      function drawState(snapshot) {
        const isReady = snapshot.phase === "ready";
        const isWarming = snapshot.phase === "warming";
        const isPresenting = snapshot.phase === "presenting";
        const isResult = snapshot.phase === "result";
        prompt.text = isReady
          ? `では部長、${snapshot.targetSeconds}秒くらいで\nひとことお願いします！`
          : "挨拶をどうぞ、部長！";
        prompt.style.fontSize = promptFontSize;
        fitTextToWidth(prompt, promptMaxWidth, promptFontSize);
        promptBubble.visible = isReady || isWarming;
        prompt.visible = promptBubble.visible;
        toast.visible = isPresenting || isResult;
        buttonLabel.text = isReady
          ? "押し続けて挨拶"
          : isWarming
            ? "離して乾杯！"
            : isPresenting
              ? "乾杯！"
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
            `目標 ${snapshot.targetSeconds.toFixed(2)}秒　実際 ${snapshot.elapsedSeconds.toFixed(2)}秒`;
          resultDifference.text =
            `差 ${sign}${Math.abs(snapshot.difference).toFixed(2)}秒`;
          remark.text = snapshot.outcome.remark;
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

      app.stage.addChild(
        scenery,
        ...audience.map((guest) => guest.container),
        manager.container,
        tableDetails,
        foregroundMug.container,
        promptBubble,
        prompt,
        toast,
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
      const tick = () => updateScene(game.getSnapshot());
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
