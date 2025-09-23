import { Event } from "./types.js";

export const actions = {
  mail_received: (payload: { from: string; subject: string; body: string }): Event => ({
    type: "mail_received",
    reactionType: "send_mail",
    payload,
  }),
};
