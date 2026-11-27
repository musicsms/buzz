import assert from "node:assert/strict";
import { after, afterEach, before, test } from "node:test";

import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost",
});
const originalConsoleError = console.error;

before(() => {
  Object.assign(globalThis, {
    document: dom.window.document,
    HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true,
    window: dom.window,
  });
  dom.window.matchMedia = () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  });
});

afterEach(async () => {
  const { cleanup } = await import("@testing-library/react");
  cleanup();
  console.error = originalConsoleError;
});

after(() => dom.window.close());

async function renderAddCommunityForm() {
  const { createElement } = await import("react");
  const { render, screen } = await import("@testing-library/react");
  const { InviteRedeemForm } = await import("./InviteRedeemForm");

  render(
    createElement(InviteRedeemForm, {
      error: null,
      isRedeeming: false,
      onCancel: () => {},
      onConnect: () => {},
      onRedeem: () => {},
      variant: "add-community",
    }),
  );
  return screen;
}

test("add-community shows invalid-input tip for unparseable input", async () => {
  const { fireEvent } = await import("@testing-library/react");
  const screen = await renderAddCommunityForm();

  fireEvent.change(screen.getByTestId("invite-redeem-input"), {
    target: { value: "buzz://abc123" },
  });

  assert.ok(screen.getByTestId("invalid-invite-tip"));
  assert.equal(
    screen.getByTestId("invite-redeem-submit").disabled,
    true,
  );
});

test("add-community hides tip and enables submit for a community URL", async () => {
  const { fireEvent } = await import("@testing-library/react");
  const screen = await renderAddCommunityForm();

  fireEvent.change(screen.getByTestId("invite-redeem-input"), {
    target: { value: "wss://buzz.example.com" },
  });

  assert.equal(screen.queryByTestId("invalid-invite-tip"), null);
  assert.equal(
    screen.getByTestId("invite-redeem-submit").disabled,
    false,
  );
});
