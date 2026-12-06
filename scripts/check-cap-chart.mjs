import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const [origin, evidence] = process.argv.slice(2);
assert(origin && evidence, "Usage: node scripts/check-cap-chart.mjs <local origin> <evidence directory>");
await mkdir(evidence, { recursive: true });
const tab = await (await fetch("http://127.0.0.1:9227/json/new?about:blank", { method: "PUT" })).json();
const websocket = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  websocket.onopen = resolve;
  websocket.onerror = reject;
});
let id = 0;
const pending = new Map();
const errors = [];
websocket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.method === "Runtime.exceptionThrown" ||
      (message.method === "Log.entryAdded" && message.params.entry.level === "error")) errors.push(message.params);
  if (pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
  }
};
function command(method, params = {}) {
  const request = ++id;
  return new Promise((resolve, reject) => {
    pending.set(request, ({ result, error }) => error ? reject(error) : resolve(result));
    websocket.send(JSON.stringify({ id: request, method, params }));
  });
}

try {
  await command("Runtime.enable");
  await command("Log.enable");
  await command("Page.enable");
  const downloadsDir = join(evidence, `downloads-${Date.now()}`);
  await mkdir(downloadsDir);
  await command("Page.setDownloadBehavior", { behavior: "allow", downloadPath: downloadsDir });
  const url = new URL("/identification/mushroom-cap-shapes/", origin).href;
  const navigation = await command("Page.navigate", { url });
  assert(!navigation.errorText, navigation.errorText);
  const results = [];
  for (const width of [320, 375, 390, 430, 1440]) {
    await command("Emulation.setDeviceMetricsOverride", {
      width, height: 1000, deviceScaleFactor: 1, mobile: width < 500,
    });
    let result;
    for (let attempt = 0; attempt < 25 && !result; attempt++) {
      const evaluation = await command("Runtime.evaluate", {
        expression: `(async () => {
          const heading = document.getElementById("cap-profile-chart");
          if (!heading) return null;
          const section = heading.closest("section");
          const images = [...section.querySelectorAll("img")];
          for (const image of images) image.loading = "eager";
          await Promise.all(images.map(image => image.decode()));
          const downloads = await Promise.all([...section.querySelectorAll("a[download]")].map(async link => {
            const response = await fetch(link.href);
            const svg = new DOMParser().parseFromString(await response.text(), "image/svg+xml");
            return { filename: link.href.split("/").pop(), status: response.status, title: svg.querySelector("title")?.textContent };
          }));
          heading.scrollIntoView();
          return { width: innerWidth, clientWidth: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth,
            overflow: [...document.querySelectorAll("body *")].filter(el => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1).slice(0, 12).map(el => [el.tagName, el.className, el.getBoundingClientRect().right]),
            images: images.map(image => image.alt), downloads,
            anchors: [...section.querySelectorAll('a[href^="#"]')].map(link => Boolean(document.getElementById(link.hash.slice(1)))),
            safety: section.textContent.includes("cannot establish species identity or edibility") };
        })()`,
        awaitPromise: true, returnByValue: true,
      });
      if (evaluation.exceptionDetails) throw new Error(JSON.stringify(evaluation.exceptionDetails));
      result = evaluation.result.value;
      if (!result) await new Promise((resolve) => setTimeout(resolve, 150));
    }
    assert(result, "Chart is absent");
    results.push(result);
    const capture = await command("Page.captureScreenshot", { format: "png" });
    await writeFile(join(evidence, `cap-${width}.png`), Buffer.from(capture.data, "base64"));
  }
  const savedDownloads = [];
  for (const [index, item] of results[0].downloads.entries()) {
    await command("Runtime.evaluate", {
      expression: `document.querySelectorAll("#cap-profile-chart + p + ul a[download]")[${index}].click()`,
      userGesture: true,
    });
    let file;
    for (let attempt = 0; attempt < 30 && !file; attempt++) {
      file = await readFile(join(downloadsDir, item.filename), "utf8").catch(() => null);
      if (!file) await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert(file?.includes(`<title>${item.title}</title>`) && file.endsWith("</svg>"), item.filename);
    savedDownloads.push(item.filename);
  }
  await writeFile(join(evidence, "cap-checks.json"), JSON.stringify({ results, errors, downloadsDir, savedDownloads }, null, 2));
  for (const result of results) {
    assert.equal(result.images.length, 9);
    assert.equal(result.downloads.length, 9);
    assert(result.downloads.every(({ filename, status, title }, i) => status === 200 && filename.endsWith(".svg") && title && result.images[i].startsWith(title.split(" cap profile")[0])));
    assert.equal(result.anchors.length, 9);
    assert(result.anchors.every(Boolean));
    assert(result.safety);
    assert.equal(result.scrollWidth, result.clientWidth);
  }
  assert.equal(errors.length, 0);
} finally {
  websocket.close();
}
