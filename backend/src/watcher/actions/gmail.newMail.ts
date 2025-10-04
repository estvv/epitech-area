// gmail.newMail.ts
import type { ActionEvent } from "../../types/events.js";
import User from "../../models/user.js";
import Key from "../../models/key.js";

type CheckCtx = {
    areaId: number;
    actionId: number;
    userId: number;
    actionCode: string;
    actionPayload: any;
};

type GmailMessage = {
    id: string;
    threadId: string;
    internalDate?: string;
    payload?: {
        headers?: Array<{ name: string; value: string }>;
    };
    snippet?: string;
};

async function getGoogleKey(userId: number): Promise<Key | null> {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }
    return user.getKey("google");
}

const seenCache = new Set<string>();

function buildQuery(payload: any): string {
    const parts: string[] = [];

    if (payload?.onlyUnread !== false) {
        parts.push("is:unread");
    }
    if (payload?.from) {
        parts.push(`from:${payload.from}`);
    }
    if (payload?.subjectContains) {
        parts.push(`subject:${JSON.stringify(payload.subjectContains)}`);
    }
    if (payload?.label) {
        parts.push(`label:${JSON.stringify(payload.label)}`);
    }
    return parts.join(" ").trim();
}

function header(headers: Array<{name:string; value:string}>|undefined, key: string): string | undefined {
    const rdm = headers?.find(h => h.name.toLowerCase() === key.toLowerCase());
    return rdm?.value;
}

async function refreshIfNeeded(key: Key): Promise<string> {
    if (key.expires_at && new Date(key.expires_at).getTime() - Date.now() < 60_000) {
        const body = new URLSearchParams({
            client_id: process.env.GOOGLE_CLIENT_ID || "",
            client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
            grant_type: "refresh_token",
            refresh_token: key.refresh_key,
        });
        const res = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body,
        });
        if (!res.ok) {
            throw new Error(`Google token refresh failed: ${res.status}`);
        }
        const json = await res.json();

        key.api_key = json.access_token;
        key.expires_at = new Date(Date.now() + (json.expires_in ?? 3600) * 1000);

        await key.save();
    }
    return key.api_key;
}

async function gmailListIds(accessToken: string, q: string): Promise<string[]> {
    const url = new URL("https://gmail.googleapis.com/gmail/v1/users/me/messages");
    if (q) {
        url.searchParams.set("q", q);
    }

    url.searchParams.set("maxResults", "5");

    const res = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
        return [];
    }
    const data = await res.json();
    return (data.messages ?? []).map((m: any) => m.id);
}

async function gmailGet(accessToken: string, id: string): Promise<GmailMessage | null> {
    const url = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
    if (!res.ok) {
        return null;
    }
    return await res.json();
}
export async function checkGmailNewMail(ctx: CheckCtx): Promise<ActionEvent | null> {
    const key = await getGoogleKey(ctx.userId);
    if (!key) {
        return null;
    }
    const accessToken = await refreshIfNeeded(key);

    const q = buildQuery(ctx.actionPayload || {});
    const ids = await gmailListIds(accessToken, q);
    if (!ids.length) return null;

    const events: (ActionEvent | null)[] = [];

    await Promise.all(
        ids.map(async (id) => {
        if (seenCache.has(id)) return;

        const msg = await gmailGet(accessToken, id);
        if (!msg) return;

        const from = header(msg.payload?.headers, "From");
        const subject = header(msg.payload?.headers, "Subject");

        const out = {
            id: msg.id,
            threadId: msg.threadId,
            from,
            subject,
            snippet: msg.snippet,
            internalDate: msg.internalDate,
        };

        seenCache.add(id);

        events.push({
            areaId: ctx.areaId,
            actionId: ctx.actionId,
            actionCode: ctx.actionCode,
            payload: out,
        });
        })
    );

    return events[0] ?? null;
}

export default checkGmailNewMail;
