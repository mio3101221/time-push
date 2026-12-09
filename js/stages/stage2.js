import { Container, Graphics, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";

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
  display.anchor.set(0.5);
  return display;
}

function interpolateColor(start, end, progress) {
  const startChannels = [start >> 16, (start >> 8) & 0xff, start & 0xff];
  const endChannels = [end >> 16, (end >> 8) & 0xff, end & 0xff];
  const channels = startChannels.map((channel, index) =>
    Math.round(channel + (endChannels[index] - channel) * progress));
  return (channels[0] << 16) | (channels[1] << 8) | channels[2];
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

function createOkonomiyaki() {
  const food = new Container();
  const rim = new Graphics().ellipse(0, 0, 112, 67).fill(0xd4aa62);
  const rawFace = new Graphics()
    .ellipse(0, -5, 104, 59).fill(0xf1dfbb)
    .ellipse(-32, -20, 15, 8).fill(0xf8ebd1)
    .ellipse(28, 12, 24, 9).fill(0xe8d4ad);
  const cookedFace = new Graphics()
    .ellipse(0, -5, 104, 59).fill(0xb97342)
    .ellipse(-30, -18, 22, 10).fill(0xd28a50)
    .ellipse(32, 14, 25, 10).fill(0x8c4c32)
    .ellipse(17, -25, 19, 8).fill(0x9d5736);
  const finishedFace = new Graphics()
    .ellipse(0, -5, 104, 59).fill(0x9c5031)
    .ellipse(-35, -20, 22, 9).fill(0xc27740)
    .ellipse(29, 13, 27, 10).fill(0x773e2e)
    .moveTo(-48, -12).bezierCurveTo(-20, -25, 12, 1, 48, -15)
    .stroke({ color: 0x642e2d, width: 4, cap: "round" })
    .moveTo(-39, 3).bezierCurveTo(-8, -8, 15, 16, 40, 0)
    .stroke({ color: 0xe7d2a7, width: 3, cap: "round" })
    .circle(-24, -23, 3).fill(0x718052)
    .circle(11, -9, 3).fill(0x718052)
    .circle(34, -22, 3).fill(0x718052);
  food.addChild(rim, rawFace, cookedFace, finishedFace);
  cookedFace.visible = false;
  finishedFace.visible = false;
  return {
    container: food,
    setFace(face, heat, squash) {
      rawFace.visible = face === "raw";
      cookedFace.visible = face === "cooked";
      finishedFace.visible = face === "finished";
      rim.tint = interpolateColor(0xe4c878, 0x6d352b, heat);
      food.scale.y = squash;
    },
  };
}

function createHandAndSpatula() {
  const handAndSpatula = new Container();
  handAndSpatula.addChild(
    new Graphics()
      .moveTo(-68, -120).lineTo(-35, -137).lineTo(12, -53)
      .lineTo(-21, -35).closePath().fill(0xb9c0c1)
      .stroke({ color: 0x686f72, width: 3 }),
    new Graphics()
      .moveTo(-22, -38).lineTo(-8, -47).lineTo(45, 70)
      .lineTo(16, 82).closePath().fill(0x98633e),
    new Graphics()
      .moveTo(27, 58).lineTo(51, 41).lineTo(72, 57)
      .lineTo(62, 84).lineTo(40, 91).lineTo(19, 75)
      .closePath().fill(0xe5b18c),
    new Graphics()
      .moveTo(42, 84).lineTo(78, 101).lineTo(115, 145)
      .lineTo(85, 164).lineTo(48, 123).lineTo(24, 91)
      .closePath().fill(0xd18e70),
  );
  return handAndSpatula;
}

export function createStage2({
  onHome,
  onResult,
  resultActionLabel = "もう一度",
} = {}) {
  const game = createGame();

  return {
    mount(app) {
      const scenery = new Graphics();
      const waitress = createWaitress();
      const bubble = new Graphics();
      const prompt = createText("", {
        fill: 0x392b27,
        fontFamily: "sans-serif",
        fontSize: 16,
        fontWeight: "700",
      });
      const food = createOkonomiyaki();
      const steam = new Graphics();
      const hand = createHandAndSpatula();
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
        fontSize: 22,
        fontWeight: "700",
      });
      const button = new Graphics();
      const buttonLabel = createText("", {
        fill: 0x111722,
        fontFamily: "sans-serif",
        fontSize: 18,
        fontWeight: "700",
      });
      const homeButton = new Graphics();
      const homeLabel = createText("ホームへ", {
        fill: 0x111722,
        fontFamily: "sans-serif",
        fontSize: 16,
        fontWeight: "700",
      });
      let activePointerId = null;
      let spaceHeld = false;
      let spaceStarted = false;
      let resultSubmitted = false;
      let layoutMetrics;
      const enteredAt = Date.now();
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
        food.container,
        steam,
        hand,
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
        waitress.position.set(width * 0.13, height * 0.55);
        const bubbleWidth = Math.min(250, width * 0.62);
        bubble.clear()
          .roundRect(-bubbleWidth / 2, -24, bubbleWidth, 48, 12)
          .fill(0xf2e4c9)
          .stroke({ color: 0x987b5a, width: 2 })
          .moveTo(-bubbleWidth / 2 + 25, 22)
          .lineTo(-bubbleWidth / 2 + 10, 36)
          .lineTo(-bubbleWidth / 2 + 48, 22)
          .closePath()
          .fill(0xf2e4c9)
          .stroke({ color: 0x987b5a, width: 2 });
        bubble.position.set(width * 0.42, height * 0.29);
        prompt.position.copyFrom(bubble.position);
        prompt.style.fontSize = Math.min(16, width * 0.042);
        food.container.position.set(width * 0.54, height * 0.64);
        baseFoodScale.x = scale;
        baseFoodScale.y = scale;
        food.container.scale.set(scale);
        steam.position.copyFrom(food.container.position);
        steam.scale.set(scale);
        hand.position.set(width * 0.80, height * 0.83);
        hand.scale.set(scale * 0.72);
        hand.rotation = -0.16;
        resultPanel.clear()
          .roundRect(-Math.min(width - 20, 400) / 2, -39, Math.min(width - 20, 400), 78, 14)
          .fill({ color: 0x17243a, alpha: 0.88 })
          .stroke({ color: 0x8c8278, alpha: 0.8, width: 1 });
        resultPanel.position.set(width / 2, height * 0.72);
        resultTimes.position.set(width / 2, height * 0.665);
        resultDifference.position.set(width / 2, height * 0.71);
        remark.position.set(width / 2, height * 0.755);
        resultTimes.style.fontSize = Math.min(17, width * 0.04);
        resultDifference.style.fontSize = Math.min(16, width * 0.038);
        remark.style.fontSize = Math.min(22, width * 0.052);
        drawState(game.getSnapshot());
      }

      function updateScene(snapshot, now) {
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
          face = flip < 0.5 ? "cooked" : "finished";
        } else if (snapshot.phase === "result") {
          face = "finished";
        }

        const flipScale = isWarming || isPresenting
          ? Math.max(0.08, Math.abs(Math.cos(flip * Math.PI)))
          : 1;
        food.setFace(face, heat, baseFoodScale.y * flipScale);
        food.container.scale.x = baseFoodScale.x;

        steam.clear();
        const steamCount = isWarming || isPresenting
          ? 1 + Math.round(heat * 4)
          : 2;
        for (let index = 0; index < steamCount; index += 1) {
          const x = (index - (steamCount - 1) / 2) * 18;
          const sway = Math.sin(now / 580 + index * 1.4) * (4 + heat * 8);
          const rise = 55 + heat * 18;
          steam
            .moveTo(x, -45)
            .bezierCurveTo(x - 8 + sway, -62, x + 10 - sway, -rise, x + sway, -rise - 18)
            .stroke({
              color: 0xffead1,
              alpha: 0.28 + heat * 0.55,
              width: 3 + heat * 1.5,
              cap: "round",
            });
        }

        if (isWarming) {
          hand.rotation = -0.16 - Math.sin(snapshot.flipProgress * Math.PI) * 0.45;
        } else {
          hand.rotation = -0.16;
        }

        const entrance = Math.min((now - enteredAt) / 550, 1);
        const easedEntrance = entrance * entrance * (3 - 2 * entrance);
        waitress.position.x = layoutMetrics.width * (-0.12 + 0.25 * easedEntrance);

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
          ? `ひっくり返したら${snapshot.targetSeconds}秒焼きや〜`
          : "じっくり焼いてや〜";
        bubble.visible = isReady || isWarming;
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
            `目標 ${snapshot.targetSeconds.toFixed(2)}秒　実際 ${snapshot.elapsedSeconds.toFixed(2)}秒`;
          resultDifference.text =
            `差 ${sign}${Math.abs(snapshot.difference).toFixed(2)}秒`;
          remark.text = snapshot.remark;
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
        const offset = split ? compactWidth / 2 + 8 : 0;
        button.position.set(width / 2 - offset, height - 38);
        buttonLabel.position.copyFrom(button.position);
        homeButton.position.set(width / 2 + offset, height - 38);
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
