import { Assets, Container, Graphics, Sprite, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";
import { TEXT_CONFIG } from "../config.js";
import { fitTextToWidth } from "../fitText.js";

const earthImagePath = "./assets/images/chikyuu.png";
const godImagePath = "./assets/images/kamisama.png";
const mammothImagePath = "./assets/images/mannmosu.png";
const presentationDuration = 900;

function createTarget() {
  return Math.floor(Math.random() * 8) + 3;
}

function getOutcome(difference) {
  const absoluteDifference = Math.abs(difference);
  if (absoluteDifference <= 0.3) {
    return {
      type: "great",
      remark: "完璧な地球じゃ！",
      speech: "完璧な地球じゃ！",
    };
  }
  if (absoluteDifference <= 1) {
    return {
      type: "good",
      remark: "まあ、住めんこともないのう",
      speech: "まあ、住めんこともないのう",
    };
  }
  if (difference < 0) {
    return {
      type: "early",
      remark: "氷河期じゃ…",
      speech: "氷河期じゃ…",
    };
  }
  return {
    type: "late",
    remark: "温暖化じゃ！あつすぎる！",
    speech: "温暖化じゃ！あつすぎる！",
  };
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

function createEarthVisual() {
  const container = new Container();
  const surface = new Container();
  const mask = new Graphics()
    .circle(0, 0, 100)
    .fill(0xffffff);
  const texture = Assets.get(earthImagePath);
  const ocean = new Graphics();
  const planet = new Sprite(texture);
  planet.anchor.set(0.5);
  planet.width = 200;
  planet.height = 200;
  const imageScaleX = planet.scale.x;
  const imageScaleY = planet.scale.y;
  const ice = new Graphics();
  const heat = new Graphics();
  const atmosphere = new Graphics();
  surface.addChild(ocean, planet, ice, heat);
  surface.mask = mask;
  container.addChild(surface, mask, atmosphere);

  function setClimate(melt, overheat) {
    ocean.clear()
      .circle(0, 0, 100)
      .fill(overheat > 0 ? 0x7d3439 : 0x167fc1);
    planet.scale.set(
      imageScaleX * (1 - overheat * 0.22),
      imageScaleY * (1 - overheat * 0.22),
    );
    ice.clear()
      .circle(0, 0, 100)
      .fill({ color: 0xf8fcff, alpha: 1 - melt });
    heat.clear();
    if (overheat > 0) {
      heat.circle(0, 0, 100)
        .fill({ color: 0xb93f36, alpha: overheat * 0.55 });
    }
    atmosphere.clear()
      .circle(0, 0, 100)
      .stroke({ color: overheat > 0.25 ? 0xf18a71 : 0x8bd5ff, alpha: 0.9, width: 4 });
  }

  setClimate(0, 0);
  return { container, setClimate };
}

export function createEarthIcon() {
  const earth = createEarthVisual();
  earth.setClimate(0.82, 0);
  return earth.container;
}

function createStarfield() {
  const field = new Graphics();
  const stars = [
    [0.04, 0.12, 1.4], [0.09, 0.36, 1], [0.12, 0.78, 1.5], [0.19, 0.17, 1],
    [0.22, 0.51, 1.2], [0.27, 0.87, 1], [0.31, 0.24, 1.5], [0.35, 0.70, 1],
    [0.39, 0.12, 1], [0.42, 0.92, 1.4], [0.48, 0.18, 1], [0.54, 0.82, 1.2],
    [0.59, 0.11, 1.4], [0.63, 0.30, 1], [0.67, 0.91, 1], [0.72, 0.14, 1],
    [0.76, 0.77, 1.4], [0.81, 0.44, 1], [0.86, 0.36, 1.5], [0.91, 0.82, 1],
    [0.96, 0.17, 1.2], [0.97, 0.57, 1.4], [0.15, 0.94, 1], [0.88, 0.94, 1],
  ];

  function layout(width, height) {
    field.clear()
      .rect(0, 0, width, height)
      .fill(0x071228);
    stars.forEach(([x, y, radius], index) => {
      field.circle(width * x, height * y, radius)
        .fill({ color: index % 4 === 0 ? 0xffe6aa : 0xd9e7ff, alpha: 0.72 });
    });
  }

  return { field, layout };
}

function createSun() {
  const glow = new Graphics();
  const disk = new Graphics();
  const container = new Container();
  container.addChild(glow, disk);

  function draw(radius) {
    glow.clear()
      .circle(0, 0, radius * 1.9)
      .fill({ color: 0xffb84d, alpha: 0.12 })
      .circle(0, 0, radius * 1.45)
      .fill({ color: 0xffc65c, alpha: 0.2 });
    disk.clear()
      .circle(0, 0, radius)
      .fill(0xffc84a)
      .circle(0, 0, radius * 0.72)
      .fill(0xffe58c)
      .stroke({ color: 0xfff1bc, width: 2 });
  }

  return { container, draw };
}

function createGod() {
  const god = new Sprite(Assets.get(godImagePath));
  god.anchor.set(0.5);
  return god;
}

function createMammoth() {
  const mammoth = new Sprite(Assets.get(mammothImagePath));
  mammoth.anchor.set(0.5);
  return mammoth;
}

function createBird() {
  return new Graphics()
    .ellipse(0, 0, 12, 7)
    .fill(0xf5d36f)
    .circle(10, -3, 5)
    .fill(0xffe09a)
    .moveTo(14, -4)
    .lineTo(21, -1)
    .lineTo(14, 1)
    .closePath()
    .fill(0xe98b46)
    .moveTo(-4, -2)
    .quadraticCurveTo(-9, -15, 1, -10)
    .stroke({ color: 0xd29b4d, width: 3 })
    .circle(11, -4, 1)
    .fill(0x302a29);
}

function createWhale() {
  const whale = new Container();
  const body = new Graphics()
    .ellipse(0, 0, 28, 16)
    .fill(0x4c9fca)
    .ellipse(3, 6, 18, 7)
    .fill(0xbde9ef)
    .circle(19, -4, 1.5)
    .fill(0x143746)
    .moveTo(-25, 0)
    .lineTo(-39, -11)
    .lineTo(-36, 1)
    .lineTo(-40, 11)
    .closePath()
    .fill(0x4c9fca);
  whale.addChild(body);
  return whale;
}

export function createStage5({ onResult, onHome, resultActionLabel = "つぎへ" } = {}) {
  const game = createGame();

  return {
    mount(app) {
      const textConfig = TEXT_CONFIG.stage5;
      const layoutConfig = textConfig.layout;
      const starfield = createStarfield();
      const sun = createSun();
      const earth = createEarthVisual();
      const god = createGod();
      const sunRays = new Graphics();
      const mammoth = createMammoth();
      const birds = [createBird(), createBird()];
      const whale = createWhale();
      const promptBubble = new Graphics();
      const prompt = new Text({
        text: "",
        style: {
          fill: textConfig.prompt.color,
          fontFamily: textConfig.prompt.fontFamily,
          fontSize: textConfig.prompt.fontSize,
          fontWeight: "700",
          align: "center",
        },
      });
      const resultPanel = new Graphics();
      const resultTimes = new Text({
        text: "",
        style: {
          fill: textConfig.resultTimes.color,
          fontFamily: textConfig.resultTimes.fontFamily,
          fontSize: textConfig.resultTimes.fontSize,
        },
      });
      const resultDifference = new Text({
        text: "",
        style: {
          fill: textConfig.resultDifference.color,
          fontFamily: textConfig.resultDifference.fontFamily,
          fontSize: textConfig.resultDifference.fontSize,
        },
      });
      const button = new Graphics();
      const buttonLabel = new Text({
        text: "",
        style: {
          fill: textConfig.buttonLabel.color,
          fontFamily: textConfig.buttonLabel.fontFamily,
          fontSize: textConfig.buttonLabel.fontSize,
          fontWeight: textConfig.buttonLabel.fontWeight,
        },
      });
      const homeButton = new Graphics();
      const homeLabel = new Text({
        text: "ホームへ",
        style: {
          fill: textConfig.homeButtonLabel.color,
          fontFamily: textConfig.homeButtonLabel.fontFamily,
          fontSize: textConfig.homeButtonLabel.fontSize,
          fontWeight: textConfig.homeButtonLabel.fontWeight,
        },
      });
      const resultSpeech = new Text({
        text: "",
        style: {
          fill: textConfig.resultSpeech.color,
          fontFamily: textConfig.resultSpeech.fontFamily,
          fontSize: textConfig.resultSpeech.fontSize,
          fontWeight: "700",
          align: "center",
        },
      });
      let activePointerId = null;
      let spaceHeld = false;
      let spaceStarted = false;
      let resultSubmitted = false;
      let promptFontSize;
      let promptMaxWidth;
      let resultTextMaxWidth;
      let resultTimesFontSize;
      let resultDifferenceFontSize;
      let resultSpeechFontSize;
      let sunRadius;
      let earthRadius;
      let buttonWidth;
      let layoutSize;

      [prompt, resultTimes, resultDifference, resultSpeech, buttonLabel, homeLabel]
        .forEach((text) => text.anchor.set(0.5));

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
        layoutSize = { width, height };
        starfield.layout(width, height);
        const sceneScale = Math.min(width / 390, height / 580);
        sunRadius = Math.max(17, Math.min(34, sceneScale * 30));
        sun.container.position.set(
          width * layoutConfig.sunXRatio,
          height * layoutConfig.sunYRatio,
        );
        sun.draw(sunRadius);
        god.width = Math.min(width * layoutConfig.godWidthRatio, layoutConfig.godMaxWidth);
        god.height = god.width * layoutConfig.godAspectRatio;
        god.position.set(
          width * layoutConfig.godXRatio,
          height * layoutConfig.godYRatio,
        );
        earthRadius = Math.min(
          width * layoutConfig.earthRadiusWidthRatio,
          height * layoutConfig.earthRadiusHeightRatio,
          122,
        );
        earth.container.scale.set(earthRadius / 100);
        earth.container.position.set(
          width * layoutConfig.earthXRatio,
          height * layoutConfig.earthYRatio,
        );
        const bubbleWidth = Math.min(
          width - 24,
          width * textConfig.prompt.bubbleWidthRatio,
          textConfig.prompt.bubbleMaxWidth,
        );
        const bubbleHeight = textConfig.prompt.bubbleHeight;
        promptMaxWidth = bubbleWidth - textConfig.prompt.textInsetX;
        promptBubble.clear()
          .roundRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 14)
          .fill(0xf2e5cb)
          .moveTo(-18, bubbleHeight / 2 - 2)
          .lineTo(-8, bubbleHeight / 2 + 11)
          .lineTo(2, bubbleHeight / 2 - 2)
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

        const panelWidth = Math.min(width - 20, textConfig.resultPanel.maxWidth);
        const panelHeight = textConfig.resultPanel.height;
        const panelY = Math.min(
          height * textConfig.resultPanel.centerYRatio,
          height
            - textConfig.button.yOffset
            - textConfig.button.height / 2
            - panelHeight / 2
            - textConfig.resultPanel.bottomGap,
        );
        resultTextMaxWidth = panelWidth - textConfig.resultPanel.textInsetX;
        resultPanel.clear()
          .roundRect(-panelWidth / 2, -panelHeight / 2, panelWidth, panelHeight, 14)
          .fill({ color: textConfig.resultPanel.fill, alpha: 0.92 })
          .stroke({ color: textConfig.resultPanel.border, alpha: 0.8, width: 1 });
        resultPanel.position.set(width * layoutConfig.resultPanelXRatio, panelY);
        resultTimes.position.set(
          width * textConfig.resultTimes.xRatio,
          panelY + textConfig.resultPanel.timesOffsetY,
        );
        resultDifference.position.set(
          width * textConfig.resultDifference.xRatio,
          panelY + textConfig.resultPanel.differenceOffsetY,
        );
        resultSpeech.position.set(
          width * textConfig.resultSpeech.xRatio,
          panelY + textConfig.resultPanel.speechOffsetY,
        );
        resultTimesFontSize = Math.min(
          textConfig.resultTimes.maxFontSize,
          width * textConfig.resultTimes.widthRatio,
        );
        resultDifferenceFontSize = Math.min(
          textConfig.resultDifference.maxFontSize,
          width * textConfig.resultDifference.widthRatio,
        );
        resultSpeechFontSize = Math.min(
          textConfig.resultSpeech.maxFontSize,
          width * textConfig.resultSpeech.widthRatio,
        );
        resultTimes.style.fontSize = resultTimesFontSize;
        resultDifference.style.fontSize = resultDifferenceFontSize;
        resultSpeech.style.fontSize = resultSpeechFontSize;

        buttonWidth = Math.min(
          textConfig.button.maxWidth,
          width - textConfig.button.horizontalInset * 2,
        );
        button.position.set(width * textConfig.button.xRatio, height - textConfig.button.yOffset);
        button.clear()
          .roundRect(
            -buttonWidth / 2,
            -textConfig.button.height / 2,
            buttonWidth,
            textConfig.button.height,
            textConfig.button.height / 2,
          )
          .fill(textConfig.button.fill)
          .stroke({ color: textConfig.button.border, width: 2 });
        buttonLabel.position.copyFrom(button.position);
        fitTextToWidth(
          buttonLabel,
          buttonWidth - textConfig.button.textInsetX,
          textConfig.buttonLabel.fontSize,
        );
        homeButton.position.set(
          width * textConfig.button.homeXRatio,
          height - textConfig.button.yOffset,
        );
        homeButton.clear()
          .roundRect(-64, -22, 128, 44, 22)
          .fill(textConfig.button.fill)
          .stroke({ color: textConfig.button.border, width: 2 });
        homeLabel.position.copyFrom(homeButton.position);
        fitTextToWidth(homeLabel, 112, textConfig.homeButtonLabel.fontSize);

        layoutAnimals(Date.now());
        drawState(game.getSnapshot());
      }

      function layoutAnimals(time) {
        const { width, height } = layoutSize ?? app.renderer;
        const centerX = width * layoutConfig.earthXRatio;
        const centerY = height * layoutConfig.earthYRatio;
        const scale = earthRadius / 100;
        mammoth.width = layoutConfig.mammothWidth * scale * layoutConfig.mammothScaleRatio;
        mammoth.height = mammoth.width * layoutConfig.mammothAspectRatio;
        mammoth.position.set(centerX, centerY);
        whale.scale.set(scale * 0.8);
        whale.position.set(
          centerX + earthRadius * (1.08 + Math.sin(time * 0.001) * 0.1),
          centerY + earthRadius * (-0.12 + Math.cos(time * 0.001) * 0.18),
        );
        birds.forEach((bird, index) => {
          const angle = time * 0.0008 + index * Math.PI;
          bird.scale.set(scale * 0.66);
          bird.position.set(
            centerX + Math.cos(angle) * earthRadius * 0.62,
            centerY - earthRadius * 0.73 + Math.sin(angle) * earthRadius * 0.18,
          );
          bird.rotation = Math.sin(angle * 2) * 0.12;
        });
      }

      function updateScene(snapshot, time) {
        const warming = snapshot.phase === "warming";
        const presenting = snapshot.phase === "presenting";
        const result = snapshot.phase === "result";
        const outcomeType = snapshot.outcome?.type;
        const warmth = snapshot.elapsedSeconds / snapshot.targetSeconds;
        let melt = Math.min(Math.max(warmth, 0), 1);
        let overheat = Math.min(Math.max((warmth - 1) / 0.8, 0), 1);

        if (presenting || result) {
          if (outcomeType === "early") {
            melt = 0;
            overheat = 0;
          } else if (outcomeType === "good") {
            melt = 0.78;
            overheat = 0;
          } else if (outcomeType === "great") {
            melt = 1;
            overheat = 0;
          } else {
            melt = 1;
            overheat = 1;
          }
        }
        earth.setClimate(melt, overheat);
        const rayProgress = warming
          ? 1
          : presenting
            ? 1 - snapshot.presentationProgress
            : 0;
        sunRays.clear();
        if (rayProgress > 0) {
          const { width, height } = layoutSize;
          const sunX = width * layoutConfig.sunXRatio;
          const sunY = height * layoutConfig.sunYRatio;
          const earthX = width * layoutConfig.earthXRatio;
          const earthY = height * layoutConfig.earthYRatio;
          const pulse = 0.86 + Math.sin(time * 0.004) * 0.12;
          for (let index = 0; index < 6; index += 1) {
            const startY = sunY + (index - 2.5) * sunRadius * 0.16;
            const endY = earthY - earthRadius * 0.74 + index * earthRadius * 0.27;
            sunRays.moveTo(sunX + sunRadius * 0.8, startY)
              .lineTo(earthX - earthRadius * 0.72, endY)
              .stroke({
                color: 0xffd77b,
                alpha: 0.22 * rayProgress * pulse,
                width: Math.max(2, sunRadius * 0.13),
              });
          }
        }
        mammoth.visible = (presenting || result) && outcomeType === "early";
        whale.visible = (presenting || result) && outcomeType === "great";
        birds.forEach((bird) => {
          bird.visible = (presenting || result) && outcomeType === "great";
        });
        if (mammoth.visible) {
          mammoth.rotation = Math.sin(time * 0.025) * 0.08;
        }
        if (whale.visible) {
          whale.rotation = Math.sin(time * 0.002) * 0.12;
        }
        layoutAnimals(time);

        if (presenting && snapshot.presentationProgress >= 1) {
          game.completePresentation();
        }
      }

      function drawState(snapshot) {
        const ready = snapshot.phase === "ready";
        const warming = snapshot.phase === "warming";
        const presenting = snapshot.phase === "presenting";
        const result = snapshot.phase === "result";
        prompt.text = ready
          ? `地球を${snapshot.targetSeconds}秒あたためるのじゃ`
          : snapshot.outcome?.speech ?? "太陽の光を地球に届けるのじゃ！";
        prompt.style.fontSize = promptFontSize;
        fitTextToWidth(prompt, promptMaxWidth, promptFontSize);
        promptBubble.visible = !result;
        prompt.visible = !result;
        resultSpeech.visible = result;
        resultSpeech.text = snapshot.outcome?.speech ?? "";
        fitTextToWidth(resultSpeech, resultTextMaxWidth, resultSpeechFontSize);
        buttonLabel.text = ready
          ? "押し続けて温める"
          : warming
            ? "離して結果を見る"
            : presenting
              ? "地球の様子を見る"
              : onResult
                ? resultActionLabel
                : "もう一度";
        buttonLabel.style.fontSize = textConfig.buttonLabel.fontSize;
        buttonLabel.position.copyFrom(button.position);
        fitTextToWidth(
          buttonLabel,
          Math.max(0, buttonWidth - textConfig.button.textInsetX),
          textConfig.buttonLabel.fontSize,
        );
        homeButton.visible = result && !onResult && Boolean(onHome);
        homeLabel.visible = homeButton.visible;
        resultPanel.visible = result;
        resultTimes.visible = result;
        resultDifference.visible = result;
        if (result) {
          const sign = snapshot.difference < 0 ? "-" : "+";
          resultTimes.text =
            `目標 ${snapshot.targetSeconds.toFixed(2)}秒　実際 ${snapshot.elapsedSeconds.toFixed(2)}秒`;
          resultDifference.text =
            `差 ${sign}${Math.abs(snapshot.difference).toFixed(2)}秒`;
          fitTextToWidth(resultTimes, resultTextMaxWidth, resultTimesFontSize);
          fitTextToWidth(resultDifference, resultTextMaxWidth, resultDifferenceFontSize);
        }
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
        starfield.field,
        sunRays,
        sun.container,
        earth.container,
        ...birds,
        whale,
        god,
        promptBubble,
        prompt,
        resultPanel,
        mammoth,
        resultTimes,
        resultDifference,
        resultSpeech,
        button,
        buttonLabel,
        homeButton,
        homeLabel,
      );
      mammoth.visible = false;
      birds.forEach((bird) => {
        bird.visible = false;
      });
      whale.visible = false;
      resultSpeech.visible = false;
      resultPanel.visible = false;
      resultTimes.visible = false;
      resultDifference.visible = false;
      homeButton.visible = false;
      homeLabel.visible = false;

      layout();
      game.subscribe(drawState);
      app.renderer.on("resize", layout);
      const tick = () => {
        const snapshot = game.getSnapshot();
        updateScene(snapshot, Date.now());
        if (snapshot.phase === "warming") {
          drawState(snapshot);
        }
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
