import {speedLink} from './speed-link.mjs';
import {
  examples,
  fileBytes,
  transfer,
  presets,
  clock,
} from "./modem-model.mjs";
const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString("en-CA", {maximumFractionDigits: 6});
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
  let imported;
  const defaultHelp = $('transfer-help').textContent;
  function receive() {
    const link = speedLink(location.hash);
    const shared = location.hash.startsWith('#transfer?');
    if (!link && !shared) return false;
    const settings = shared ? new URLSearchParams(location.hash.slice('#transfer?'.length)) : null;
    history.replaceState(history.state, '', '#transfer');
    imported = link;
    $('transfer-help').textContent = defaultHelp;
    if (shared) {
      for (const id of ids) $(id).value = settings.get(id) || '';
    } else if (link.invalid) {
      $('my-line').value = '';
      $('transfer-help').textContent = 'That rate link is invalid. Enter a line rate in kb/s.';
    } else {
      $('amount').value = 1;
      $('units').value = 'GB';
      $('minutes').value = 1;
      $('my-line').value = link.kbps;
      $('transfer-help').textContent = 'Starting ' + link.direction + ' rate · ' +
        fmt(link.mbps) + ' Mbps = ' + fmt(link.kbps) +
        ' kb/s. Try a different size or replay the file in the modem. No real file is sent.';
      $('restore-speed').onclick = () => {
        $('my-line').value = link.kbps;
        render();
      };
      // Preload the modem without automatically playing sound or animation.
      simulate(fileBytes(1, 'GB'), link.kbps, false);
    }
    render();
    $('transfer').focus({preventScroll: true});
    $('transfer').scrollIntoView({block:'start'});
    return true;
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
    $('restore-speed').hidden = !imported?.kbps || imported.kbps === speed;
    $('line-time').textContent = '';
    $("simulate").disabled = !valid;
    $("race-link").hidden = !valid;
    $("race").replaceChildren();
    if (!valid) {
      $("fit").textContent =
        "Choose a size from one byte to one trillion bytes, a positive rate and a time within one year.";
      return;
    }
    const t = transfer(bytes, speed, minutes);
    const modem = transfer(bytes, 56, minutes);
    $('line-time').textContent = fmt(+$('amount').value) + ' ' + $('units').value +
      ' at ' + fmt(speed / 1000) + ' Mbps · ' + clock(t.seconds) +
      '. On a 56K modem · ' + clock(modem.seconds) + '.';
    $("fit").textContent =
      "At " +
      fmt(speed) +
      " kb/s you can move " +
      fmt(t.capacity) + (t.capacity === 1 ? " byte in " : " bytes in ") +
      fmt(minutes) + (minutes === 1 ? " minute. " : " minutes. ") +
      (t.remaining
        ? fmt(t.remaining) + (t.remaining === 1 ? " byte" : " bytes") + " would still be waiting."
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
    const share = new URLSearchParams();
    for (const id of ids) share.set(id, $(id).value);
    u.hash = 'transfer?' + share;
    $("race-link").href = u;
    $("simulate").onclick = () => simulate(bytes, speed, true);
  }
  if (!receive()) render();
  window.addEventListener('hashchange', receive);
}
