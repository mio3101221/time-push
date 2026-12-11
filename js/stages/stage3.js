import { Container, Graphics, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";

const presentationDuration = 760;

function createTarget() {
  return Math.floor(Math.random() * 4) + 2;
}

function getResult(difference) {
  const absoluteDifference = Math.abs(difference);
  if (absoluteDifference <= 0.3) {
    return { kind: "happy", remark: "おお！元気に生まれたのう" };
  }
  if (absoluteDifference <= 1) {
    return { kind: "sleepy", remark: "ちと眠そうじゃな" };
  }
  if (difference < 0) {
    return { kind: "egg", remark: "まだ早かったのう…" };
  }
  return { kind: "grown", remark: "育ちすぎじゃ！" };
}

function createGame() {
  let targetSeconds = createTarget();
  let phase = "ready";
  let startedAt;
  let stoppedAt;
  let elapsedSeconds = 0;
  let result = { kind: "egg", remark: "" };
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
      warmth: phase === "warming"
        ? Math.min((now - startedAt) / (targetSeconds * 1000), 1)
        : phase === "presenting" || phase === "result"
          ? Math.min(elapsedSeconds / targetSeconds, 1)
          : 0,
      presentationProgress: phase === "presenting"
        ? Math.min((now - stoppedAt) / presentationDuration, 1)
        : phase === "result"
          ? 1
          : 0,
      result,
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
    result = getResult(elapsedSeconds - targetSeconds);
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
    result = { kind: "egg", remark: "" };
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
  display.anchor.set(0.5);
  return display;
}

function addPolygon(container, points, color) {
  const shape = new Graphics().moveTo(points[0][0], points[0][1]);
  points.slice(1).forEach(([x, y]) => shape.lineTo(x, y));
  container.addChild(shape.closePath().fill(color));
  return shape;
}

function drawFarm(scenery, width, height) {
  const horizon = height * 0.53;
  scenery.clear()
    .rect(0, 0, width, height).fill(0x9dc6d8)
    .circle(width * 0.82, height * 0.14, Math.min(width, height) * 0.065)
    .fill({ color: 0xffe6a2, alpha: 0.9 })
    .rect(0, horizon, width, height - horizon).fill(0xe4edf0)
    .rect(0, horizon + height * 0.20, width, height * 0.08).fill(0xf4f7f5);

  addPolygon(scenery, [
    [width * 0.75, horizon + height * 0.10],
    [width * 0.75, height * 0.39],
    [width * 0.91, height * 0.39],
    [width * 0.91, horizon + height * 0.10],
  ], 0xb8794e);
  addPolygon(scenery, [
    [width * 0.72, height * 0.39],
    [width * 0.83, height * 0.30],
    [width * 0.94, height * 0.39],
  ], 0x75463a);
  addPolygon(scenery, [
    [width * 0.72, height * 0.39],
    [width * 0.83, height * 0.34],
    [width * 0.94, height * 0.39],
    [width * 0.92, height * 0.41],
    [width * 0.83, height * 0.37],
    [width * 0.74, height * 0.41],
  ], 0xf3f5ef);

  const fenceY = horizon + height * 0.08;
  scenery
    .rect(0, fenceY, width, height * 0.018).fill(0x855b3f)
    .rect(0, fenceY + height * 0.11, width, height * 0.018).fill(0x855b3f);
  for (let x = width * 0.04; x < width; x += width * 0.13) {
    scenery
      .rect(x, fenceY - height * 0.015, width * 0.018, height * 0.15)
      .fill(0x9a6b48);
  }
  scenery
    .moveTo(0, horizon + height * 0.19)
    .bezierCurveTo(width * 0.25, horizon + height * 0.14, width * 0.42, horizon + height * 0.24, width * 0.66, horizon + height * 0.18)
    .bezierCurveTo(width * 0.83, horizon + height * 0.14, width * 0.91, horizon + height * 0.2, width, horizon + height * 0.16)
    .lineTo(width, height)
    .lineTo(0, height)
    .closePath()
    .fill(0xf6f7f2);
}

function createGrandpa() {
  const figure = new Container();
  addPolygon(figure, [
    [-28, 0], [-24, -48], [-18, -69], [18, -69], [26, -48], [31, 0],
  ], 0x53616a);
  addPolygon(figure, [
    [-29, -53], [-23, -66], [22, -66], [30, -52], [21, -32], [-23, -32],
  ], 0x775342);
  figure.addChild(
    new Graphics().ellipse(0, -80, 14, 17).fill(0xe5c6a4),
    new Graphics()
      .ellipse(0, -94, 21, 7).fill(0x53616a)
      .rect(-13, -91, 26, 5).fill(0x53616a),
    new Graphics()
      .moveTo(-13, -76).bezierCurveTo(-10, -63, 10, -63, 13, -76)
      .lineTo(8, -66).lineTo(-8, -66).closePath().fill(0xd7d8d1),
    new Graphics()
      .roundRect(-20, -8, 15, 8, 2).fill(0x3c3936)
      .roundRect(5, -8, 15, 8, 2).fill(0x3c3936),
  );
  return figure;
}

function createHen() {
  const hen = new Container();
  const body = new Graphics()
    .ellipse(0, -31, 39, 27).fill(0xd9c4a0)
    .ellipse(-20, -27, 17, 21).fill(0xe6d4b5);
  const wing = new Graphics()
    .ellipse(7, -30, 21, 14).fill(0xb69b77)
    .moveTo(-4, -30).lineTo(8, -37).lineTo(18, -28)
    .stroke({ color: 0x927c62, width: 2 });
  const head = new Graphics()
    .ellipse(24, -63, 14, 14).fill(0xe2ceb0)
    .circle(30, -66, 2).fill(0x302d28)
    .moveTo(36, -62).lineTo(47, -58).lineTo(36, -55).closePath().fill(0xd8914f)
    .circle(19, -76, 3).fill(0xb34b3f)
    .circle(24, -79, 3).fill(0xb34b3f)
    .circle(29, -76, 3).fill(0xb34b3f);
  const tail = new Graphics()
    .moveTo(-31, -42).lineTo(-49, -55).lineTo(-43, -35)
    .lineTo(-53, -29).lineTo(-31, -24).closePath().fill(0xcbb58f);
  const legs = new Graphics()
    .moveTo(-7, -10).lineTo(-9, 0).lineTo(-17, 3)
    .moveTo(13, -10).lineTo(15, 0).lineTo(22, 3)
    .stroke({ color: 0xc87d43, width: 4, cap: "round" });
  hen.addChild(tail, body, wing, head, legs);
  return hen;
}

function createNest() {
  const nest = new Graphics();
  nest
    .ellipse(0, 7, 75, 26).fill(0x8c5c32)
    .ellipse(0, -1, 68, 23).fill(0xb47c42)
    .ellipse(0, -8, 58, 16).fill(0x77502f);
  for (let index = 0; index < 17; index += 1) {
    const x = -61 + (index * 37) % 123;
    const y = -14 + (index * 19) % 25;
    nest
      .moveTo(x, y)
      .lineTo(x + 14, y - 5)
      .stroke({ color: index % 2 ? 0xd7ac61 : 0xe0c17a, width: 3, cap: "round" });
  }
  nest
    .ellipse(0, -7, 49, 12)
    .fill({ color: 0x553b28, alpha: 0.8 });
  return nest;
}

function createEgg() {
  const egg = new Container();
  const shell = new Graphics()
    .ellipse(0, 0, 24, 33)
    .fill(0xfff3d9)
    .stroke({ color: 0xd5c3a6, width: 2 });
  const shine = new Graphics()
    .ellipse(-8, -10, 4, 9)
    .fill({ color: 0xffffff, alpha: 0.8 });
  egg.addChild(shell, shine);
  return egg;
}

function createHatchling(kind) {
  const chick = new Container();
  const body = new Graphics()
    .ellipse(0, -17, kind === "grown" ? 30 : 21, kind === "grown" ? 27 : 20)
    .fill(kind === "sleepy" ? 0xe0c579 : 0xf0d36f);
  const head = new Graphics()
    .ellipse(9, -44, kind === "grown" ? 20 : 15, kind === "grown" ? 19 : 14)
    .fill(kind === "sleepy" ? 0xe0c579 : 0xf0d36f)
    .moveTo(24, -43).lineTo(39, -38).lineTo(24, -34).closePath().fill(0xd98342);
  const eyes = new Graphics();
  if (kind === "sleepy") {
    eyes
      .moveTo(2, -48).lineTo(8, -46)
      .moveTo(14, -48).lineTo(20, -46)
      .stroke({ color: 0x4c4234, width: 2, cap: "round" });
  } else {
    eyes
      .circle(5, -48, 2).fill(0x352f28)
      .circle(17, -48, 2).fill(0x352f28);
  }
  const feet = new Graphics()
    .moveTo(-8, 1).lineTo(-8, 8).lineTo(-17, 11)
    .moveTo(10, 1).lineTo(10, 8).lineTo(19, 11)
    .stroke({ color: 0xc87d43, width: 3, cap: "round" });
  const wing = new Graphics()
    .ellipse(-10, -15, 10, 7)
    .fill(kind === "sleepy" ? 0xc5a75f : 0xd6b85f);
  chick.addChild(body, wing, head, eyes, feet);
  return chick;
}

function createBrokenShells(container) {
  const shards = new Graphics();
  addPolygon(shards, [
    [-24, 20], [-31, 8], [-21, 11], [-17, 2], [-10, 14], [-13, 23],
  ], 0xfff3d9);
  addPolygon(shards, [
    [21, 20], [28, 7], [18, 12], [13, 1], [7, 14], [12, 24],
  ], 0xfff3d9);
  container.addChild(shards);
  return shards;
}

export function createStage3({
  onResult,
  resultActionLabel = "もう一度",
} = {}) {
  const game = createGame();

  return {
    mount(app) {
      const scenery = new Graphics();
      const grandpa = createGrandpa();
      const nest = createNest();
      const egg = createEgg();
      const hen = createHen();
      const hatchling = createHatchling("happy");
      const sleepyChick = createHatchling("sleepy");
      const grownChicken = createHen();
      const brokenShells = new Container();
      createBrokenShells(brokenShells);
      brokenShells.visible = false;
      hatchling.visible = false;
      sleepyChick.visible = false;
      grownChicken.visible = false;
      const speechBubble = new Graphics();
      const prompt = createText("", {
        fill: 0x3e3730,
        fontFamily: "sans-serif",
        fontSize: 17,
        fontWeight: "700",
      });
      const resultPanel = new Graphics();
      const resultTimes = createText("", {
        fill: 0xe7ebf2,
        fontFamily: "sans-serif",
        fontSize: 17,
      });
      const resultDifference = createText("", {
        fill: 0xb5bfce,
        fontFamily: "sans-serif",
        fontSize: 16,
      });
      const remark = createText("", {
        fill: 0xffd791,
        fontFamily: "sans-serif",
        fontSize: 21,
        fontWeight: "700",
      });
      const button = new Graphics();
      const buttonLabel = createText("", {
        fill: 0x111722,
        fontFamily: "sans-serif",
        fontSize: 18,
        fontWeight: "700",
      });
      let activePointerId = null;
      let spaceHeld = false;
      let spaceStarted = false;
      let resultSubmitted = false;
      let layoutMetrics;
      let presentationStartedAt;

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
        if (game.stop()) {
          presentationStartedAt = Date.now();
        }
      }

      button.on("pointerup", releasePointer);
      button.on("pointerupoutside", releasePointer);
      button.on("pointerout", releasePointer);
      button.on("pointercancel", releasePointer);

      app.stage.addChild(
        scenery,
        nest,
        hen,
        egg,
        brokenShells,
        hatchling,
        sleepyChick,
        grownChicken,
        grandpa,
        speechBubble,
        prompt,
        resultPanel,
        resultTimes,
        resultDifference,
        remark,
        button,
        buttonLabel,
      );

      function drawState(snapshot) {
        const isReady = snapshot.phase === "ready";
        const isWarming = snapshot.phase === "warming";
        const isPresenting = snapshot.phase === "presenting";
        const isResult = snapshot.phase === "result";
        const showPrompt = isReady || isWarming;
        prompt.text = isReady
          ? `${snapshot.targetSeconds}秒あたためたら、かえるぞい`
          : "もうすぐかえるかのう…";
        speechBubble.visible = showPrompt;
        prompt.visible = showPrompt;
        buttonLabel.text = isReady
          ? "押し続けて温める"
          : isWarming
            ? "離して結果を見る"
            : isPresenting
              ? "誕生中…"
              : resultActionLabel;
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
          remark.text = snapshot.result.remark;
        }
      }

      function layout() {
        const { width, height } = app.renderer;
        layoutMetrics = { width, height };
        drawFarm(scenery, width, height);
        const scale = Math.min(1, width / 420, height / 620);
        const groundY = height * 0.78;
        grandpa.scale.set(scale);
        grandpa.position.set(width * 0.16, groundY);
        nest.position.set(width * 0.51, groundY - 5);
        egg.position.set(width * 0.51, groundY - 40);
        egg.scale.set(scale);
        brokenShells.position.set(width * 0.51, groundY - 40);
        brokenShells.scale.set(scale);
        hatchling.position.set(width * 0.51, groundY - 16);
        hatchling.scale.set(scale);
        sleepyChick.position.set(width * 0.51, groundY - 16);
        sleepyChick.scale.set(scale);
        grownChicken.position.set(width * 0.51, groundY - 8);
        grownChicken.scale.set(scale * 1.35);
        hen.scale.set(scale);
        hen.position.set(width * 0.74, groundY);
        const bubbleWidth = Math.min(width - 28, width * 0.62, 260);
        speechBubble.clear()
          .roundRect(-bubbleWidth / 2, -24, bubbleWidth, 48, 12)
          .fill(0xf2e4c9)
          .stroke({ color: 0x9b896d, width: 2 })
          .moveTo(-bubbleWidth / 2 + 25, 22)
          .lineTo(-bubbleWidth / 2 + 10, 36)
          .lineTo(-bubbleWidth / 2 + 48, 22)
          .closePath()
          .fill(0xf2e4c9)
          .stroke({ color: 0x9b896d, width: 2 });
        speechBubble.position.set(width * 0.40, height * 0.29);
        prompt.position.copyFrom(speechBubble.position);
        prompt.style.fontSize = Math.min(17, width * 0.043);
        resultPanel.clear()
          .roundRect(-Math.min(width - 20, 400) / 2, -39, Math.min(width - 20, 400), 78, 14)
          .fill({ color: 0x17243a, alpha: 0.88 })
          .stroke({ color: 0x718198, alpha: 0.7, width: 1 });
        resultPanel.position.set(width / 2, height * 0.38);
        resultTimes.position.set(width / 2, height * 0.34);
        resultDifference.position.set(width / 2, height * 0.38);
        remark.position.set(width / 2, height * 0.42);
        resultTimes.style.fontSize = Math.min(17, width * 0.04);
        resultDifference.style.fontSize = Math.min(16, width * 0.038);
        remark.style.fontSize = Math.min(21, width * 0.05);
        button.position.set(width / 2, height - 38);
        buttonLabel.position.copyFrom(button.position);
        button.clear()
          .roundRect(-Math.min(264, width - 32) / 2, -25, Math.min(264, width - 32), 50, 25)
          .fill(0xffd791)
          .stroke({ color: 0xffe6bd, width: 2 });
        drawState(game.getSnapshot());
        updateScene(game.getSnapshot(), Date.now());
      }

      function updateScene(snapshot, now) {
        const isWarming = snapshot.phase === "warming";
        const isPresenting = snapshot.phase === "presenting";
        const progress = snapshot.warmth;
        const shakeAmount = isWarming ? progress * 8 : 0;
        egg.position.x = layoutMetrics.width * 0.51
          + Math.sin(now / 53) * shakeAmount;
        egg.position.y = layoutMetrics.height * 0.78 - 40
          + Math.sin(now / 39) * shakeAmount * 0.42;
        egg.rotation = isWarming
          ? Math.sin(now / 47) * progress * 0.24
          : 0;

        hen.visible = !isPresenting && snapshot.phase !== "result";
        if (isWarming) {
          hen.visible = true;
          hen.position.set(layoutMetrics.width * 0.51, layoutMetrics.height * 0.78 + 2);
          hen.scale.set(Math.min(1, layoutMetrics.width / 420, layoutMetrics.height / 620) * 0.82);
        } else {
          hen.position.set(layoutMetrics.width * 0.74, layoutMetrics.height * 0.78);
          hen.scale.set(Math.min(1, layoutMetrics.width / 420, layoutMetrics.height / 620));
        }

        const resultVisible = isPresenting || snapshot.phase === "result";
        egg.visible = !resultVisible || snapshot.result.kind === "egg";
        brokenShells.visible = resultVisible
          && (snapshot.result.kind === "happy" || snapshot.result.kind === "sleepy");
        hatchling.visible = resultVisible && snapshot.result.kind === "happy";
        sleepyChick.visible = resultVisible && snapshot.result.kind === "sleepy";
        grownChicken.visible = resultVisible && snapshot.result.kind === "grown";

        if (isPresenting) {
          const presentationProgress = Math.min(
            (now - presentationStartedAt) / presentationDuration,
            1,
          );
          const rise = presentationProgress * presentationProgress
            * (3 - 2 * presentationProgress);
          hen.visible = true;
          hen.position.set(
            layoutMetrics.width * (0.51 + 0.23 * rise),
            layoutMetrics.height * (0.78 + 2 - 18 * rise),
          );
          hen.scale.set(Math.min(1, layoutMetrics.width / 420, layoutMetrics.height / 620));
          const revealScale = Math.min(1, rise * 1.4);
          hatchling.scale.set(
            Math.min(1, layoutMetrics.width / 420, layoutMetrics.height / 620) * revealScale,
          );
          sleepyChick.scale.set(
            Math.min(1, layoutMetrics.width / 420, layoutMetrics.height / 620) * revealScale,
          );
          grownChicken.scale.set(
            Math.min(1, layoutMetrics.width / 420, layoutMetrics.height / 620)
              * 1.35 * revealScale,
          );
          if (presentationProgress >= 1) {
            game.completePresentation();
          }
        } else if (snapshot.phase === "result") {
          hen.visible = false;
          hatchling.scale.set(Math.min(1, layoutMetrics.width / 420, layoutMetrics.height / 620));
          sleepyChick.scale.set(Math.min(1, layoutMetrics.width / 420, layoutMetrics.height / 620));
          grownChicken.scale.set(
            Math.min(1, layoutMetrics.width / 420, layoutMetrics.height / 620) * 1.35,
          );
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
          if (game.stop()) {
            presentationStartedAt = Date.now();
          }
        }
      };

      const onBlur = () => {
        const shouldStop = spaceStarted || activePointerId !== null;
        spaceHeld = false;
        spaceStarted = false;
        activePointerId = null;
        if (shouldStop && game.stop()) {
          presentationStartedAt = Date.now();
        }
      };

      layout();
      game.subscribe(drawState);
      app.renderer.on("resize", layout);
      const tick = () => {
        updateScene(game.getSnapshot(), Date.now());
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
