import axios from 'axios';
import dotenv from 'dotenv';
import type { ActionPayload } from '../../types/actions.js';
import { GithubPayload } from '../../types/services/github.js';
import Key from '../../models/key.js';
import User from '../../models/user.js';
import Action from '../../models/action.js';

dotenv.config();

//TODO a check integration
// async function getGitHubRepos(token: string): Promise<string[] | null> {
//   try {
//     const response = await axios.get('https://api.github.com/user/repos', {
//       headers: { Authorization: `Bearer ${token}` }
//     });
//     return response.data.map((repo: {full_name: string}) => repo.full_name);
//   } catch (error) {
//     console.error('Error fetching GitHub repositories:', error);
//     return null;
//   }
// }

async function getGitHubOwner(token: string, repoName: string): Promise<string | null> {
    try {
        const response = await axios.get('https://api.github.com/user/repos', {
            headers: { Authorization: `Bearer ${token}` }
        });
        const repo = response.data.find((r: {name: string}) => r.name === repoName);
        const owner = repo ? repo.owner.login : null;
        return owner;
    } catch (error) {
        console.error('Error fetching GitHub owner:', error);
        return null;
    }
}

async function getGithubKey(userId: number): Promise<Key | null> {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }

    const key = await Key.findOne({
        where: { user_id: user.id, service_code: 'github' }
    });

    return key;
}

async function addGitHubWebhook(payload: ActionPayload<GithubPayload>) {
    const { repoName } = payload.payload;

    const githubKey = await getGithubKey(payload.user_id);
    if (!githubKey) {
        throw new Error('GitHub token not found for user');
    }
    const owner = await getGitHubOwner(githubKey.api_key, repoName);
    if (!owner) {
        throw new Error('GitHub owner not found');
    }

    const headers = { Authorization: `Bearer ${githubKey.api_key}` };
    const hooksUrl = `https://api.github.com/repos/${owner}/${repoName}/hooks`;

    const hooksResponse = await axios.get(hooksUrl, { headers });
    const existing = hooksResponse.data.find((hook: { config?: { url?: string } }) => hook.config?.url === process.env.GITHUB_WEBHOOK_URL);

    if (existing) return null;

    const body = {
        name: 'web',
        active: true,
        events: ['push', 'create', 'pull_request', 'pull_request_review', 'pull_request_review_comment'],
        config: {
            url: process.env.GITHUB_WEBHOOK_URL,
            content_type: 'json',
            secret: process.env.GITHUB_WEBHOOK_SECRET,
            insecure_ssl: '0'
        }
    };

    const createResponse = await axios.post(hooksUrl, body, { headers });

    await Action.update({ webhook_id: createResponse.data.id }, { where: { id: payload.action_id } });

    console.log(`Created new webhook for ${repoName}: ID ${createResponse.data.id}`);
    return null;
}

export { addGitHubWebhook, getGitHubOwner, getGithubKey };
