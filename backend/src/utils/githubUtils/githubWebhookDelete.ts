import axios from 'axios';
import { DeleteAreaRequest } from '@/types/area.js';
import { getGithubKey, getGitHubOwner } from './githubWebhookSettup.js';
import Action from '../../models/action.js';

async function deleteGitHubWebhook(req: DeleteAreaRequest, action: Action) {
    const { repoName } = action.payload as { repoName: string };
    const user_id = req.user?.user_id;

    const githubKey = await getGithubKey(user_id as number);
    if (!githubKey) {
        throw new Error('GitHub token not found for user');
    }

    const owner = await getGitHubOwner(githubKey.api_key, repoName);
    if (!owner) {
        throw new Error('GitHub owner not found');
    }

    if (!action || !action.webhook_id) {
        console.log(`No webhook ID found for repo: ${repoName}`);
        return;
    }

    const hooksUrl = `https://api.github.com/repos/${owner}/${repoName}/hooks/${action.webhook_id}`;
    const headers = { Authorization: `Bearer ${githubKey.api_key}` };

    try {
        await axios.delete(hooksUrl, { headers });
        console.log(`Webhook deleted for repo: ${repoName}, ID: ${action.webhook_id}`);

        await Action.update({ webhook_id: undefined }, { where: { id: action.id } });

    } catch (err: any) {
        if (err.response && err.response.status === 404) {
            console.warn(`Webhook ${action.webhook_id} already deleted or not found.`);
            return;
        }
        console.error('Error deleting GitHub webhook:', err.response?.data || err.message);
        throw err;
    }
}

export default deleteGitHubWebhook;
