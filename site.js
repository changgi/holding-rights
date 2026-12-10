// Boots the runtime in the 소장처 권리 안내소 page. This site has no irreversible action,
// so the runtime's own confirmation path stays as it is.
function isEN() {
  return String(document.documentElement.lang || "ko").toLowerCase().startsWith("en");
}

function L(ko, en) {
  return isEN() ? en : ko;
}

export class AssistantMount {
  static GREETING =
    "권리 안내 에이전트입니다. 어떤 소장처 자료를 무엇에 써도 되는지, 카드에 넣을 출처 표기가 무엇인지 답합니다. 텍스트는 CC BY 4.0으로 인용할 수 있고, 문서 이미지는 소장처의 동의가 필요합니다. 이 안내소는 그 동의를 대신하지 않습니다. AI 키는 ⚙ AI 모델 설정에서 넣으시면 됩니다.";

  static DIALOGS = {};

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      const needsKey = !booted.engine.mockLLM && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      status.textContent = needsKey
        ? L(
            "에이전트는 방문자의 AI 키가 필요합니다. 아래 ⚙ AI 모델 설정에서 넣어 주세요. 키 없이도 조건 검사는 됩니다.",
            "The agent needs the visitor's AI key. Add it under ⚙ AI model settings below. Checking terms works without one.",
          )
        : L("에이전트가 이 페이지에 연결되었습니다.", "The agent is connected to this page.");
      if (!needsKey) {
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      status.textContent = L("에이전트를 불러오지 못했습니다. 페이지는 그대로 쓸 수 있습니다.", "The agent could not be loaded. The page still works.");
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = isEN()
        ? "I am the rights agent. I answer what a holder's material may be used for and which credit line a card should carry. Text may be quoted under CC BY 4.0; document images need the holder's consent, and this desk does not give that consent in their place. Add an AI key under ⚙ AI model settings."
        : AssistantMount.GREETING;
    }
  }
}

if (typeof window !== "undefined") {
  await AssistantMount.start();
}
