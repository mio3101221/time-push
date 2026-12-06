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
    .fill(0x24364e)
    .rect(0, groundY, width, height - groundY)
    .fill(0x91a7bd);

  addPolygon(scenery, [
    [houseWidth + width * 0.03, groundY],
    [houseWidth + width * 0.10, height * 0.49],
    [houseWidth + width * 0.17, groundY],
  ], 0x19283b);
  addPolygon(scenery, [
    [houseWidth + width * 0.22, groundY],
    [houseWidth + width * 0.29, height * 0.54],
    [houseWidth + width * 0.36, groundY],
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

function createShogun() {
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
  const fan = new Graphics()
    .moveTo(23, -45)
    .lineTo(42, -64)
    .lineTo(53, -41)
    .lineTo(27, -36)
    .closePath()
    .fill(0xe8d6b3)
    .stroke({ color: 0x8c704d, width: 1 })
    .moveTo(28, -40)
    .lineTo(42, -61)
    .moveTo(35, -39)
    .lineTo(47, -53)
    .stroke({ color: 0x9a7956, width: 1 });
  const feet = new Graphics()
    .roundRect(-21, -6, 18, 6, 2)
    .fill(0x171b25)
    .roundRect(4, -6, 18, 6, 2)
    .fill(0x171b25);

  figure.addChild(face, hair, nose, fan, feet);
  return figure;
}

function createServant() {
  const figure = new Container();

  addPolygon(figure, [
    [-5, -24], [10, -23], [21, -5], [14, 0], [-9, 0], [-17, -12],
  ], 0x29374d);
  addPolygon(figure, [
    [-7, -28], [-18, -22], [-36, -16], [-44, -9], [-38, -3],
    [-22, -8], [-3, -13], [9, -20],
  ], 0x39465a);
  addPolygon(figure, [
    [-11, -57], [8, -57], [18, -31], [8, -17], [-13, -22], [-24, -36],
  ], 0x34435a);
  addPolygon(figure, [
    [-13, -48], [-23, -45], [-39, -33], [-34, -27], [-18, -36], [-5, -38],
  ], 0x465269);
  const face = new Graphics().ellipse(-5, -66, 10, 12).fill(0xd9bd9e);
  const hair = new Graphics()
    .ellipse(-5, -76, 10, 4)
    .fill(0x151820)
    .rect(-13, -68, 3, 8)
    .fill(0x151820);
  const nose = createPolygon([
    [-14, -66], [-19, -63], [-14, -61],
  ], 0xd9bd9e);
  const hands = new Graphics()
    .circle(-34, -28, 4)
    .fill(0xd9bd9e)
    .circle(14, -18, 4)
    .fill(0xd9bd9e);

  figure.addChild(face, hair, nose, hands);
  return figure;
}

function createStageText(style) {
  return createText("", style);
}

export function createStage1() {
  const game = createGame();

  return {
    mount(app) {
      const scenery = new Container();
      const snowfall = new Container();
      const shogun = createShogun();
      const servant = createServant();
      const subtitle = createText("SHOGUN'S WINTER CHALLENGE", {
        fill: 0x8290a5,
        fontFamily: "sans-serif",
        fontSize: 11,
        letterSpacing: 3,
      });
      const speechBubble = new Graphics();
      const prompt = createStageText({
        fill: 0x302a29,
        fontFamily: "sans-serif",
        fontSize: 19,
        fontWeight: "700",
      });
      const instruction = createStageText({
        fill: 0x26364b,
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
      const resultPanel = new Graphics();
      const remark = createStageText({
        fill: 0xffd791,
        fontFamily: "sans-serif",
        fontSize: 22,
        fontWeight: "700",
      });
      const sandal = createSandal();
      const sandalTray = new Graphics();
      const button = new Graphics();
      const buttonLabel = createStageText({
        fill: 0x111722,
        fontFamily: "sans-serif",
        fontSize: 18,
        fontWeight: "700",
      });
      const flakes = [];

      button.eventMode = "static";
      button.cursor = "pointer";
      button.on("pointertap", () => game.activate());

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
        subtitle,
        prompt,
        instruction,
        resultPanel,
        resultTimes,
        resultDifference,
        remark,
        button,
        buttonLabel,
      );

      function layout() {
        const { width, height } = app.renderer;
        const centerX = width / 2;
        const houseWidth = drawScenery(scenery, width, height);
        const characterScale = Math.min(1, width / 420, height / 410);
        const bubbleWidth = Math.min(width - 28, width * 0.62, 260);
        const bubbleHeight = 48;
        const bubbleX = width * 0.60;
        const bubbleY = height * 0.31;
        const platformY = height * 0.66;

        sandalTray.clear()
          .roundRect(houseWidth * 0.78, platformY - 5, houseWidth * 0.20, 8, 2)
          .fill(0x594638)
          .stroke({ color: 0xa1845e, width: 1 });
        sandalTray.position.set(0, 0);
        shogun.position.set(width * 0.18, platformY);
        shogun.scale.set(characterScale);
        servant.position.set(width * 0.82, height * 0.78);
        servant.scale.set(characterScale * 0.9);
        const sandalScale = characterScale * 0.45;
        sandal.container.position.set(houseWidth * 0.88, platformY - 82 * sandalScale);
        sandal.container.scale.set(sandalScale);

        speechBubble.clear()
          .moveTo(-bubbleWidth / 2 + 24, bubbleHeight / 2 - 7)
          .lineTo(-bubbleWidth / 2 + 8, bubbleHeight / 2 + 11)
          .lineTo(-bubbleWidth / 2 + 45, bubbleHeight / 2 - 1)
          .closePath()
          .fill(0xeee1c6)
          .roundRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 12)
          .fill(0xeee1c6)
          .stroke({ color: 0x9b896d, width: 2 });
        speechBubble.position.set(bubbleX, bubbleY);
        prompt.position.set(bubbleX, bubbleY);
        subtitle.position.set(centerX, 59);
        instruction.position.set(centerX, height * 0.785);
        resultPanel.clear()
          .roundRect(-Math.min(width - 20, 400) / 2, -39, Math.min(width - 20, 400), 78, 14)
          .fill({ color: 0x17243a, alpha: 0.86 })
          .stroke({ color: 0x718198, alpha: 0.7, width: 1 });
        resultPanel.position.set(centerX, height * 0.75);
        resultTimes.position.set(centerX, height * 0.69);
        resultDifference.position.set(centerX, height * 0.735);
        remark.position.set(centerX, height * 0.78);
        prompt.style.fontSize = Math.min(19, width * 0.048);
        instruction.style.fontSize = Math.min(15, width * 0.038);
        resultTimes.style.fontSize = Math.min(17, width * 0.04);
        resultDifference.style.fontSize = Math.min(16, width * 0.038);
        remark.style.fontSize = Math.min(22, width * 0.052);
        button.position.set(centerX, height - 38);
        buttonLabel.position.copyFrom(button.position);

        flakes.forEach((flake) => {
          flake.dot.position.set(
            houseWidth + flake.xRatio * (width - houseWidth),
            flake.yRatio * height,
          );
        });
      }

      function drawState(snapshot) {
        const isReady = snapshot.phase === "ready";
        const isWarming = snapshot.phase === "warming";
        const isResult = snapshot.phase === "result";

        prompt.text = isReady
          ? `${snapshot.targetSeconds}秒、温めて参れ`
          : isWarming
            ? "頃合いを見て参れ"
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

        resultPanel.visible = isResult;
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
      app.ticker.add((ticker) => {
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
