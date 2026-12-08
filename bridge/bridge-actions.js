// The actions this site shares with the agent sites that call its network.
// The bridge frame has no page: these read the published data and the rules module only.
// Every fact returned here is on the public page already, so every read is shared with
// every site and needs no list of callers.
import { Rights } from "../rights.js";

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.stateAction());
    actions.register(BridgeActions.lookupAction());
    actions.register(BridgeActions.checkAction());
  }

  static stateAction() {
    return {
      name: "get_rights_state",
      description:
        "Read the holders this rights desk publishes and the reuse rules it applies: text under CC BY 4.0 with a credit line, images only with the holder's consent. Changes nothing. Call it before answering about a holder.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => {
        await Rights.load(new URL("../data/holders.json", import.meta.url).href);
        return Rights.state();
      },
    };
  }

  static lookupAction() {
    return {
      name: "lookup_holder",
      description:
        "Look one holding family or institution up by name: its credit line, class, region and documents. Refuses with near names when it is not published here. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["name"],
        properties: { name: { type: "string", minLength: 2, maxLength: 120, description: "Holder name, such as 경주 옥산 여주이씨 독락당." } },
      },
      execute: async (args) => {
        await Rights.load(new URL("../data/holders.json", import.meta.url).href);
        return Rights.lookup(args.name);
      },
    };
  }

  static checkAction() {
    return {
      name: "check_citation",
      description:
        "Apply the published terms to one holder and a list of uses (text, image) and return the verdict, what needs the holder's consent, the exact credit line and the reasons. It applies a rule; it does not grant a permission.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["holder", "uses"],
        properties: {
          holder: { type: "string", minLength: 2, maxLength: 120, description: "Holder name exactly as the state lists it." },
          uses: {
            type: "array",
            minItems: 1,
            maxItems: 2,
            items: { type: "string", enum: ["text", "image"] },
            description: "text and/or image.",
          },
        },
      },
      execute: async (args) => {
        await Rights.load(new URL("../data/holders.json", import.meta.url).href);
        return Rights.check(args.holder, args.uses);
      },
    };
  }
}

export const registerActions = BridgeActions.registerActions;
