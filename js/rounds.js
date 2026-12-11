import { Graphics, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";
import { TEXT_CONFIG } from "./config.js";
import { fitTextToWidth } from "./fitText.js";
import { createStage, getStages } from "./stages/index.js";

const roundScore = 100;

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

function createEvaluationScreen(results, onRetry, onHome) {
  const maximum = results.length * roundScore;
  const total = results.reduce((sum, result) => sum + result.score, 0);

  return {
    showGlobalTitle: false,
    mount(app) {
      const {
        heading: headingConfig,
        rows: rowsConfig,
        total: totalConfig,
        rank: rankConfig,
        buttonLabel: buttonLabelConfig,
        button: buttonConfig,
      } = TEXT_CONFIG.evaluation;
      const backdrop = new Graphics();
      const heading = new Text({
        text: "あたため評価",
        style: {
          fill: headingConfig.color,
          fontFamily: headingConfig.fontFamily,
          fontSize: headingConfig.fontSize,
        },
      });
      const rows = results.map((result, index) => {
        const sign = result.difference < 0 ? "-" : "+";
        return new Text({
          text: `ROUND${index + 1} ${result.name}\n目標 ${result.targetSeconds.toFixed(1)}秒　実際 ${result.elapsedSeconds.toFixed(1)}秒\n差 ${sign}${Math.abs(result.difference).toFixed(1)}秒　${result.score}点`,
          style: {
            fill: rowsConfig.color,
            fontFamily: rowsConfig.fontFamily,
            fontSize: rowsConfig.fontSize,
            lineHeight: rowsConfig.lineHeight,
          },
        });
      });
      const totalText = new Text({
        text: `合計 ${total} / ${maximum}点`,
        style: {
          fill: totalConfig.color,
          fontFamily: totalConfig.fontFamily,
          fontSize: totalConfig.fontSize,
          fontWeight: "700",
        },
      });
      const rankText = new Text({
        text: getTitle(total, maximum),
        style: {
          fill: rankConfig.color,
          fontFamily: rankConfig.fontFamily,
          fontSize: rankConfig.fontSize,
        },
      });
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

      [heading, ...rows, totalText, rankText, retryLabel, homeLabel].forEach((text) =>
        text.anchor.set(TEXT_CONFIG.centerAnchor));
      retryButton.eventMode = "static";
      retryButton.cursor = "pointer";
      retryButton.on("pointertap", onRetry);
      homeButton.eventMode = "static";
      homeButton.cursor = "pointer";
      homeButton.on("pointertap", onHome);
      app.stage.addChild(backdrop, heading, ...rows, totalText, rankText, retryButton, homeButton, retryLabel, homeLabel);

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

        const rowStart = height * rowsConfig.startYRatio;
        const rowGap = Math.min(
          rowsConfig.rowGapMax,
          (height * rowsConfig.availableHeightRatio) / Math.max(results.length, 1),
        );
        rows.forEach((row, index) => {
          row.style.fontSize = Math.max(
            rowsConfig.minFontSize,
            Math.min(
              rowsConfig.maxFontSize,
              width * rowsConfig.widthRatio,
              rowGap * rowsConfig.rowGapFontRatio,
            ),
          );
          row.style.lineHeight = Math.min(
            rowsConfig.maxLineHeight,
            rowGap * rowsConfig.lineHeightRowGapRatio,
          );
          row.position.set(
            width * rowsConfig.xRatio,
            rowStart + rowGap * index,
          );
          fitTextToWidth(row, width - 40, row.style.fontSize);
        });

        const summaryY = Math.min(
          height * totalConfig.maxYRatio,
          rowStart + rowGap * results.length + totalConfig.afterRowsGap,
        );
        totalText.style.fontSize = Math.min(
          totalConfig.maxFontSize,
          width * totalConfig.widthRatio,
        );
        totalText.position.set(width * totalConfig.xRatio, summaryY);
        fitTextToWidth(totalText, width - 40, totalText.style.fontSize);
        rankText.style.fontSize = Math.min(
          rankConfig.maxFontSize,
          width * rankConfig.widthRatio,
        );
        rankText.position.set(
          width * rankConfig.xRatio,
          summaryY + rankConfig.yOffset,
        );
        fitTextToWidth(rankText, width - 40, rankText.style.fontSize);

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

      layout();
      app.renderer.on("resize", layout);
      return () => app.renderer.off("resize", layout);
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
            score: calculateRoundScore(result.difference),
          });
          showRound(index + 1);
        },
      }));
    }));
  }

  return { start };
}
