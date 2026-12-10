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

export class Page {
  async init() {
    try {
      await Rights.load();
    } catch (error) {
      if ($("verdict")) $("verdict").textContent = "게시한 소장처 목록을 불러오지 못했습니다.";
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
        option.textContent = `${holder.name} · ${holder.class}`;
        select.append(option);
      }
    }
    const list = $("holder-list");
    if (list) {
      list.textContent = "";
      for (const holder of Rights.holders()) {
        list.append(
          el("li", {}, [
            el("div", {}, [
              el("div", { class: "h-name", text: holder.name }),
              el("div", { class: "h-meta", text: `${holder.class} · ${holder.region} · 문서 ${holder.documents.length}건 · ${holder.documents.map((doc) => doc.year).join(", ")}` }),
            ]),
            el("div", { class: "h-credit", text: Rights.creditLine(holder.name) }),
          ]),
        );
      }
    }
    if ($("rule-text")) {
      $("rule-text").textContent = `${Rights.rules.text?.licence || "CC BY 4.0"} — ${Rights.rules.text?.note || ""}`;
    }
    if ($("rule-image")) {
      $("rule-image").textContent = Rights.rules.image?.note || "소장처 동의가 필요합니다.";
    }
    if ($("rule-credit")) $("rule-credit").textContent = Rights.rules.creditTemplate || "";
    if ($("rule-fingerprint")) $("rule-fingerprint").textContent = Rights.corpus.fingerprint || "—";
    if ($("footer-fingerprint")) $("footer-fingerprint").textContent = Rights.corpus.fingerprint || "—";
  }

  showVerdict(result) {
    const out = $("verdict");
    if (!out) return;
    out.textContent = "";
    if (!result.ok) {
      out.append(el("span", { class: "badge warn", text: "확인하지 못했습니다" }));
      out.append(el("p", { text: result.reason }));
      if (result.candidates && result.candidates.length) {
        out.append(el("p", { class: "hint", text: `가까운 이름: ${result.candidates.join(" · ")}` }));
      }
      return;
    }
    const badge = el("span", { class: "badge" + (result.verdict === "consent-needed" ? " warn" : ""), text: result.verdict === "consent-needed" ? "이미지는 소장처 동의 필요" : "텍스트 인용 가능" });
    out.append(badge);
    out.append(el("p", { text: `${result.holder} — ${result.asks.join(" + ")}` }));
    const list = el("dl", {});
    list.append(el("dt", { text: "출처 표기" }), el("dd", { text: result.creditLine }));
    list.append(el("dt", { text: "허용" }), el("dd", { text: result.allowed.length ? result.allowed.join(", ") : "없음" }));
    list.append(el("dt", { text: "동의 필요" }), el("dd", { text: result.needsConsent.length ? result.needsConsent.join(", ") : "없음" }));
    list.append(el("dt", { text: "판단한 곳" }), el("dd", { text: result.decidedBy }));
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
