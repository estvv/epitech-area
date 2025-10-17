import axios from 'axios';
import { ReactionPayload } from '@/interfaces/reactions.js';
import { DiscordSendMessagePayload, DiscordSendMessageResult } from '@/interfaces/services/discord.js';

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
    } catch (error) {
        console.error('Error sending to Discord webhook:', error);
        return null;
    }
}

export default discordSendMessage;
