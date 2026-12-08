// Registers the rights desk's operations. The page, the bridge and the agents all call
// Rights, so a caller gets the same verdict the page shows.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.stateAction());
    actions.register(SiteActions.lookupAction());
    actions.register(SiteActions.checkAction());
  }

  static stateAction() {
    return {
      name: "get_rights_state",
      description:
        "Read this rights desk: the holders it publishes with their class, region, documents and credit line, the reuse rules (text under CC BY 4.0, images only with the holder's consent), the dataset facts and what this site cannot do. Call it before answering about a holder or a credit line.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static lookupAction() {
    return {
      name: "lookup_holder",
      description:
        "Look one holding family or institution up by name and return its credit line, class, region and documents. Call it when the visitor names a holder. Refuses with near names when the holder is not published here, and changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["name"],
        properties: {
          name: {
            type: "string",
            minLength: 2,
            maxLength: 120,
            description: "Holder name, such as 경주 옥산 여주이씨 독락당.",
          },
        },
      },
      execute: (args) => App.page.lookupHolder(args.name),
    };
  }

  static checkAction() {
    return {
      name: "check_citation",
      description:
        "Apply this desk's published terms to one holder and a list of uses (text, image). Returns the verdict (text-only or consent-needed), what is allowed, what needs the holder's consent, the exact credit line and the reasons. Call it before a card carries an image or when asked what may be reused. It does not grant a permission.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["holder", "uses"],
        properties: {
          holder: { type: "string", minLength: 2, maxLength: 120, description: "Holder name exactly as website_get_rights_state lists it." },
          uses: {
            type: "array",
            minItems: 1,
            maxItems: 2,
            items: { type: "string", enum: ["text", "image"] },
            description: "What the visitor wants to reuse: text (transcription, translation, abstract) and/or the document image.",
          },
        },
      },
      execute: (args) => App.page.checkCitation(args.holder, args.uses),
    };
  }
}

export const registerActions = SiteActions.registerActions;
