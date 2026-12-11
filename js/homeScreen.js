import { Container, Graphics, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";
import { TEXT_CONFIG } from "./config.js";
import { fitTextToWidth } from "./fitText.js";

function mixColor(from, to, progress) {
  const start = [from >> 16, (from >> 8) & 0xff, from & 0xff];
  const end = [to >> 16, (to >> 8) & 0xff, to & 0xff];
  const channels = start.map((value, index) =>
    Math.round(value + (end[index] - value) * progress));
  return (channels[0] << 16) | (channels[1] << 8) | channels[2];
}

function drawShogun(container) {
  const ink = 0x4a2635;
  container.addChild(
    new Graphics()
      .moveTo(-39, 0).lineTo(-31, -59).lineTo(-21, -84)
      .lineTo(21, -84).lineTo(31, -59).lineTo(39, 0)
      .closePath().fill(ink),
    new Graphics()
      .moveTo(-28, -59).lineTo(-43, -48).lineTo(-35, -20)
      .lineTo(-17, -31).lineTo(17, -31).lineTo(35, -20)
      .lineTo(43, -48).lineTo(28, -59).closePath().fill(0x9d4650),
    new Graphics().ellipse(0, -89, 15, 18).fill(0xf0c69d),
    new Graphics()
      .ellipse(0, -111, 5, 12).fill(ink)
      .rect(-7, -105, 14, 4).fill(ink),
    new Graphics()
      .moveTo(-14, -66).lineTo(0, -45).lineTo(14, -66)
      .stroke({ color: 0xf0c69d, width: 3 }),
    new Graphics()
      .moveTo(-7, -56).lineTo(0, -28).lineTo(7, -56)
      .closePath().fill(0xe9d2ac),
  );
}

function drawOkonomiyaki(container) {
  container.addChild(
    new Graphics()
      .ellipse(0, 0, 80, 21).fill(0xffebc3)
      .ellipse(0, -12, 69, 20).fill(0x75402d)
      .ellipse(0, -17, 65, 18).fill(0xc87b42)
      .ellipse(0, -23, 61, 16).fill(0xe8a95f)
      .moveTo(-46, -24).bezierCurveTo(-20, -32, 16, -14, 48, -27)
      .stroke({ color: 0x73352d, width: 5, cap: "round" })
      .moveTo(-40, -18).bezierCurveTo(-12, -9, 15, -29, 42, -16)
      .stroke({ color: 0xf3e3bb, width: 3, cap: "round" })
      .circle(-20, -22, 3).fill(0x53704a)
      .circle(5, -12, 3).fill(0x53704a)
      .circle(29, -26, 3).fill(0x53704a),
  );
}

export function createHomeScreen(onStart) {
  return {
    showGlobalTitle: false,
    mount(app) {
      const { title: titleConfig, startButton: startButtonConfig } = TEXT_CONFIG.home;
      const background = new Graphics();
      const rays = new Graphics();
      const shogun = new Container();
      const okonomiyaki = new Container();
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

      drawShogun(shogun);
      drawOkonomiyaki(okonomiyaki);
      title.anchor.set(TEXT_CONFIG.centerAnchor);
      buttonLabel.anchor.set(TEXT_CONFIG.centerAnchor);
      button.eventMode = "static";
      button.cursor = "pointer";
      button.on("pointertap", onStart);

      app.stage.addChild(background, rays, shogun, okonomiyaki, steam, title, button, buttonLabel);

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
        const centerY = height * 0.53;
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
        rays.position.set(width / 2, centerY);

        const scale = Math.min(1, width / 390, height / 570);
        shogun.scale.set(scale);
        shogun.position.set(width * 0.32, height * 0.56);
        okonomiyaki.scale.set(scale);
        okonomiyaki.position.set(width * 0.70, height * 0.57);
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
        rays.rotation = (now % 60000) / 60000 * Math.PI * 2;
        drawSteam(now / 1000);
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
