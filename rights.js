/**
 * The rights data and the rules that read it.
 *
 * Pure data and pure functions: the page, the site actions and the action bridge all use
 * this module, so another site's agent gets exactly the answer the page gives. Nothing
 * here asks a model, and nothing here grants a permission.
 */

const CREDIT = "{holder} 소장 · 한국학중앙연구원 한국고문서자료관";

/** i18n.js sets <html lang> before the page module runs; the agent modules stay safe. */
function isEN() {
  const root = typeof document !== "undefined" ? document.documentElement : null;
  return String((root && root.lang) || "ko").toLowerCase().startsWith("en");
}

function L(ko, en) {
  return isEN() ? en : ko;
}

export class Rights {
  static data = null;

  /** Load the published holder list once. */
  static async load(url) {
    if (Rights.data) return Rights.data;
    const response = await fetch(url || new URL("data/holders.json", import.meta.url));
    Rights.data = await response.json();
    return Rights.data;
  }

  static get corpus() {
    return Rights.data?.corpus || {};
  }

  static get rules() {
    return Rights.data?.rules || {};
  }

  /** A holder's published name in the page language. */
  static holderName(holder) {
    return isEN() && holder.en?.name ? holder.en.name : holder.name;
  }

  static holderClass(holder) {
    return isEN() && holder.en?.class ? holder.en.class : holder.class;
  }

  static holderRegion(holder) {
    return isEN() && holder.en?.region ? holder.en.region : holder.region;
  }

  static creditTemplate() {
    return (isEN() && Rights.rules.creditTemplateEn) || Rights.rules.creditTemplate || CREDIT;
  }

  static holders() {
    return Rights.data?.holders || [];
  }

  static names() {
    return Rights.holders().map((holder) => holder.name);
  }

  static normalize(text) {
    return String(text || "").replace(/\s+/g, "").replace(/[()（）]/g, "");
  }

  /** Plain JSON for the agent and for the page. */
  static state() {
    return {
      today: new Date().toISOString().slice(0, 10),
      publisher: L(Rights.data?.publisher || "", "Holding Rights Desk · 소장처 권리 안내소"),
      publisherNote: L(Rights.data?.publisherNote || "", Rights.data?.publisherNoteEn || Rights.data?.publisherNote || ""),
      corpus: {
        ...Rights.corpus,
        source: L(Rights.corpus.source || "", Rights.corpus.sourceEn || Rights.corpus.source || ""),
      },
      rules: {
        text: { ...(Rights.rules.text || {}) },
        image: { ...(Rights.rules.image || {}) },
        creditTemplate: Rights.rules.creditTemplate || CREDIT,
        datasetCredit: Rights.rules.datasetCredit || "",
      },
      publishedHolders: Rights.holders().map((holder) => ({
        name: Rights.holderName(holder),
        holderClass: Rights.holderClass(holder),
        region: Rights.holderRegion(holder),
        documents: (isEN() && holder.en?.documents ? holder.en.documents : holder.documents)
          .map((doc) => `${doc.year} ${doc.type}`),
        creditLine: Rights.creditLine(holder.name),
        textLicence: Rights.rules.text?.licence || "",
        imageUse: "consent-needed",
      })),
      pageFacts: {
        cannot: isEN()
          ? [
              "It does not give permission to use an image on a holder's behalf.",
              "It does not invent terms for a holder it has not published.",
              "It does not judge the authenticity or the value of a document.",
              "It does not store this page's decisions or send them anywhere.",
            ]
          : [
              "소장처를 대신해 이미지 사용을 허락하지 않습니다.",
              "게시하지 않은 소장처의 조건을 지어내지 않습니다.",
              "문서의 진위나 가치를 판정하지 않습니다.",
              "이 안내소는 이 페이지의 결정을 저장하거나 다른 곳에 보내지 않습니다.",
            ],
        desk: { name: "판독 데스크", site: "https://changgi.github.io/reading-desk/" },
      },
    };
  }

  static creditLine(name) {
    return Rights.creditTemplate().replace("{holder}", name);
  }

  /** A published holder's credit line, in the page language. */
  static creditFor(holder) {
    return Rights.creditLine(Rights.holderName(holder));
  }

  static find(name) {
    const wanted = Rights.normalize(name);
    if (!wanted) return null;
    const english = (holder) => (holder.en?.name ? Rights.normalize(holder.en.name) : "");
    return (
      Rights.holders().find((holder) => Rights.normalize(holder.name) === wanted || english(holder) === wanted) ||
      Rights.holders().find((holder) => Rights.normalize(holder.name).includes(wanted) || (english(holder) && english(holder).includes(wanted))) ||
      null
    );
  }

  /** Look one holder up. Refuses with near names rather than guessing. */
  static lookup(name) {
    if (!Rights.holders().length) {
      return { ok: false, reason: L("소장처 목록을 아직 불러오지 못했습니다.", "The holder list has not been loaded yet."), field: "name" };
    }
    const holder = Rights.find(name);
    if (!holder) {
      const wanted = Rights.normalize(name);
      const near = Rights.holders()
        .filter((item) => {
          const value = Rights.normalize(item.name);
          return [...wanted].some((char) => value.includes(char)) || value.slice(0, 3) === wanted.slice(0, 3);
        })
        .slice(0, 3)
        .map((item) => Rights.holderName(item));
      return {
        ok: false,
        reason: L(
          `이 안내소가 게시하지 않은 소장처입니다: ${String(name || "").trim() || "(비어 있음)"}. 게시한 소장처 ${Rights.holders().length}곳 중에서 골라 주세요.`,
          `Not a holder published by this desk: ${String(name || "").trim() || "(empty)"}. Choose one of the ${Rights.holders().length} published holders.`,
        ),
        field: "name",
        candidates: near,
      };
    }
    return {
      ok: true,
      holder: {
        name: Rights.holderName(holder),
        holderClass: Rights.holderClass(holder),
        region: Rights.holderRegion(holder),
        documents: isEN() && holder.en?.documents ? holder.en.documents : holder.documents,
        creditLine: Rights.creditFor(holder),
        textLicence: Rights.rules.text?.licence || "",
        imageUse: "consent-needed",
      },
    };
  }

  /**
   * What a visitor may reuse from one holder, given the uses they picked.
   * The verdict is a rule applied to published terms, never a permission.
   */
  static check(holderName, uses) {
    const found = Rights.lookup(holderName);
    if (!found.ok) return found;
    const wanted = Array.isArray(uses) ? uses.map((use) => String(use).toLowerCase()) : [];
    const clean = [...new Set(wanted.filter((use) => use === "text" || use === "image"))];
    if (!clean.length) {
      return { ok: false, reason: L("쓰임을 하나 이상 골라 주세요: text 또는 image.", "Choose at least one use: text or image."), field: "uses" };
    }
    const wantsImage = clean.includes("image");
    const verdict = wantsImage ? "consent-needed" : "text-only";
    const allowed = ["text"];
    const needsConsent = wantsImage ? ["image"] : [];
    const reasons = [];
    reasons.push(
      L(
        `텍스트(판독·번역·해제·이야기)는 출처를 밝히면 ${Rights.rules.text?.licence || "CC BY 4.0"}으로 인용할 수 있습니다.`,
        `Text (reading, translation, abstract and story) may be quoted under ${Rights.rules.text?.licence || "CC BY 4.0"} with credit.`,
      ),
    );
    if (wantsImage) {
      reasons.push(
        L(
          "문서 이미지는 소장처의 동의가 필요합니다. 이 안내소는 그 동의를 대신할 수 없으므로, 이미지를 싣기 전에 소장처에 직접 물어야 합니다.",
          "Document images need the holder's consent. This desk cannot give that consent, so the holder must be asked directly before an image is included.",
        ),
      );
    }
    return {
      ok: true,
      holder: found.holder.name,
      asks: clean,
      verdict,
      allowed,
      needsConsent,
      creditLine: found.holder.creditLine,
      datasetCredit: (isEN() && Rights.rules.datasetCreditEn) || Rights.rules.datasetCredit || "",
      textLicence: Rights.rules.text?.licence || "",
      imageNote: (isEN() && Rights.rules.image?.noteEn) || Rights.rules.image?.note || "",
      reasons,
      decidedBy: L(
        "이 안내소의 코드 (공개된 이용 조건에 규칙을 적용)",
        "This desk's code (rules applied to the published terms)",
      ),
    };
  }
}
