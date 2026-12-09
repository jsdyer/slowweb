import {
  examples,
  fileBytes,
  transfer,
  presets,
  clock,
} from "./modem-model.mjs";
const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString("en-CA");
const el = (t, s) => {
  const e = document.createElement(t);
  if (s != null) e.textContent = s;
  return e;
};
export function race(simulate) {
  const ids = ["amount", "units", "my-line", "minutes"],
    q = new URLSearchParams(location.search);
  for (const id of ids) {
    if (q.has(id)) $(id).value = q.get(id);
    $(id).addEventListener("input", render);
  }
  for (const [label, n, u] of examples) {
    const b = el("button", label + " · " + n + " " + u);
    b.type = "button";
    b.onclick = () => {
      $("amount").value = n;
      $("units").value = u;
      render();
    };
    document.querySelector(".file-presets").append(b);
  }
  function render() {
    const bytes = fileBytes($("amount").value, $("units").value),
      speed = +$("my-line").value,
      minutes = +$("minutes").value;
    const valid =
      !!bytes &&
      speed > 0 &&
      minutes > 0 &&
      ids.every((id) => $(id).validity.valid);
    $("simulate").disabled = !valid;
    $("race-link").hidden = !valid;
    $("race").replaceChildren();
    if (!valid) {
      $("fit").textContent =
        "Choose a size from one byte to one trillion bytes, a positive rate and a time within one year.";
      return;
    }
    const t = transfer(bytes, speed, minutes);
    $("fit").textContent =
      "At " +
      fmt(speed) +
      " kb/s you can move " +
      fmt(t.capacity) +
      " bytes in " +
      minutes +
      " minutes. " +
      (t.remaining
        ? fmt(t.remaining) + " bytes would still be waiting."
        : "That fits " +
          fmt(Math.floor(t.capacity / bytes)) +
          " whole " +
          (t.capacity < 2 * bytes ? "copy." : "copies."));
    const lines = new Map([
      ...presets,
      [3000000, "3 Gb/s fibre"],
      [speed, "Your line · " + fmt(speed) + " kb/s"],
    ]);
    for (const [rate, label] of [...lines].sort((a, b) => a[0] - b[0])) {
      const { seconds, fraction, remaining } = transfer(bytes, rate, minutes),
        row = el("div"),
        bar = el("progress");
      bar.max = 1;
      bar.value = fraction;
      bar.setAttribute("aria-label", label + " · fraction transferred");
      const pct =
        remaining === 0
          ? "Fits"
          : fraction < 0.001
            ? "<0.1%"
            : Math.min(99.9, 100 * fraction).toFixed(1) + "%";
      row.append(
        el("strong", label),
        el("span", clock(seconds) + " · " + pct),
        bar,
      );
      if (rate === speed) row.className = "mine";
      $("race").append(row);
    }
    const u = new URL(location.href);
    u.search = "";
    for (const id of ids) u.searchParams.set(id, $(id).value);
    u.hash = "transfer";
    $("race-link").href = u;
    $("simulate").onclick = () => simulate(bytes, speed);
  }
  render();
}
