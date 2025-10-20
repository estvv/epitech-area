import axios from 'axios';

// Types
import { ReactionPayload } from '@/types/reaction/reaction.js';
import { DiscordSendMessagePayload, DiscordSendMessageResult } from '@/types/services/discord.js';

export async function discordSendMessage(payload: ReactionPayload<DiscordSendMessagePayload>): Promise<DiscordSendMessageResult | null> {
    try {
        const { content, url } = payload.payload;

        if (!content || !url) {
            console.error('Discord webhook URL or content is missing');
            return null;
        }
        await axios.post(url, { content });
        console.log('Message sent to Discord webhook successfully');
        return { url, content };
    } catch (err: unknown) {
        if (err instanceof Error) {
            console.error('Error sending to Discord webhook:', err.message);
        } else {
            console.error('Error sending to Discord webhook', err);
        }
        return null;
    }
}

export default discordSendMessage;
