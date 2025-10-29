import axios from 'axios';

// Types
import { ReactionPayload } from '@/types/reaction/reaction.js';
import { GoogleTaskPayload, GoogleTaskResult } from '@/types/services/google/task.js';

// Models
import Key from '@/models/key.js';
import User from '@/models/user.js';

// utils
import refreshGoogleAccessToken from '@/utils/googleRefresh.js';

async function getGoogleKey(userId: number): Promise<Key | null> {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }

    return await user.getKey('google');
}

export async function googleTaskAddTask(payload: ReactionPayload<GoogleTaskPayload>): Promise<GoogleTaskResult | null> {
    const key = await getGoogleKey(payload.user_id);

    if (!key) {
        console.log('Cannot get Google key');
        return null;
    }

    const { title, due_date, notes } = payload.payload;

    if (!title) {
        throw new Error('Missing required field: title');
    }

    const accessToken = await refreshGoogleAccessToken(payload.user_id);

    const { data: userInfo } = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
    console.log('Creating task for Google account:', userInfo.email);

    const taskBody: Record<string, string | undefined> = {
        title,
        notes
    };

    if (due_date) {
        taskBody.date = new Date(due_date).toISOString();
    }

    try {
        const response = await axios.post('https://tasks.googleapis.com/tasks/v1/lists/@default/tasks', taskBody, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });

        const task = response.data;

        return {
            title: task.title,
            due_date: task.due || taskBody.due,
            web_link: task.selfLink || task.links?.find((l: { type: string }) => l.type === 'view')?.link
        };
    } catch (err: unknown) {
        if (err instanceof Error) {
            console.error('Failed to create Google Task:', err.message);
        } else {
            console.error('Failed to create Google Task', err);
        }
        return null;
    }
}

export default googleTaskAddTask;
