import fs from "node:fs";
import assert from "node:assert/strict";
import "./verify-refresh.mjs";

for (const [file, needle] of [
  ["index.html", `href="chunithm.html"`],
  ["chunithm.html", `href="index.html"`],
]) {
  const html = fs.readFileSync(file, "utf8");
  if (!html.includes(needle)) throw new Error(`${file} missing ${needle}`);
  assert.match(html, /\.scanner video\{[^}]*object-fit:cover/);
  assert.match(html, /\.scanner \.scan-frame\{inset:40% 4%\}/);
  const capture = new Function(`return ${html.match(/function captureScanArea\([\s\S]*?\n\}/)[0]}`)();
  const preview = { getBoundingClientRect: () => ({ left: 10, top: 20, width: 400, height: 225 }) };
  const frame = { getBoundingClientRect: () => ({ left: 26, top: 110, width: 368, height: 45 }) };
  for (const [videoWidth, videoHeight, left, top] of [[800, 1400, 32, 655], [1200, 450, 232, 180]]) {
    const video = { ...preview, videoWidth, videoHeight };
    let drawn;
    const canvas = { getContext: () => ({ drawImage: (...args) => { drawn = args; } }) };
    capture(video, frame, canvas);
    assert.deepEqual(drawn, [video, left, top, 736, 90, 0, 0, 736, 90], file);
  }
  console.log(`${file} switch link ok`);
}
