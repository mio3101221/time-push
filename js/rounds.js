import { Graphics, Text } from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";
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
      const shade = new Graphics()
        .rect(0, 0, app.renderer.width, app.renderer.height)
        .fill({ color: 0x17243a, alpha: 0.86 });
      const label = new Text({
        text: `ROUND${index + 1}`,
        style: {
          fill: 0xffd791,
          fontFamily: "sans-serif",
          fontSize: 44,
          fontWeight: "700",
        },
      });
      const name = new Text({
        text: round.roundTitle,
        style: {
          fill: 0xf5f2ec,
          fontFamily: "sans-serif",
          fontSize: 28,
          fontWeight: "700",
        },
      });
      label.anchor.set(0.5);
      name.anchor.set(0.5);
      app.stage.addChild(shade, label, name);

      function layout() {
        const { width, height } = app.renderer;
        shade.clear()
          .rect(0, 0, width, height)
          .fill({ color: 0x17243a, alpha: 0.86 });
        label.style.fontSize = Math.min(48, width * 0.12);
        name.style.fontSize = Math.min(30, width * 0.075);
        label.position.set(width / 2, height * 0.43);
        name.position.set(width / 2, height * 0.56);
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
      const backdrop = new Graphics();
      const heading = new Text({
        text: "あたため評価",
        style: {
          fill: 0xfff4d8,
          fontFamily: '"Yuji Boku", serif',
          fontSize: 34,
        },
      });
      const rows = results.map((result, index) => {
        const sign = result.difference < 0 ? "-" : "+";
        return new Text({
          text: `ROUND${index + 1} ${result.name}\n目標 ${result.targetSeconds.toFixed(2)}秒　実際 ${result.elapsedSeconds.toFixed(2)}秒\n差 ${sign}${Math.abs(result.difference).toFixed(2)}秒　${result.score}点`,
          style: {
            fill: 0xf5f2ec,
            fontFamily: "sans-serif",
            fontSize: 15,
            lineHeight: 20,
          },
        });
      });
      const totalText = new Text({
        text: `合計 ${total} / ${maximum}点`,
        style: {
          fill: 0xffd791,
          fontFamily: "sans-serif",
          fontSize: 22,
          fontWeight: "700",
        },
      });
      const rankText = new Text({
        text: getTitle(total, maximum),
        style: {
          fill: 0xfff4d8,
          fontFamily: '"Yuji Boku", serif',
          fontSize: 30,
        },
      });
      const retryButton = new Graphics();
      const retryLabel = new Text({
        text: "もう一度挑戦",
        style: { fill: 0x3e2830, fontFamily: "sans-serif", fontSize: 15, fontWeight: "700" },
      });
      const homeButton = new Graphics();
      const homeLabel = new Text({
        text: "ホームへ",
        style: { fill: 0x3e2830, fontFamily: "sans-serif", fontSize: 15, fontWeight: "700" },
      });

      [heading, ...rows, totalText, rankText, retryLabel, homeLabel].forEach((text) =>
        text.anchor.set(0.5));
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
        heading.style.fontSize = Math.min(36, width * 0.09);
        heading.position.set(width / 2, height * 0.12);

        const rowStart = height * 0.22;
        const rowGap = Math.min(
          64,
          (height * 0.38) / Math.max(results.length, 1),
        );
        rows.forEach((row, index) => {
          row.style.fontSize = Math.max(9, Math.min(15, width * 0.041, rowGap * 0.23));
          row.style.lineHeight = Math.min(18, rowGap * 0.29);
          row.position.set(width / 2, rowStart + rowGap * index);
        });

        const summaryY = Math.min(height * 0.66, rowStart + rowGap * results.length + 8);
        totalText.style.fontSize = Math.min(23, width * 0.058);
        totalText.position.set(width / 2, summaryY);
        rankText.style.fontSize = Math.min(32, width * 0.08);
        rankText.position.set(width / 2, summaryY + 40);

        const buttonWidth = Math.min(180, (width - 36) / 2);
        drawButton(retryButton, width / 2 - buttonWidth / 2 - 8, height - 42, buttonWidth);
        drawButton(homeButton, width / 2 + buttonWidth / 2 + 8, height - 42, buttonWidth);
        retryLabel.position.copyFrom(retryButton.position);
        homeLabel.position.copyFrom(homeButton.position);
        retryLabel.style.fontSize = Math.min(16, width * 0.04);
        homeLabel.style.fontSize = Math.min(16, width * 0.04);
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
