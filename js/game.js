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

export function createGame() {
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
    return () => listeners.delete(listener);
  }

  return {
    activate,
    getSnapshot,
    subscribe,
  };
}
