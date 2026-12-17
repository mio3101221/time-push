export const TEXT_CONFIG = {
  centerAnchor: 0.5, // 全画面の文字を中央基準で配置するアンカー位置
  globalTitle: {
    color: 0xf5f2ec, // 共通タイトル「あたた名人」の文字色
    fontFamily: '"Yuji Boku", serif',
    fontSize: 32, // 共通タイトル「あたた名人」の文字サイズ
    xRatio: 0.5, // 共通タイトル「あたた名人」の横位置（画面幅に対する割合）
    y: 34, // 共通タイトル「あたた名人」の上端からの位置
  },
  home: {
    title: {
      color: 0xfff4d8, // ホーム画面タイトル「あたた名人」の文字色
      fontFamily: '"Yuji Boku", serif',
      baseFontSize: 64, // ホーム画面タイトル「あたた名人」の初期文字サイズ
      maxFontSize: 72, // ホーム画面タイトル「あたた名人」の最大文字サイズ
      widthRatio: 0.17, // ホーム画面タイトル「あたた名人」の幅に応じた文字サイズ
      xRatio: 0.5, // ホーム画面タイトル「あたた名人」の横位置
      yRatio: 0.16, // ホーム画面タイトル「あたた名人」の縦位置
      shadow: {
        color: 0xa64032, // ホーム画面タイトルの影の色
        blur: 4, // ホーム画面タイトルの影のぼかし幅
        distance: 3, // ホーム画面タイトルの影のずらし幅
        angle: Math.PI / 2, // ホーム画面タイトルの影をずらす向き
      },
    },
    startButton: {
      color: 0x3e2830, // ホーム画面「あたためはじめる」の文字色
      fontFamily: "sans-serif",
      baseFontSize: 18, // ホーム画面「あたためはじめる」の初期文字サイズ
      maxFontSize: 19, // ホーム画面「あたためはじめる」の最大文字サイズ
      widthRatio: 0.05, // ホーム画面「あたためはじめる」の幅に応じた文字サイズ
      fontWeight: "700",
      xRatio: 0.5, // ホーム画面「あたためはじめる」の横位置
      yOffset: 48, // ホーム画面「あたためはじめる」の下端からの配置位置
    },
  },
  stage1: {
    prompt: {
      color: 0x302a29, // ステージ1のお題・操作案内の文字色
      fontFamily: "sans-serif",
      fontSize: 19, // ステージ1のお題・操作案内の初期文字サイズ
      maxFontSize: 19, // ステージ1のお題・操作案内の最大文字サイズ
      widthRatio: 0.048, // ステージ1のお題・操作案内の幅に応じた文字サイズ
      textInsetX: 32, // ステージ1の吹き出し内側に残す文字の左右の余白
      secondsGap: 8, // ステージ1のお題で秒数と前後の文字の間隔
      fontWeight: "700",
      xRatio: 0.60, // ステージ1のお題の吹き出しと文字の横位置
      yRatio: 0.31, // ステージ1のお題の吹き出しと文字の縦位置
      bubbleWidthRatio: 0.72, // ステージ1のお題の吹き出し幅の画面比
      bubbleMaxWidth: 310, // ステージ1のお題の吹き出しの最大幅
      bubbleHeight: 64, // ステージ1のお題の吹き出しの高さ
    },
    resultTimes: {
      color: 0xe7ebf2, // ステージ1結果画面の目標・実際の時間の文字色
      fontFamily: "sans-serif",
      fontSize: 17, // ステージ1結果画面の目標・実際の時間の初期文字サイズ
      maxFontSize: 17, // ステージ1結果画面の目標・実際の時間の最大文字サイズ
      widthRatio: 0.04, // ステージ1結果画面の目標・実際の時間の幅に応じた文字サイズ
      xRatio: 0.5, // ステージ1結果画面の目標・実際の時間の横位置
    },
    resultDifference: {
      color: 0xb5bfce, // ステージ1結果画面の差の文字色
      fontFamily: "sans-serif",
      fontSize: 16, // ステージ1結果画面の差の初期文字サイズ
      maxFontSize: 16, // ステージ1結果画面の差の最大文字サイズ
      widthRatio: 0.038, // ステージ1結果画面の差の幅に応じた文字サイズ
      xRatio: 0.5, // ステージ1結果画面の差の横位置
    },
    remark: {
      color: 0xffd791, // ステージ1結果画面の将軍の一言の文字色
      fontFamily: "sans-serif",
      fontSize: 22, // ステージ1結果画面の将軍の一言の初期文字サイズ
      maxFontSize: 22, // ステージ1結果画面の将軍の一言の最大文字サイズ
      widthRatio: 0.052, // ステージ1結果画面の将軍の一言の幅に応じた文字サイズ
      fontWeight: "700",
      xRatio: 0.5, // ステージ1結果画面の将軍の一言の横位置
    },
    resultPanel: {
      height: 90, // ステージ1の結果枠の高さ
      centerYRatio: 0.75, // ステージ1の結果枠の基本の縦位置
      bottomGap: 8, // ステージ1の結果枠と操作ボタンの間隔
      textInsetX: 24, // ステージ1結果文字の左右の余白
      timesOffsetY: -28, // ステージ1結果枠内の目標・実際の時間の縦位置
      differenceOffsetY: -2, // ステージ1結果枠内の差の縦位置
      remarkOffsetY: 25, // ステージ1結果枠内の将軍の一言の縦位置
    },
    buttonLabel: {
      color: 0x111722, // ステージ1の操作・結果ボタンの文字色
      fontFamily: "sans-serif",
      fontSize: 18, // ステージ1の操作・結果ボタンの文字サイズ
      fontWeight: "700",
    },
    homeButtonLabel: {
      color: 0x111722, // ステージ1の「ホームへ」ボタンの文字色
      fontFamily: "sans-serif",
      fontSize: 16, // ステージ1の「ホームへ」ボタンの文字サイズ
      fontWeight: "700",
    },
    button: {
      xRatio: 0.5, // ステージ1の操作・結果ボタン文字の横位置
      yOffset: 38, // ステージ1の操作・結果ボタン文字の下端からの配置位置
      splitGap: 8, // ステージ1で「次へ」と「ホームへ」を並べる間隔
      textInsetX: 24, // ステージ1のボタン内側に残す文字の左右の余白
    },
  },
  stage2: {
    prompt: {
      color: 0x392b27, // ステージ2のお題・操作案内の文字色
      fontFamily: "sans-serif",
      fontSize: 16, // ステージ2のお題・操作案内の初期文字サイズ
      maxFontSize: 16, // ステージ2のお題・操作案内の最大文字サイズ
      widthRatio: 0.042, // ステージ2のお題・操作案内の幅に応じた文字サイズ
      textInsetX: 32, // ステージ2の吹き出し内側に残す文字の左右の余白
      secondsGap: 8, // ステージ2のお題で秒数と前後の文字の間隔
      fontWeight: "700",
      xRatio: 0.58, // ステージ2のお題の吹き出しと文字の横位置
      yRatio: 0.29, // ステージ2のお題の吹き出しと文字の縦位置
      bubbleWidthRatio: 0.72, // ステージ2のお題の吹き出し幅の画面比
      bubbleMaxWidth: 310, // ステージ2のお題の吹き出しの最大幅
      bubbleHeight: 64, // ステージ2のお題の吹き出しの高さ
    },
    resultTimes: {
      color: 0xe7ebf2, // ステージ2結果画面の目標・実際の時間の文字色
      fontFamily: "sans-serif",
      fontSize: 17, // ステージ2結果画面の目標・実際の時間の初期文字サイズ
      maxFontSize: 17, // ステージ2結果画面の目標・実際の時間の最大文字サイズ
      widthRatio: 0.04, // ステージ2結果画面の目標・実際の時間の幅に応じた文字サイズ
      xRatio: 0.5, // ステージ2結果画面の目標・実際の時間の横位置
    },
    resultDifference: {
      color: 0xb5bfce, // ステージ2結果画面の差の文字色
      fontFamily: "sans-serif",
      fontSize: 16, // ステージ2結果画面の差の初期文字サイズ
      maxFontSize: 16, // ステージ2結果画面の差の最大文字サイズ
      widthRatio: 0.038, // ステージ2結果画面の差の幅に応じた文字サイズ
      xRatio: 0.5, // ステージ2結果画面の差の横位置
    },
    remark: {
      color: 0xffd791, // ステージ2結果画面の店員さんの一言の文字色
      fontFamily: "sans-serif",
      fontSize: 22, // ステージ2結果画面の店員さんの一言の初期文字サイズ
      maxFontSize: 22, // ステージ2結果画面の店員さんの一言の最大文字サイズ
      widthRatio: 0.052, // ステージ2結果画面の店員さんの一言の幅に応じた文字サイズ
      fontWeight: "700",
      xRatio: 0.5, // ステージ2結果画面の店員さんの一言の横位置
    },
    resultPanel: {
      height: 90, // ステージ2の結果枠の高さ
      centerYRatio: 0.72, // ステージ2の結果枠の基本の縦位置
      bottomGap: 8, // ステージ2の結果枠と操作ボタンの間隔
      textInsetX: 24, // ステージ2結果文字の左右の余白
      timesOffsetY: -28, // ステージ2結果枠内の目標・実際の時間の縦位置
      differenceOffsetY: -2, // ステージ2結果枠内の差の縦位置
      remarkOffsetY: 25, // ステージ2結果枠内の店員さんの一言の縦位置
    },
    buttonLabel: {
      color: 0x111722, // ステージ2の操作・結果ボタンの文字色
      fontFamily: "sans-serif",
      fontSize: 18, // ステージ2の操作・結果ボタンの文字サイズ
      fontWeight: "700",
    },
    homeButtonLabel: {
      color: 0x111722, // ステージ2の「ホームへ」ボタンの文字色
      fontFamily: "sans-serif",
      fontSize: 16, // ステージ2の「ホームへ」ボタンの文字サイズ
      fontWeight: "700",
    },
    button: {
      xRatio: 0.5, // ステージ2の操作・結果ボタン文字の横位置
      yOffset: 38, // ステージ2の操作・結果ボタン文字の下端からの配置位置
      splitGap: 8, // ステージ2で「次へ」と「ホームへ」を並べる間隔
      textInsetX: 24, // ステージ2のボタン内側に残す文字の左右の余白
    },
  },
  stage3: {
    prompt: {
      color: 0x3c3028, // ステージ3のお題・操作案内の文字色
      fontFamily: "sans-serif",
      fontSize: 17, // ステージ3のお題・操作案内の初期文字サイズ
      maxFontSize: 17, // ステージ3のお題・操作案内の最大文字サイズ
      widthRatio: 0.043, // ステージ3のお題・操作案内の幅に応じた文字サイズ
      textInsetX: 32, // ステージ3の吹き出し内側に残す文字の左右の余白
      secondsGap: 8, // ステージ3のお題で秒数と前後の文字の間隔
      fontWeight: "700",
      xRatio: 0.46, // ステージ3のお題の吹き出しと文字の横位置
      yRatio: 0.30, // ステージ3のお題の吹き出しと文字の縦位置
      bubbleWidthRatio: 0.72, // ステージ3のお題の吹き出し幅の画面比
      bubbleMaxWidth: 310, // ステージ3のお題の吹き出しの最大幅
      bubbleHeight: 64, // ステージ3のお題の吹き出しの高さ
    },
    resultTimes: {
      color: 0xe7ebf2, // ステージ3結果画面の目標・実際の時間の文字色
      fontFamily: "sans-serif",
      fontSize: 17, // ステージ3結果画面の目標・実際の時間の初期文字サイズ
      maxFontSize: 17, // ステージ3結果画面の目標・実際の時間の最大文字サイズ
      widthRatio: 0.04, // ステージ3結果画面の目標・実際の時間の幅に応じた文字サイズ
      xRatio: 0.5, // ステージ3結果画面の目標・実際の時間の横位置
    },
    resultDifference: {
      color: 0xb5bfce, // ステージ3結果画面の差の文字色
      fontFamily: "sans-serif",
      fontSize: 16, // ステージ3結果画面の差の初期文字サイズ
      maxFontSize: 16, // ステージ3結果画面の差の最大文字サイズ
      widthRatio: 0.038, // ステージ3結果画面の差の幅に応じた文字サイズ
      xRatio: 0.5, // ステージ3結果画面の差の横位置
    },
    remark: {
      color: 0xffd791, // ステージ3結果画面のおじいさんの一言の文字色
      fontFamily: "sans-serif",
      fontSize: 20, // ステージ3結果画面のおじいさんの一言の初期文字サイズ
      maxFontSize: 20, // ステージ3結果画面のおじいさんの一言の最大文字サイズ
      widthRatio: 0.048, // ステージ3結果画面のおじいさんの一言の幅に応じた文字サイズ
      fontWeight: "700",
      xRatio: 0.5, // ステージ3結果画面のおじいさんの一言の横位置
    },
    resultPanel: {
      height: 90, // ステージ3の結果枠の高さ
      centerYRatio: 0.72, // ステージ3の結果枠の基本の縦位置
      bottomGap: 8, // ステージ3の結果枠と操作ボタンの間隔
      textInsetX: 24, // ステージ3結果文字の左右の余白
      timesOffsetY: -28, // ステージ3結果枠内の目標・実際の時間の縦位置
      differenceOffsetY: -2, // ステージ3結果枠内の差の縦位置
      remarkOffsetY: 25, // ステージ3結果枠内のおじいさんの一言の縦位置
    },
    buttonLabel: {
      color: 0x111722, // ステージ3の操作・結果ボタンの文字色
      fontFamily: "sans-serif",
      fontSize: 18, // ステージ3の操作・結果ボタンの文字サイズ
      fontWeight: "700",
    },
    homeButtonLabel: {
      color: 0x111722, // ステージ3の「ホームへ」ボタンの文字色
      fontFamily: "sans-serif",
      fontSize: 16, // ステージ3の「ホームへ」ボタンの文字サイズ
      fontWeight: "700",
    },
    button: {
      xRatio: 0.5, // ステージ3の操作・結果ボタン文字の横位置
      yOffset: 38, // ステージ3の操作・結果ボタン文字の下端からの配置位置
      splitGap: 8, // ステージ3で「次へ」と「ホームへ」を並べる間隔
      textInsetX: 24, // ステージ3のボタン内側に残す文字の左右の余白
    },
  },
  stage4: {
    prompt: {
      color: 0x392b27, // ステージ4のお題の文字色
      fontFamily: "sans-serif",
      fontSize: 17, // ステージ4のお題の初期文字サイズ
      maxFontSize: 18, // ステージ4のお題の最大文字サイズ
      widthRatio: 0.045, // ステージ4のお題の幅に応じた文字サイズ
      lineHeight: 22, // ステージ4のお題の行送り
      xRatio: 0.5, // ステージ4のお題の横位置
      yRatio: 0.25, // ステージ4のお題の縦位置
      bubbleWidthRatio: 0.92, // ステージ4のお題の吹き出し幅の画面比
      bubbleMaxWidth: 380, // ステージ4のお題の吹き出しの最大幅
      bubbleHeight: 76, // ステージ4のお題の吹き出しの高さ
      textInsetX: 24, // ステージ4のお題の吹き出し内側に残す文字の左右の余白
    },
    toast: {
      color: 0xfff0c4, // ステージ4の乾杯演出の文字色
      fontFamily: "sans-serif",
      fontSize: 24, // ステージ4の乾杯演出の文字サイズ
      maxFontSize: 32, // ステージ4の乾杯演出の最大文字サイズ
      widthRatio: 0.08, // ステージ4の乾杯演出の幅に応じた文字サイズ
      shadowBlur: 4, // ステージ4の乾杯演出の文字影のぼかし幅
      shadowDistance: 2, // ステージ4の乾杯演出の文字影のずらし幅
      xRatio: 0.5, // ステージ4の乾杯演出の横位置
      yRatio: 0.32, // ステージ4の乾杯演出の縦位置
    },
    resultTimes: {
      color: 0xf5f2ec, // ステージ4結果画面の目標・実際の時間の文字色
      fontFamily: "sans-serif",
      fontSize: 16, // ステージ4結果画面の目標・実際の時間の初期文字サイズ
      maxFontSize: 17, // ステージ4結果画面の目標・実際の時間の最大文字サイズ
      widthRatio: 0.043, // ステージ4結果画面の目標・実際の時間の幅に応じた文字サイズ
      xRatio: 0.5, // ステージ4結果画面の目標・実際の時間の横位置
    },
    resultDifference: {
      color: 0xb5bfce, // ステージ4結果画面の差の文字色
      fontFamily: "sans-serif",
      fontSize: 16, // ステージ4結果画面の差の初期文字サイズ
      maxFontSize: 16, // ステージ4結果画面の差の最大文字サイズ
      widthRatio: 0.04, // ステージ4結果画面の差の幅に応じた文字サイズ
      xRatio: 0.5, // ステージ4結果画面の差の横位置
    },
    remark: {
      color: 0xffd791, // ステージ4結果画面の幹事の一言の文字色
      fontFamily: "sans-serif",
      fontSize: 19, // ステージ4結果画面の幹事の一言の初期文字サイズ
      maxFontSize: 21, // ステージ4結果画面の幹事の一言の最大文字サイズ
      widthRatio: 0.05, // ステージ4結果画面の幹事の一言の幅に応じた文字サイズ
      fontWeight: "700",
      xRatio: 0.5, // ステージ4結果画面の幹事の一言の横位置
    },
    resultPanel: {
      height: 104, // ステージ4の結果枠の高さ
      centerYRatio: 0.72, // ステージ4の結果枠の縦位置
      bottomGap: 8, // ステージ4の結果枠と操作ボタンの間隔
      textInsetX: 24, // ステージ4結果文字の左右の余白
      timesOffsetY: -34, // ステージ4結果枠内の目標・実際の時間の縦位置
      differenceOffsetY: -7, // ステージ4結果枠内の差の縦位置
      remarkOffsetY: 28, // ステージ4結果枠内の幹事の一言の縦位置
    },
    buttonLabel: {
      color: 0x111722, // ステージ4の操作・結果ボタンの文字色
      fontFamily: "sans-serif",
      fontSize: 18, // ステージ4の操作・結果ボタンの文字サイズ
      fontWeight: "700",
    },
    homeButtonLabel: {
      color: 0x111722, // ステージ4の「ホームへ」ボタンの文字色
      fontFamily: "sans-serif",
      fontSize: 16, // ステージ4の「ホームへ」ボタンの文字サイズ
      fontWeight: "700",
    },
    button: {
      xRatio: 0.5, // ステージ4の操作・結果ボタン文字の横位置
      yOffset: 38, // ステージ4の操作・結果ボタン文字の下端からの配置位置
      splitGap: 8, // ステージ4で「次へ」と「ホームへ」を並べる間隔
      textInsetX: 24, // ステージ4のボタン内側に残す文字の左右の余白
    },
    foregroundMug: {
      xRatio: 0.5,
      bottomGap: 92,
      scale: 1.35,
    },
  },
  stage5: {
    prompt: {
      color: 0x392b27,
      fontFamily: "sans-serif",
      fontSize: 18,
      maxFontSize: 19,
      widthRatio: 0.048,
      xRatio: 0.5,
      yRatio: 0.33,
      bubbleWidthRatio: 0.92,
      bubbleMaxWidth: 390,
      bubbleHeight: 58,
      textInsetX: 24,
    },
    resultTimes: {
      color: 0xf5f2ec,
      fontFamily: "sans-serif",
      fontSize: 16,
      maxFontSize: 17,
      widthRatio: 0.043,
      xRatio: 0.5,
    },
    resultDifference: {
      color: 0xb5bfce,
      fontFamily: "sans-serif",
      fontSize: 16,
      maxFontSize: 16,
      widthRatio: 0.04,
      xRatio: 0.5,
    },
    resultSpeech: {
      color: 0xffd791,
      fontFamily: "sans-serif",
      fontSize: 17,
      maxFontSize: 18,
      widthRatio: 0.045,
      xRatio: 0.5,
    },
    resultPanel: {
      fill: 0x26374a,
      border: 0xc5a67c,
      height: 118,
      maxWidth: 400,
      centerYRatio: 0.75,
      bottomGap: 8,
      textInsetX: 32,
      timesOffsetY: -39,
      differenceOffsetY: -10,
      speechOffsetY: 27,
    },
    buttonLabel: {
      color: 0x111722,
      fontFamily: "sans-serif",
      fontSize: 18,
      fontWeight: "700",
    },
    homeButtonLabel: {
      color: 0x111722,
      fontFamily: "sans-serif",
      fontSize: 16,
      fontWeight: "700",
    },
    button: {
      fill: 0xffd791,
      border: 0xffe6bd,
      xRatio: 0.5,
      homeXRatio: 0.5,
      yOffset: 38,
      height: 48,
      maxWidth: 264,
      horizontalInset: 16,
      textInsetX: 24,
    },
    layout: {
      sunXRatio: 0.15,
      sunYRatio: 0.17,
      godXRatio: 0.83,
      godYRatio: 0.16,
      earthXRatio: 0.5,
      earthYRatio: 0.61,
      earthRadiusWidthRatio: 0.27,
      earthRadiusHeightRatio: 0.22,
      resultPanelXRatio: 0.5,
      godWidthRatio: 0.21,
      godMaxWidth: 96,
      godAspectRatio: 800 / 686,
      mammothWidth: 120,
      mammothAspectRatio: 434 / 460,
      mammothScaleRatio: 0.65,
    },
  },
  roundIntro: {
    number: {
      color: 0xffd791, // ROUND番号の文字色
      fontFamily: "sans-serif",
      fontSize: 44, // ROUND番号の初期文字サイズ
      maxFontSize: 48, // ROUND番号の最大文字サイズ
      widthRatio: 0.12, // ROUND番号の幅に応じた文字サイズ
      fontWeight: "700",
      xRatio: 0.5, // ROUND番号の横位置
      yRatio: 0.43, // ROUND番号の縦位置
    },
    name: {
      color: 0xf5f2ec, // ラウンドのお題名の文字色
      fontFamily: "sans-serif",
      fontSize: 28, // ラウンドのお題名の初期文字サイズ
      maxFontSize: 30, // ラウンドのお題名の最大文字サイズ
      widthRatio: 0.075, // ラウンドのお題名の幅に応じた文字サイズ
      fontWeight: "700",
      xRatio: 0.5, // ラウンドのお題名の横位置
      yRatio: 0.56, // ラウンドのお題名の縦位置
    },
  },
  evaluation: {
    heading: {
      color: 0xfff4d8, // 評価画面の「あたため評価」の文字色
      fontFamily: '"Yuji Boku", serif',
      fontSize: 34, // 評価画面の「あたため評価」の初期文字サイズ
      maxFontSize: 36, // 評価画面の「あたため評価」の最大文字サイズ
      widthRatio: 0.09, // 評価画面の「あたため評価」の幅に応じた文字サイズ
      xRatio: 0.5, // 評価画面の「あたため評価」の横位置
      yRatio: 0.1, // 評価画面の「あたため評価」の縦位置
    },
    cards: {
      detailColor: 0xf5f2ec, // 評価画面のカード内詳細の文字色
      fontFamily: "sans-serif",
      detailFontSize: 12, // 評価画面のカード内詳細の初期文字サイズ
      detailMaxFontSize: 13, // 評価画面のカード内詳細の最大文字サイズ
      detailWidthRatio: 0.034, // 評価画面のカード内詳細の幅に応じた文字サイズ
      detailFontHeightRatio: 0.2, // 評価画面のカード内詳細の文字サイズをカード一覧の高さに合わせる割合
      labelColor: 0xf5f2ec, // 評価画面のカード内ラウンド名の文字色
      labelFontSize: 12, // 評価画面のカード内ラウンド名の初期文字サイズ
      labelMaxFontSize: 13, // 評価画面のカード内ラウンド名の最大文字サイズ
      labelWidthRatio: 0.034, // 評価画面のカード内ラウンド名の幅に応じた文字サイズ
      scoreFontSize: 24, // 評価画面のカード内点数の初期文字サイズ
      scoreMaxFontSize: 30, // 評価画面のカード内点数の最大文字サイズ
      scoreWidthRatio: 0.075, // 評価画面のカード内点数の幅に応じた文字サイズ
      scoreColorGold: 0xffd36b, // 90点以上の点数色
      scoreColorOrange: 0xffa45b, // 60点以上の点数色
      scoreColorGray: 0xd9dce2, // 30点以上の点数色
      scoreColorBlue: 0x8292aa, // 30点未満の点数色
      goldThreshold: 90, // 金色で表示する点数の下限
      orangeThreshold: 60, // 明るい橙色で表示する点数の下限
      grayThreshold: 30, // うすい灰色で表示する点数の下限
      cardFill: 0x35445a, // 評価画面のラウンドカードの塗り色
      cardBorder: 0x68788d, // 評価画面のラウンドカードの枠色
      cardHorizontalInset: 14, // 評価画面のラウンドカード左右の画面余白
      cardCornerRadius: 10, // 評価画面のラウンドカードの角丸半径
      cardStartYRatio: 0.16, // 評価画面の最初のカードの縦位置
      cardAreaHeightRatio: 0.39, // 評価画面のカード一覧に使う高さの割合
      cardMaxHeight: 64, // 評価画面のカードの最大高さ
      iconAreaWidth: 60, // 評価画面のカード内アイコンの横幅
      iconInset: 6, // 評価画面のアイコンとカード端の間隔
      contentRightInset: 12, // 評価画面のカード内文字と右端の間隔
      scoreHeightRatio: 0.4, // 評価画面のカード内点数の高さをカードに合わせる割合
      scoreYRatio: 0.2, // 評価画面のカード内点数の縦位置
      detailsYRatio: 0.75, // 評価画面のカード内時間詳細の縦位置
      progressHeight: 4, // 評価画面のカード下の得点バーの高さ
      progressGap: 2, // 評価画面のカードと得点バーの間隔
      progressInsetX: 8, // 評価画面の得点バー左右の余白
      progressTrackColor: 0x202c3d, // 評価画面の得点バーの背景色
    },
    total: {
      color: 0xffd791, // 評価画面の合計点の文字色
      fontFamily: "sans-serif",
      fontSize: 30, // 評価画面の合計点の初期文字サイズ
      maxFontSize: 34, // 評価画面の合計点の最大文字サイズ
      widthRatio: 0.09, // 評価画面の合計点の幅に応じた文字サイズ
      xRatio: 0.5, // 評価画面の合計点の横位置
      yRatio: 0.59, // 評価画面の合計点の縦位置
      countUpDuration: 1500, // 評価画面の合計点のカウントアップ時間
    },
    rank: {
      color: 0xc8352b, // 評価画面の判子風称号の朱色
      textColor: 0xfff4d8, // 評価画面の判子風称号の文字色
      fontFamily: '"Yuji Boku", serif',
      xRatio: 0.5, // 評価画面の称号の横位置
      rotation: -8 * Math.PI / 180, // 評価画面の判子風称号の傾き
      stampWidthRatio: 0.62, // 評価画面の判子風称号枠の幅を画面幅に合わせる割合
      stampMaxWidth: 240, // 評価画面の判子風称号枠の最大幅
      stampMinHeight: 32, // 評価画面の判子風称号枠の最小高さ
      stampMaxHeight: 64, // 評価画面の判子風称号枠の最大高さ
      stampTextInsetX: 16, // 評価画面の判子風称号の左右余白
      stampGap: 3, // 評価画面の判子風称号と合計点・ボタンの最小間隔
      stampDuration: 300, // 評価画面の判子風称号が押される演出時間
    },
    buttonLabel: {
      color: 0x3e2830, // 評価画面の「もう一度挑戦」「ホームへ」の文字色
      fontFamily: "sans-serif",
      fontSize: 15, // 評価画面のボタン文字の初期文字サイズ
      maxFontSize: 16, // 評価画面のボタン文字の最大文字サイズ
      widthRatio: 0.04, // 評価画面のボタン幅に応じた文字サイズ
      fontWeight: "700",
    },
    button: {
      xRatio: 0.5, // 評価画面のボタン文字の横位置
      yOffset: 42, // 評価画面のボタン文字の下端からの配置位置
      splitGap: 8, // 評価画面のボタン同士の間隔
    },
  },
};

export const CANVAS_CONFIG = {
  desktopBreakpoint: 768, // この幅以上の画面ではPC向けキャンバス寸法を使う
  desktopMaxWidth: 780, // PC向けキャンバスの最大幅（px）
  desktopMaxHeight: 1000, // PC向けキャンバスの最大高さ（px）
  desktopHeightRatio: 0.92, // PC画面の高さに対してキャンバスが占める割合
  aspectRatio: 0.78, // 縦長のゲーム画面を保つキャンバスの幅／高さ
};
