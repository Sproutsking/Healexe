import assert from "node:assert/strict";
import React from "react";
import test, { after, before } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createAppState } from "../app/appState.js";
import { createServer } from "vite";

let createHeaderView;
let vite;

before(async () => {
  vite = await createServer({
    configFile: "./vite.config.js",
    server: { middlewareMode: true },
    appType: "custom",
  });
  ({ createHeaderView } = await vite.ssrLoadModule("/src/sections/header-view.jsx"));
});

after(async () => {
  await vite.close();
});

test("native header preserves the current default header markup", () => {
  const state = createAppState();
  const header = createHeaderView(state).head();
  const markup = renderToStaticMarkup(header).replace(/\s+>/g, ">");

  assert.match(markup, /^<span class="hex" title="Pharmacy">/);
  assert.match(markup, /<nav aria-label="Sections">/);
  assert.match(markup, /<button data-pg="Sales" data-tip="Sales" aria-label="Sales" aria-current="page">/);
  assert.match(markup, /<div class="who">/);
  assert.match(markup, /<span class="nm">Store setup<\/span>/);
  assert.match(markup, /<span class="hex" title="Pharmacy"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M10\.5 3\.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7zM7 7l7 7"><\/path><\/svg><\/span>/);
});

test("native header renders staff names as text and preserves account actions", () => {
  const state = createAppState();
  state.STF.push({ n: "<Owner>", r: "CEO", i: "OW" });
  state.S.user = 0;
  state.S.um = true;

  const markup = renderToStaticMarkup(createHeaderView(state).head());

  assert.match(markup, /&lt;Owner&gt;/);
  assert.doesNotMatch(markup, /<Owner>/);
  assert.match(markup, /Signed in at checkout 1/);
  assert.match(markup, /data-a="es"/);
});
