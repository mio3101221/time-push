import { Container, Graphics, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";

const coldColor = 0x399cf2;
const warmColor = 0xff873d;

function createTarget(previousTarget) {
  if (previousTarget === undefined) {
    return Math.floor(Math.random() * 10) + 1;
  }

  const choice = Math.floor(Math.random() * 9) + 1;
  return choice >= previousTarget ? choice + 1 : choice;
}

function getRemark(difference) {
  if (Math.abs(difference) <= 0.1) {
    return "でかした！";
  }
  return difference < 0 ? "冷たいわ！" : "さては尻に敷いておったな！";
}

function createGame() {
  let targetSeconds = createTarget();
  let phase = "ready";
  let startedAt;
  let elapsedSeconds = 0;
  let remark = "";
  const listeners = new Set();

  function getSnapshot() {
    const elapsed = phase === "warming"
      ? (Date.now() - startedAt) / 1000
      : elapsedSeconds;

    return {
      phase,
      targetSeconds,
      elapsedSeconds: elapsed,
      difference: phase === "result" ? elapsedSeconds - targetSeconds : 0,
      remark,
    };
  }

  function notify() {
    const snapshot = getSnapshot();
    listeners.forEach((listener) => listener(snapshot));
  }

  function reset() {
    targetSeconds = createTarget(targetSeconds);
    phase = "ready";
    startedAt = undefined;
    elapsedSeconds = 0;
    remark = "";
    notify();
  }

  function activate() {
    if (phase === "ready") {
      startedAt = Date.now();
      phase = "warming";
      notify();
      return;
    }

    if (phase === "warming") {
      elapsedSeconds = (Date.now() - startedAt) / 1000;
      phase = "result";
      remark = getRemark(elapsedSeconds - targetSeconds);
      notify();
      return;
    }

    reset();
  }

  function subscribe(listener) {
    listeners.add(listener);
    listener(getSnapshot());
  }

  return {
    activate,
    getSnapshot,
    subscribe,
  };
}

function interpolateColor(progress) {
  const cold = [0x39, 0x9c, 0xf2];
  const warm = [0xff, 0x87, 0x3d];
  const channels = cold.map((start, index) =>
    Math.round(start + (warm[index] - start) * progress));
  return (channels[0] << 16) | (channels[1] << 8) | channels[2];
}

function createText(text, style) {
  const display = new Text({ text, style });
  display.anchor.set(0.5);
  return display;
}

function createSandal() {
  const sandal = new Container();
  const glow = new Graphics()
    .ellipse(0, 10, 70, 90)
    .fill({ color: coldColor, alpha: 0.16 });
  const sole = new Graphics()
    .moveTo(0, -80)
    .bezierCurveTo(34, -74, 51, -35, 46, 15)
    .bezierCurveTo(42, 59, 22, 80, 0, 82)
    .bezierCurveTo(-22, 80, -42, 59, -46, 15)
    .bezierCurveTo(-51, -35, -34, -74, 0, -80)
    .closePath()
    .fill(0xffffff)
    .stroke({ color: 0xf2f5fc, width: 3 });
  const straps = new Graphics()
    .moveTo(0, -24)
    .lineTo(-28, 12)
    .moveTo(0, -24)
    .lineTo(28, 12)
    .stroke({ color: 0xf6e7c9, width: 10, cap: "round", join: "round" })
    .circle(0, -24, 5)
    .fill(0xfff8ea);

  sandal.addChild(glow, sole, straps);
  return {
    container: sandal,
    setHeat(progress) {
      const color = interpolateColor(progress);
      sole.tint = color;
      glow.tint = color;
    },
  };
}

function createStageText(style) {
  return createText("", style);
}

export function createStage1() {
  const game = createGame();

  return {
    mount(app) {
      const subtitle = createText("SHOGUN'S WINTER CHALLENGE", {
        fill: 0x8290a5,
        fontFamily: "sans-serif",
        fontSize: 11,
        letterSpacing: 3,
      });
      const prompt = createStageText({
        fill: 0xffd791,
        fontFamily: "sans-serif",
        fontSize: 30,
        fontWeight: "700",
      });
      const instruction = createStageText({
        fill: 0xb5bfce,
        fontFamily: "sans-serif",
        fontSize: 15,
      });
      const resultTimes = createStageText({
        fill: 0xe7ebf2,
        fontFamily: "sans-serif",
        fontSize: 17,
      });
      const resultDifference = createStageText({
        fill: 0xb5bfce,
        fontFamily: "sans-serif",
        fontSize: 16,
      });
      const remark = createStageText({
        fill: 0xffd791,
        fontFamily: "sans-serif",
        fontSize: 22,
        fontWeight: "700",
      });
      const sandal = createSandal();
      const button = new Graphics();
      const buttonLabel = createStageText({
        fill: 0x111722,
        fontFamily: "sans-serif",
        fontSize: 18,
        fontWeight: "700",
      });
      const divider = new Graphics();

      button.eventMode = "static";
      button.cursor = "pointer";
      button.on("pointertap", () => game.activate());

      app.stage.addChild(
        divider,
        subtitle,
        prompt,
        instruction,
        sandal.container,
        resultTimes,
        resultDifference,
        remark,
        button,
        buttonLabel,
      );

      function layout() {
        const { width, height } = app.renderer;
        const centerX = width / 2;
        divider.clear()
          .rect(Math.min(32, width * 0.08), 77, Math.max(0, width - Math.min(64, width * 0.16)), 1)
          .fill({ color: 0x536178, alpha: 0.55 });

        subtitle.position.set(centerX, 59);
        prompt.position.set(centerX, height * 0.285);
        sandal.container.position.set(centerX, height * 0.51);
        const sandalScale = Math.min(1, height / 520, width / 360);
        sandal.container.scale.set(sandalScale);
        instruction.position.set(centerX, height * 0.765);
        resultTimes.position.set(centerX, height * 0.72);
        resultDifference.position.set(centerX, height * 0.765);
        remark.position.set(centerX, height * 0.815);
        button.position.set(centerX, height - 38);
        buttonLabel.position.copyFrom(button.position);
      }

      function drawState(snapshot) {
        const isReady = snapshot.phase === "ready";
        const isWarming = snapshot.phase === "warming";
        const isResult = snapshot.phase === "result";

        prompt.text = isReady
          ? `${snapshot.targetSeconds}秒あたためよ`
          : isWarming
            ? "ちょうどを狙え"
            : "温めの結果";
        instruction.text = isReady
          ? "感覚を頼りに、ちょうどを狙え"
          : isWarming
            ? "頃合いを見て、もう一度押せ"
            : "";
        buttonLabel.text = isReady
          ? "温め始める"
          : isWarming
            ? "草履を取り出す"
            : "もう一度";

        resultTimes.visible = isResult;
        resultDifference.visible = isResult;
        remark.visible = isResult;
        if (isResult) {
          const sign = snapshot.difference < 0 ? "-" : "+";
          resultTimes.text =
            `目標 ${snapshot.targetSeconds.toFixed(3)}秒　実際 ${snapshot.elapsedSeconds.toFixed(3)}秒`;
          resultDifference.text =
            `差 ${sign}${Math.abs(snapshot.difference).toFixed(3)}秒`;
          remark.text = snapshot.remark;
        }

        const warmth = isReady
          ? 0
          : Math.min(snapshot.elapsedSeconds / snapshot.targetSeconds, 1);
        sandal.setHeat(warmth);
        button.clear()
          .roundRect(-132, -25, 264, 50, 25)
          .fill(0xffd791)
          .stroke({ color: 0xffe6bd, width: 2 });
      }

      layout();
      game.subscribe(drawState);
      app.renderer.on("resize", layout);
      app.ticker.add(() => {
        const snapshot = game.getSnapshot();
        if (snapshot.phase === "warming") {
          sandal.setHeat(Math.min(snapshot.elapsedSeconds / snapshot.targetSeconds, 1));
        }
      });

      document.addEventListener("keydown", (event) => {
        if (event.code !== "Space") {
          return;
        }
        event.preventDefault();
        if (!event.repeat) {
          game.activate();
        }
      });
    },
  };
}
