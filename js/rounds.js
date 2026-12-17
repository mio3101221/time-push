import { Container, Graphics, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";
import { TEXT_CONFIG } from "./config.js";
import { fitTextToWidth } from "./fitText.js";
import { createStage, getStages } from "./stages/index.js?v=mug-center-above-button";
import { createSandal } from "./stages/stage1.js";
import { createOkonomiyaki } from "./stages/stage2.js?v=bubble-right";
import { createHatchling } from "./stages/stage3.js";
import { createEarthIcon } from "./stages/stage5.js?v=earth-only";

const roundScore = 100;
const evaluationRoundNames = {
  1: "草履あたため",
  2: "お好み焼きあたため",
  3: "卵あたため",
  4: "乾杯の場あたため",
  5: "地球温め",
};

export function calculateRoundScore(difference) {
  return Math.max(0, Math.floor(roundScore - Math.abs(difference) * 50));
}

function getTitle(total, maximum) {
  const ratio = total / maximum;
  if (ratio >= 0.9) {
    return "あたた名人";
  }
  if (ratio >= 0.7) {
    return "あたため奉行";
  }
  if (ratio >= 0.5) {
    return "ぬくもり侍";
  }
  if (ratio >= 0.3) {
    return "ぬるま湯浪人";
  }
  return "冷や飯食い";
}

function createRoundIntro(round, index, onComplete) {
  return {
    mount(app) {
      const { number: numberConfig, name: nameConfig } = TEXT_CONFIG.roundIntro;
      const shade = new Graphics()
        .rect(0, 0, app.renderer.width, app.renderer.height)
        .fill({ color: 0x17243a, alpha: 0.86 });
      const label = new Text({
        text: `ROUND${index + 1}`,
        style: {
          fill: numberConfig.color,
          fontFamily: numberConfig.fontFamily,
          fontSize: numberConfig.fontSize,
          fontWeight: numberConfig.fontWeight,
        },
      });
      const name = new Text({
        text: round.roundTitle,
        style: {
          fill: nameConfig.color,
          fontFamily: nameConfig.fontFamily,
          fontSize: nameConfig.fontSize,
          fontWeight: nameConfig.fontWeight,
        },
      });
      label.anchor.set(TEXT_CONFIG.centerAnchor);
      name.anchor.set(TEXT_CONFIG.centerAnchor);
      app.stage.addChild(shade, label, name);

      function layout() {
        const { width, height } = app.renderer;
        shade.clear()
          .rect(0, 0, width, height)
          .fill({ color: 0x17243a, alpha: 0.86 });
        label.style.fontSize = Math.min(
          numberConfig.maxFontSize,
          width * numberConfig.widthRatio,
        );
        name.style.fontSize = Math.min(
          nameConfig.maxFontSize,
          width * nameConfig.widthRatio,
        );
        label.position.set(width * numberConfig.xRatio, height * numberConfig.yRatio);
        name.position.set(width * nameConfig.xRatio, height * nameConfig.yRatio);
        fitTextToWidth(label, width - 40, label.style.fontSize);
        fitTextToWidth(name, width - 40, name.style.fontSize);
      }

      layout();
      app.renderer.on("resize", layout);
      const timeout = setTimeout(onComplete, 1000);
      return () => {
        clearTimeout(timeout);
        app.renderer.off("resize", layout);
      };
    },
  };
}

function getEvaluationScoreColor(score, config) {
  if (score >= config.goldThreshold) {
    return config.scoreColorGold;
  }
  if (score >= config.orangeThreshold) {
    return config.scoreColorOrange;
  }
  if (score >= config.grayThreshold) {
    return config.scoreColorGray;
  }
  return config.scoreColorBlue;
}

function createEvaluationMug() {
  const mug = new Container();
  mug.addChild(
    new Graphics()
      .roundRect(-13, -19, 26, 38, 4)
      .fill(0xe4a52e)
      .roundRect(-13, -19, 26, 38, 4)
      .fill({ color: 0xffffff, alpha: 0.1 })
      .stroke({ color: 0xfff1d0, width: 3 })
      .ellipse(0, -17, 10, 4)
      .fill(0xfff3cf)
      .moveTo(13, -11)
      .bezierCurveTo(27, -13, 27, 11, 13, 9)
      .stroke({ color: 0xfff1d0, width: 4 }),
  );
  return mug;
}

function createEvaluationIcon(stageNumber) {
  if (stageNumber === 1) {
    const sandal = createSandal();
    sandal.setHeat(0);
    return sandal.container;
  }
  if (stageNumber === 2) {
    const okonomiyaki = createOkonomiyaki();
    okonomiyaki.setFace("finished", 1, 1);
    return okonomiyaki.container;
  }
  if (stageNumber === 3) {
    return createHatchling(false, { includeShellPieces: false });
  }
  if (stageNumber === 5) {
    return createEarthIcon();
  }
  return createEvaluationMug();
}

function createEvaluationScreen(results, onRetry, onHome) {
  const maximum = results.length * roundScore;
  const total = results.reduce((sum, result) => sum + result.score, 0);

  return {
    showGlobalTitle: false,
    mount(app) {
      const {
        heading: headingConfig,
        cards: cardsConfig,
        total: totalConfig,
        rank: rankConfig,
        buttonLabel: buttonLabelConfig,
        button: buttonConfig,
      } = TEXT_CONFIG.evaluation;
      const animationStartedAt = Date.now();
      const backdrop = new Graphics();
      const heading = new Text({
        text: "あたため評価",
        style: {
          fill: headingConfig.color,
          fontFamily: headingConfig.fontFamily,
          fontSize: headingConfig.fontSize,
        },
      });
      const cards = results.map((result, index) => {
        const sign = result.difference < 0 ? "-" : "+";
        const stageNumber = result.stageNumber ?? index + 1;
        const icon = createEvaluationIcon(stageNumber);
        const iconBounds = icon.getLocalBounds();
        icon.pivot.set(
          iconBounds.x + iconBounds.width / 2,
          iconBounds.y + iconBounds.height / 2,
        );
        const detail = new Text({
          text: `目標 ${result.targetSeconds.toFixed(2)}秒　実際 ${result.elapsedSeconds.toFixed(2)}秒　差 ${sign}${Math.abs(result.difference).toFixed(2)}秒`,
          style: {
            fill: cardsConfig.detailColor,
            fontFamily: cardsConfig.fontFamily,
            fontSize: cardsConfig.detailFontSize,
          },
        });
        const label = new Text({
          text: `ROUND${index + 1} ${evaluationRoundNames[stageNumber] ?? result.name}`,
          style: {
            fill: cardsConfig.labelColor,
            fontFamily: cardsConfig.fontFamily,
            fontSize: cardsConfig.labelFontSize,
            fontWeight: "700",
          },
        });
        const score = new Text({
          text: `${result.score}点`,
          style: {
            fill: getEvaluationScoreColor(result.score, cardsConfig),
            fontFamily: cardsConfig.fontFamily,
            fontSize: cardsConfig.scoreFontSize,
            fontWeight: "700",
          },
        });
        const panel = new Graphics();
        const progressTrack = new Graphics();
        const progressFill = new Graphics();
        detail.anchor.set(0, TEXT_CONFIG.centerAnchor);
        label.anchor.set(0, TEXT_CONFIG.centerAnchor);
        score.anchor.set(1, TEXT_CONFIG.centerAnchor);
        return {
          detail,
          icon,
          iconBounds,
          label,
          panel,
          progressFill,
          progressTrack,
          result,
          score,
        };
      });
      const totalText = new Text({
        text: `合計 0 / ${maximum}点`,
        style: {
          fill: totalConfig.color,
          fontFamily: totalConfig.fontFamily,
          fontSize: totalConfig.fontSize,
          fontWeight: "700",
        },
      });
      const rankStamp = new Container();
      const rankStampFrame = new Graphics();
      const rankText = new Text({
        text: getTitle(total, maximum),
        style: {
          fill: rankConfig.textColor,
          fontFamily: rankConfig.fontFamily,
          fontSize: totalConfig.fontSize,
          fontWeight: "700",
        },
      });
      rankText.anchor.set(TEXT_CONFIG.centerAnchor);
      rankStamp.addChild(rankStampFrame, rankText);
      rankStamp.rotation = rankConfig.rotation;
      rankStamp.alpha = 0;
      const retryButton = new Graphics();
      const retryLabel = new Text({
        text: "もう一度挑戦",
        style: {
          fill: buttonLabelConfig.color,
          fontFamily: buttonLabelConfig.fontFamily,
          fontSize: buttonLabelConfig.fontSize,
          fontWeight: buttonLabelConfig.fontWeight,
        },
      });
      const homeButton = new Graphics();
      const homeLabel = new Text({
        text: "ホームへ",
        style: {
          fill: buttonLabelConfig.color,
          fontFamily: buttonLabelConfig.fontFamily,
          fontSize: buttonLabelConfig.fontSize,
          fontWeight: buttonLabelConfig.fontWeight,
        },
      });

      [heading, totalText, retryLabel, homeLabel].forEach((text) =>
        text.anchor.set(TEXT_CONFIG.centerAnchor));
      retryButton.eventMode = "static";
      retryButton.cursor = "pointer";
      retryButton.on("pointertap", onRetry);
      homeButton.eventMode = "static";
      homeButton.cursor = "pointer";
      homeButton.on("pointertap", onHome);
      app.stage.addChild(
        backdrop,
        heading,
        ...cards.flatMap((card) => [
          card.panel,
          card.progressTrack,
          card.progressFill,
          card.icon,
          card.label,
          card.score,
          card.detail,
        ]),
        totalText,
        rankStamp,
        retryButton,
        homeButton,
        retryLabel,
        homeLabel,
      );

      function drawButton(button, x, y, width) {
        button.position.set(x, y);
        button.clear()
          .roundRect(-width / 2, -23, width, 46, 23)
          .fill(0xffd791)
          .stroke({ color: 0xffe6bd, width: 2 });
      }

      function layout() {
        const { width, height } = app.renderer;
        backdrop.clear()
          .rect(0, 0, width, height)
          .fill({ color: 0x29354a, alpha: 0.96 });
        heading.style.fontSize = Math.min(
          headingConfig.maxFontSize,
          width * headingConfig.widthRatio,
        );
        heading.position.set(width * headingConfig.xRatio, height * headingConfig.yRatio);
        fitTextToWidth(heading, width - 40, heading.style.fontSize);

        const cardX = cardsConfig.cardHorizontalInset;
        const cardWidth = width - cardX * 2;
        const cardStartY = height * cardsConfig.cardStartYRatio;
        const cardSlotHeight = (height * cardsConfig.cardAreaHeightRatio)
          / Math.max(cards.length, 1);
        const cardHeight = Math.min(
          cardsConfig.cardMaxHeight,
          cardSlotHeight - cardsConfig.progressHeight - cardsConfig.progressGap,
        );
        const progressWidth = Math.max(0, cardWidth - cardsConfig.progressInsetX * 2);
        const detailWidth = Math.max(
          0,
          cardWidth - cardsConfig.iconAreaWidth - cardsConfig.contentRightInset - 8,
        );
        cards.forEach((card, index) => {
          const cardY = cardStartY + cardSlotHeight * index;
          card.panel.clear()
            .roundRect(0, 0, cardWidth, cardHeight, cardsConfig.cardCornerRadius)
            .fill(cardsConfig.cardFill)
            .stroke({ color: cardsConfig.cardBorder, width: 1 });
          card.panel.position.set(cardX, cardY);

          card.icon.position.set(
            cardX + cardsConfig.iconAreaWidth / 2,
            cardY + cardHeight / 2,
          );
          const iconBoxSize = Math.min(
            cardsConfig.iconAreaWidth - cardsConfig.iconInset * 2,
            cardHeight - cardsConfig.iconInset * 2,
          );
          const iconScale = iconBoxSize
            / Math.max(card.iconBounds.width, card.iconBounds.height);
          card.icon.scale.set(iconScale);

          const scoreFontSize = Math.min(
            cardsConfig.scoreMaxFontSize,
            width * cardsConfig.scoreWidthRatio,
            cardHeight * cardsConfig.scoreHeightRatio,
          );
          card.score.style.fontSize = scoreFontSize;
          card.score.position.set(
            cardX + cardWidth - cardsConfig.contentRightInset,
            cardY + cardHeight * cardsConfig.scoreYRatio,
          );
          const labelFontSize = Math.min(
            cardsConfig.labelMaxFontSize,
            width * cardsConfig.labelWidthRatio,
            cardHeight * 0.34,
          );
          card.label.style.fontSize = labelFontSize;
          const scoreWidth = card.score.width;
          const labelX = cardX + cardsConfig.iconAreaWidth + 8;
          const labelMaxWidth = Math.max(
            0,
            cardX + cardWidth - cardsConfig.contentRightInset - scoreWidth - 8 - labelX,
          );
          card.label.position.set(
            labelX,
            cardY + cardHeight * cardsConfig.scoreYRatio,
          );
          fitTextToWidth(card.label, labelMaxWidth, labelFontSize);

          const detailFontSize = Math.min(
            cardsConfig.detailMaxFontSize,
            width * cardsConfig.detailWidthRatio,
            cardSlotHeight * cardsConfig.detailFontHeightRatio,
          );
          card.detail.style.fontSize = detailFontSize;
          card.detail.style.lineHeight = detailFontSize;
          card.detail.position.set(
            cardX + cardsConfig.iconAreaWidth + 8,
            cardY + cardHeight * cardsConfig.detailsYRatio,
          );
          fitTextToWidth(card.detail, detailWidth, detailFontSize);

          const progressX = cardX + cardsConfig.progressInsetX;
          const progressY = cardY + cardHeight - cardsConfig.progressHeight;
          card.progressTrack.clear()
            .roundRect(
              0,
              0,
              progressWidth,
              cardsConfig.progressHeight,
              cardsConfig.progressHeight / 2,
            )
            .fill(cardsConfig.progressTrackColor)
            .position.set(progressX, progressY);
          const scoreProgressWidth = progressWidth * card.result.score / roundScore;
          card.progressFill.clear();
          if (scoreProgressWidth > 0) {
            card.progressFill
              .roundRect(
                0,
                0,
                scoreProgressWidth,
                cardsConfig.progressHeight,
                cardsConfig.progressHeight / 2,
              )
              .fill(getEvaluationScoreColor(card.result.score, cardsConfig))
              .position.set(progressX, progressY);
          }
        });

        totalText.style.fontSize = Math.min(
          totalConfig.maxFontSize,
          width * totalConfig.widthRatio,
        );
        totalText.position.set(
          width * totalConfig.xRatio,
          height * totalConfig.yRatio,
        );
        fitTextToWidth(totalText, width - 40, totalText.style.fontSize);
        const totalBottom = totalText.position.y + totalText.height / 2;
        const buttonTop = height - buttonConfig.yOffset - 23;
        const availableStampHeight = buttonTop - totalBottom;
        const rotationSin = Math.abs(Math.sin(rankConfig.rotation));
        const rotationCos = Math.abs(Math.cos(rankConfig.rotation));
        const stampWidthForMinHeight = (
          availableStampHeight
          - rankConfig.stampGap * 2
          - rankConfig.stampMinHeight * rotationCos
        ) / rotationSin;
        const stampWidth = Math.max(0, Math.min(
          rankConfig.stampMaxWidth,
          width * rankConfig.stampWidthRatio,
          stampWidthForMinHeight,
        ));
        const stampHeight = Math.max(rankConfig.stampMinHeight, Math.min(
          rankConfig.stampMaxHeight,
          (
            availableStampHeight
            - stampWidth * rotationSin
            - rankConfig.stampGap * 2
          ) / rotationCos,
        ));
        rankStampFrame.clear()
          .rect(
            -stampWidth / 2,
            -stampHeight / 2,
            stampWidth,
            stampHeight,
          )
          .fill(rankConfig.color);
        rankText.style.fontSize = totalText.style.fontSize;
        rankText.position.set(0, 0);
        fitTextToWidth(
          rankText,
          stampWidth - rankConfig.stampTextInsetX * 2,
          totalText.style.fontSize,
        );
        rankStamp.position.set(
          width * rankConfig.xRatio,
          (totalBottom + buttonTop) / 2,
        );

        const buttonWidth = Math.min(180, (width - 36) / 2);
        drawButton(
          retryButton,
          width * buttonConfig.xRatio - buttonWidth / 2 - buttonConfig.splitGap,
          height - buttonConfig.yOffset,
          buttonWidth,
        );
        drawButton(
          homeButton,
          width * buttonConfig.xRatio + buttonWidth / 2 + buttonConfig.splitGap,
          height - buttonConfig.yOffset,
          buttonWidth,
        );
        retryLabel.position.copyFrom(retryButton.position);
        homeLabel.position.copyFrom(homeButton.position);
        retryLabel.style.fontSize = Math.min(
          buttonLabelConfig.maxFontSize,
          width * buttonLabelConfig.widthRatio,
        );
        homeLabel.style.fontSize = Math.min(
          buttonLabelConfig.maxFontSize,
          width * buttonLabelConfig.widthRatio,
        );
        fitTextToWidth(retryLabel, buttonWidth - 24, retryLabel.style.fontSize);
        fitTextToWidth(homeLabel, buttonWidth - 24, homeLabel.style.fontSize);
      }

      function animateSummary() {
        const elapsed = Date.now() - animationStartedAt;
        const progress = Math.min(elapsed / totalConfig.countUpDuration, 1);
        const easedProgress = 1 - (1 - progress) ** 3;
        totalText.text = `合計 ${Math.floor(total * easedProgress)} / ${maximum}点`;

        const stampProgress = Math.min(
          Math.max((elapsed - totalConfig.countUpDuration) / rankConfig.stampDuration, 0),
          1,
        );
        const stampScale = 0.68 + stampProgress * 0.32;
        rankStamp.scale.set(stampScale);
        rankStamp.alpha = stampProgress;
      }

      layout();
      animateSummary();
      app.renderer.on("resize", layout);
      app.ticker.add(animateSummary);
      return () => {
        app.renderer.off("resize", layout);
        app.ticker.remove(animateSummary);
      };
    },
  };
}

export function createRoundFlow(scene, onHome) {
  const rounds = getStages();
  if (rounds.length === 0) {
    throw new Error("Cannot start a round with no registered stages.");
  }

  let results = [];

  function start() {
    results = [];
    showRound(0);
  }

  function showEvaluation() {
    scene.show(createEvaluationScreen(results, start, onHome));
  }

  function showRound(index) {
    if (index >= rounds.length) {
      showEvaluation();
      return;
    }

    const round = rounds[index];
    scene.show(createRoundIntro(round, index, () => {
      scene.show(createStage(round.number, {
        resultActionLabel: index === rounds.length - 1 ? "結果を見る" : "次へ",
        onResult(result) {
          results.push({
            ...result,
            name: round.name,
            stageNumber: round.number,
            score: calculateRoundScore(result.difference),
          });
          showRound(index + 1);
        },
      }));
    }));
  }

  return { start };
}
