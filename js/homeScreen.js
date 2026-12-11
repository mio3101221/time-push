import { Container, Graphics, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";
import { TEXT_CONFIG } from "./config.js";
import { fitTextToWidth } from "./fitText.js";
import { createSandal, createShogun } from "./stages/stage1.js";
import { createOkonomiyaki } from "./stages/stage2.js";
import { createHatchling } from "./stages/stage3.js";

function mixColor(from, to, progress) {
  const start = [from >> 16, (from >> 8) & 0xff, from & 0xff];
  const end = [to >> 16, (to >> 8) & 0xff, to & 0xff];
  const channels = start.map((value, index) =>
    Math.round(value + (end[index] - value) * progress));
  return (channels[0] << 16) | (channels[1] << 8) | channels[2];
}

function createShogunHoldingSandal() {
  const shogun = createShogun();
  const sandalVisual = createSandal();
  const sandal = sandalVisual.container;
  const arms = new Graphics()
    .moveTo(-25, -66).lineTo(-18, -64).lineTo(-18, -54)
    .lineTo(-23, -49).lineTo(-30, -57).closePath().fill(0x703949)
    .moveTo(25, -66).lineTo(18, -64).lineTo(18, -54)
    .lineTo(23, -49).lineTo(30, -57).closePath().fill(0x703949)
    .ellipse(-22, -50, 4, 4).fill(0xe3c7a8)
    .ellipse(22, -50, 4, 4).fill(0xe3c7a8);

  sandalVisual.setHeat(0);
  sandal.scale.set(0.32);
  sandal.position.set(0, -49);
  sandal.rotation = Math.PI / 2;
  shogun.addChild(sandal, arms);
  return shogun;
}

export function createHomeScreen(onStart) {
  return {
    showGlobalTitle: false,
    mount(app) {
      const { title: titleConfig, startButton: startButtonConfig } = TEXT_CONFIG.home;
      const background = new Graphics();
      const rays = new Graphics();
      const shogun = createShogunHoldingSandal();
      const okonomiyakiVisual = createOkonomiyaki();
      const okonomiyaki = okonomiyakiVisual.container;
      const chick = createHatchling(false, { includeShellPieces: false });
      const steam = new Graphics();
      const title = new Text({
        text: "あたた名人",
        style: {
          fill: titleConfig.color,
          fontFamily: titleConfig.fontFamily,
          fontSize: titleConfig.baseFontSize,
          dropShadow: {
            color: titleConfig.shadow.color,
            blur: titleConfig.shadow.blur,
            distance: titleConfig.shadow.distance,
            angle: titleConfig.shadow.angle,
          },
        },
      });
      const button = new Graphics();
      const buttonLabel = new Text({
        text: "あたためはじめる",
        style: {
          fill: startButtonConfig.color,
          fontFamily: startButtonConfig.fontFamily,
          fontSize: startButtonConfig.baseFontSize,
          fontWeight: startButtonConfig.fontWeight,
        },
      });
      const animationStartedAt = Date.now();

      okonomiyakiVisual.setFace("finished", 1, 1);
      shogun.pivot.set(0, -52);
      chick.pivot.set(0, -36);
      title.anchor.set(TEXT_CONFIG.centerAnchor);
      buttonLabel.anchor.set(TEXT_CONFIG.centerAnchor);
      button.eventMode = "static";
      button.cursor = "pointer";
      button.on("pointertap", onStart);

      app.stage.addChild(
        background,
        rays,
        shogun,
        okonomiyaki,
        chick,
        steam,
        title,
        button,
        buttonLabel,
      );

      function layout() {
        const { width, height } = app.renderer;
        const topColor = 0xffc276;
        const bottomColor = 0xe85a49;
        background.clear();
        const bands = 40;
        for (let index = 0; index < bands; index += 1) {
          const progress = index / (bands - 1);
          background
            .rect(0, height * index / bands, width, height / bands + 1)
            .fill(mixColor(topColor, bottomColor, progress));
        }

        rays.clear();
        const raysCenterY = height * 0.53;
        const radius = Math.hypot(width, height);
        const count = 18;
        for (let index = 0; index < count; index += 1) {
          const angle = index * Math.PI * 2 / count;
          const spread = Math.PI / count * 0.48;
          rays
            .moveTo(0, 0)
            .lineTo(Math.cos(angle - spread) * radius, Math.sin(angle - spread) * radius)
            .lineTo(Math.cos(angle + spread) * radius, Math.sin(angle + spread) * radius)
            .closePath()
            .fill({ color: 0xffe4a0, alpha: index % 2 === 0 ? 0.16 : 0.08 });
        }
        rays.position.set(width / 2, raysCenterY);

        const scale = Math.min(0.78, width / 420, height / 620);
        const characterScale = Math.min(1, width / 360, height / 520);
        const centerX = width / 2;
        const illustrationCenterY = height * 0.52;
        const orbitRadius = Math.min(width * 0.22, height * 0.15);
        shogun.scale.set(characterScale);
        shogun.position.set(
          centerX + Math.cos(-Math.PI / 2) * orbitRadius,
          illustrationCenterY + Math.sin(-Math.PI / 2) * orbitRadius,
        );
        okonomiyaki.scale.set(scale * 0.6, scale);
        okonomiyaki.position.set(
          centerX + Math.cos(Math.PI / 6) * orbitRadius,
          illustrationCenterY + Math.sin(Math.PI / 6) * orbitRadius,
        );
        chick.scale.set(characterScale);
        chick.position.set(
          centerX + Math.cos(5 * Math.PI / 6) * orbitRadius,
          illustrationCenterY + Math.sin(5 * Math.PI / 6) * orbitRadius,
        );
        steam.position.copyFrom(okonomiyaki.position);
        steam.scale.set(scale);

        const titleFontSize = Math.min(
          titleConfig.maxFontSize,
          width * titleConfig.widthRatio,
        );
        title.style.fontSize = titleFontSize;
        title.position.set(width * titleConfig.xRatio, height * titleConfig.yRatio);
        button.position.set(
          width * startButtonConfig.xRatio,
          height - startButtonConfig.yOffset,
        );
        const buttonWidth = Math.min(300, width - 40);
        button.clear()
          .roundRect(-buttonWidth / 2, -25, buttonWidth, 50, 25)
          .fill(0xffd791)
          .stroke({ color: 0xffe6bd, width: 2 });
        buttonLabel.position.copyFrom(button.position);
        const buttonLabelFontSize = Math.min(
          startButtonConfig.maxFontSize,
          width * startButtonConfig.widthRatio,
        );
        buttonLabel.style.fontSize = buttonLabelFontSize;
        fitTextToWidth(title, width - 40, titleFontSize);
        fitTextToWidth(buttonLabel, buttonWidth - 24, buttonLabelFontSize);
      }

      function drawSteam(time) {
        steam.clear();
        for (let index = 0; index < 3; index += 1) {
          const sway = Math.sin(time * 1.7 + index * 1.4) * 7;
          const x = (index - 1) * 19;
          steam
            .moveTo(x, -40)
            .bezierCurveTo(x - 9 + sway, -55, x + 10 - sway, -72, x + sway, -87)
            .stroke({ color: 0xfff4dd, alpha: 0.78, width: 4, cap: "round" });
        }
      }

      function tick() {
        const now = Date.now();
        const time = (now - animationStartedAt) / 1000;
        rays.rotation = (now % 60000) / 60000 * Math.PI * 2;
        shogun.rotation = time * 0.12;
        okonomiyaki.rotation = -time * 0.14;
        chick.rotation = time * 0.16;
        drawSteam(time);
      }

      layout();
      tick();
      app.renderer.on("resize", layout);
      app.ticker.add(tick);

      return () => {
        app.renderer.off("resize", layout);
        app.ticker.remove(tick);
      };
    },
  };
}
