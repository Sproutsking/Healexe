import assert from "node:assert/strict";
import test from "node:test";
import { createAppEventHandlers } from "./appEvents.js";

test("React input handling preserves search updates and redraws", () => {
  const S = { q: "", sgo: false, sx: 0 };
  let redraws = 0;
  const events = createAppEventHandlers({
    S,
    draw: () => redraws++,
    sgd: () => redraws++,
  });

  events.onInput({ target: { id: "q", value: "amoxicillin" } });

  assert.equal(S.q, "amoxicillin");
  assert.equal(S.sgo, true);
  assert.equal(S.sx, 0);
  assert.equal(redraws, 2);
});

test("veil clicks close overlays without reaching the action handler", () => {
  const S = {
    um: true,
    cdo: true,
    sgo: true,
    menu: true,
    mm: true,
    pk: true,
    pm: true,
    heldOpen: true,
    helpOpen: true,
    heldSettingsOpen: true,
    out: true,
    rec: null,
  };
  let redraws = 0;
  let actionLookup = false;
  const events = createAppEventHandlers({ S, draw: () => redraws++ });

  events.onClick({
    target: {
      classList: { contains: (name) => name === "veil" },
      closest: () => {
        actionLookup = true;
        return null;
      },
    },
  });

  assert.equal(S.menu, false);
  assert.equal(S.helpOpen, false);
  assert.equal(S.out, false);
  assert.equal(redraws, 1);
  assert.equal(actionLookup, false);
});

test("Enter navigation focuses the next field within the React app root", () => {
  let focused = false;
  const queried = [];
  const events = createAppEventHandlers({
    S: {},
    rootRef: {
      current: {
        querySelector(selector) {
          queried.push(selector);
          return { focus: () => { focused = true; } };
        },
      },
    },
  });

  events.onKeyDown({
    key: "Enter",
    target: { id: "pos-reference" },
    preventDefault() {},
  });

  assert.deepEqual(queried, ["#pos-amount"]);
  assert.equal(focused, true);
});
