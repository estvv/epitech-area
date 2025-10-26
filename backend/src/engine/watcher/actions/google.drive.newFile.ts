import axios from 'axios';

// Types
import { ActionPayload } from '@/types/action/action.js';
import { GoogleDriveNewFilePayload, GoogleDriveNewFileResult, GoogleDriveObject } from '@/types/services/google/drive.js';

// Models
import User from '@/models/user.js';

// Utils
import refreshGoogleAccessToken from '@/utils/googleRefresh.js';

// Hooks
import { isHookTriggered } from '@/engine/hooker/handler.js';

const cache = new Map<number, string>();

async function getGoogleKey(userId: number) {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }
    return user.getKey('google');
}

export async function googleDriveNewFile(payload: ActionPayload<GoogleDriveNewFilePayload>): Promise<GoogleDriveNewFileResult | null> {
    const key = await getGoogleKey(payload.user_id);

    if (!key) {
        console.log('No Google key for user', payload.user_id);
        return null;
    }

    const accessToken = await refreshGoogleAccessToken(payload.user_id);

    if (!accessToken) {
        console.log('No access token');
        return null;
    }

    const { name_contains } = payload.payload;

    const now = new Date();
    const last10Minutes = new Date(now.getTime() - 10 * 60 * 1000).toISOString();

    try {
        const params: string[] = [];

        params.push(`createdTime >= '${last10Minutes}'`);
        if (name_contains) {
            params.push(`name contains '${name_contains.replace("'", "\\'")}'`);
        }

        const query = params.join(' and ');
        const res = await axios.get('https://www.googleapis.com/drive/v3/files', {
            headers: { Authorization: `Bearer ${accessToken}` },
            params: {
                query,
                orderBy: 'createdTime desc',
                pageSize: 10,
                fields: 'files(id,name,mimeType,createdTime,webViewLink)'
            }
        });

        if (!isHookTriggered(payload.action_code, payload.payload, cache, res.data.files || [])) {
            return null;
        }

        // eslint-disable-next-line prefer-destructuring
        const files: Array<GoogleDriveObject> = res.data.files;

        cache.set(payload.area_id, files[0].id);

        return {
            name: files[0].name,
            createdTime: files[0]?.createdTime || '',
            webViewLink: files[0].webViewLink
        };
    } catch (err: unknown) {
        console.error('googleDriveNewFile error', err);
        return null;
    }
}

export default googleDriveNewFile;
