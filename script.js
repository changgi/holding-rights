/**
 * 소장처 권리 안내소 page object.
 *
 * The form, the list and the agent's tools all call Rights, so one rule set answers every
 * question. Everything is computed here: no model takes part in a verdict.
 */
import { Rights } from "./rights.js";

function $(id) {
  return document.getElementById(id);
}

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  for (const child of children || []) {
    if (child == null) continue;
    node.append(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return node;
}

const IDS = ["stat-holders", "holder-select", "holder-list", "check-btn", "verdict", "use-text", "use-image",
  "rule-text", "rule-image", "rule-credit", "rule-fingerprint", "footer-fingerprint"];

/** i18n.js sets <html lang> before this module runs. */
function isEN() {
  return String(document.documentElement.lang || "ko").toLowerCase().startsWith("en");
}

function L(ko, en) {
  return isEN() ? en : ko;
}

export class Page {
  async init() {
    try {
      await Rights.load();
    } catch (error) {
      if ($("verdict")) $("verdict").textContent = L("게시한 소장처 목록을 불러오지 못했습니다.", "The published holder list could not be loaded.");
    }
    this.render();
    this.wire();
  }

  getState() {
    return Rights.state();
  }

  lookupHolder(name) {
    return Rights.lookup(name);
  }

  checkCitation(holder, uses) {
    return Rights.check(holder, uses);
  }

  render() {
    if ($("stat-holders")) $("stat-holders").textContent = String(Rights.holders().length);
    const select = $("holder-select");
    if (select) {
      select.textContent = "";
      for (const holder of Rights.holders()) {
        const option = document.createElement("option");
        option.value = holder.name;
        option.textContent = `${Rights.holderName(holder)} · ${Rights.holderClass(holder)}`;
        select.append(option);
      }
    }
    const list = $("holder-list");
    if (list) {
      list.textContent = "";
      for (const holder of Rights.holders()) {
        const documents = (isEN() && holder.en?.documents ? holder.en.documents : holder.documents);
        const count = documents.length;
        list.append(
          el("li", {}, [
            el("div", {}, [
              el("div", { class: "h-name", text: Rights.holderName(holder) }),
              el("div", { class: "h-meta", text: `${Rights.holderClass(holder)} · ${Rights.holderRegion(holder)} · ${L(`문서 ${count}건`, `${count} ${count === 1 ? "document" : "documents"}`)} · ${documents.map((doc) => doc.year).join(", ")}` }),
            ]),
            el("div", { class: "h-credit", text: Rights.creditFor(holder) }),
          ]),
        );
      }
    }
    if ($("rule-text")) {
      const note = L(Rights.rules.text?.note || "", Rights.rules.text?.noteEn || Rights.rules.text?.note || "");
      $("rule-text").textContent = `${Rights.rules.text?.licence || "CC BY 4.0"} — ${note}`;
    }
    if ($("rule-image")) {
      $("rule-image").textContent = L(Rights.rules.image?.note || "소장처 동의가 필요합니다.", Rights.rules.image?.noteEn || "The holder's consent is needed.");
    }
    if ($("rule-credit")) $("rule-credit").textContent = Rights.creditTemplate() || "";
    if ($("rule-fingerprint")) $("rule-fingerprint").textContent = Rights.corpus.fingerprint || "—";
    if ($("footer-fingerprint")) $("footer-fingerprint").textContent = Rights.corpus.fingerprint || "—";
  }

  showVerdict(result) {
    const out = $("verdict");
    if (!out) return;
    out.textContent = "";
    if (!result.ok) {
      out.append(el("span", { class: "badge warn", text: L("확인하지 못했습니다", "Could not confirm") }));
      out.append(el("p", { text: result.reason }));
      if (result.candidates && result.candidates.length) {
        out.append(el("p", { class: "hint", text: L(`가까운 이름: ${result.candidates.join(" · ")}`, `Nearby names: ${result.candidates.join(" · ")}`) }));
      }
      return;
    }
    const badge = el("span", {
      class: "badge" + (result.verdict === "consent-needed" ? " warn" : ""),
      text:
        result.verdict === "consent-needed"
          ? L("이미지는 소장처 동의 필요", "Image needs the holder's consent")
          : L("텍스트 인용 가능", "Text may be quoted"),
    });
    out.append(badge);
    out.append(el("p", { text: `${result.holder} — ${result.asks.join(" + ")}` }));
    const list = el("dl", {});
    list.append(el("dt", { text: L("출처 표기", "Credit line") }), el("dd", { text: result.creditLine }));
    list.append(
      el("dt", { text: L("허용", "Allowed") }),
      el("dd", { text: result.allowed.length ? result.allowed.join(", ") : L("없음", "none") }),
    );
    list.append(
      el("dt", { text: L("동의 필요", "Consent needed") }),
      el("dd", { text: result.needsConsent.length ? result.needsConsent.join(", ") : L("없음", "none") }),
    );
    list.append(el("dt", { text: L("판단한 곳", "Decided by") }), el("dd", { text: result.decidedBy }));
    out.append(list);
    const why = el("ul", { class: "why" });
    for (const reason of result.reasons) why.append(el("li", { text: reason }));
    out.append(why);
  }

  wire() {
    if (this.wired) return;
    this.wired = true;
    if ($("check-btn")) {
      $("check-btn").addEventListener("click", () => {
        const holder = $("holder-select") ? $("holder-select").value : "";
        const uses = [];
        if ($("use-text") && $("use-text").checked) uses.push("text");
        if ($("use-image") && $("use-image").checked) uses.push("image");
        this.showVerdict(Rights.check(holder, uses));
      });
    }
  }
}

export const App = { page: new Page() };

if (typeof window !== "undefined" && document.getElementById("holder-select")) {
  App.page.init();
}
