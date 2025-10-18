import axios from 'axios';

// Types
import { ActionPayload } from '@/types/action/action.js';
import { GoogleDriveNewFilePayload, GoogleDriveNewFileResult, GoogleDriveObject } from '@/types/services/google/drive.js';

// Models
import User from '@/models/user.js';

// Utils
import refreshGoogleAccessToken from '@/utils/googleRefresh.js';

const seenDriveCache = new Map<number, string>();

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
        const response = await axios.get('https://www.googleapis.com/drive/v3/files', {
            headers: { Authorization: `Bearer ${accessToken}` },
            params: {
                query,
                orderBy: 'createdTime desc',
                pageSize: 10,
                fields: 'files(id,name,mimeType,createdTime,webViewLink)'
            }
        });

        const files: Array<GoogleDriveObject> = response.data.files || [];

        console.log(files);

        if (files.length === 0) {
            return null;
        }

        const newest = files[0];
        const lastSeen = seenDriveCache.get(payload.area_id);

        if (lastSeen === newest.id) {
            return null;
        }

        seenDriveCache.set(payload.area_id, newest.id);

        return {
            name: newest.name,
            createdTime: newest?.createdTime || '',
            webViewLink: newest.webViewLink
        };
    } catch (err: unknown) {
        console.error('googleDriveNewFile error', err);
        return null;
    }
}

export default googleDriveNewFile;
