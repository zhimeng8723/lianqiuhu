const assert = require("node:assert/strict");

// Both the cabinet and the landmark shadow roots use the same guide.
module.exports = async function checkGuideControls(panel, instructions) {
  await panel.waitFor();
  const chat = panel.getByRole("tab", {name:/对话记录.*待开放/});
  const remix = panel.getByRole("button", {name:/AI 改游戏.*待开放/});
  const input = panel.getByRole("textbox", {name:"输入消息"});
  for (const control of [chat, remix, input, panel.locator(".game-guide-talk"), panel.locator(".game-guide-send")]) {
    assert.ok(await control.isVisible());
    assert.ok(await control.isDisabled());
  }
  for (const control of [chat, remix]) assert.ok(await control.locator("svg").isVisible());
  assert.match(await input.getAttribute("placeholder"), /待开放/);
  assert.equal(await panel.locator("form, [role=log], .game-guide-message").count(), 0);
  const guide = panel.locator(".game-guide-instructions");
  assert.ok(await guide.isVisible());
  if (instructions) assert.ok((await guide.textContent()).includes(instructions));
  await panel.getByRole("tab", {name:"快捷助手"}).press("ArrowRight");
  assert.equal(await chat.getAttribute("aria-selected"), "false");
  assert.ok(await guide.isVisible());
};
