import axios from 'axios';

// Types
import { ActionPayload } from '@/types/action/action.js';
import { GoogleDriveEditFilePayload, GoogleDriveEditFileResult, GoogleDriveObject } from '@/types/services/google/drive.js';

// Models
import User from '@/models/user.js';

// Utils
import refreshGoogleAccessToken from '@/utils/googleRefresh.js';

const seenDriveUpdatedCache = new Map<number, string>();

async function getGoogleKey(userId: number) {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }
    return user.getKey('google');
}

export async function googleDriveEditFile(payload: ActionPayload<GoogleDriveEditFilePayload>): Promise<GoogleDriveEditFileResult | null> {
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

    try {
        const params: string[] = [];

        if (name_contains) {
            params.push(`name contains '${name_contains.replace("'", "\\'")}'`);
        }

        const query = params.join(' and ');
        const response = await axios.get('https://www.googleapis.com/drive/v3/files', {
            headers: { Authorization: `Bearer ${accessToken}` },
            params: {
                q: query,
                orderBy: 'modifiedTime desc',
                pageSize: 10,
                fields: 'files(id,name,mimeType,modifiedTime,webViewLink)'
            }
        });

        const files: Array<GoogleDriveObject> = response.data.files || [];

        if (files.length === 0) {
            return null;
        }

        console.log(files);

        const newest = files[0];
        const lastSeen = seenDriveUpdatedCache.get(payload.area_id);

        if (!newest.modifiedTime) {
            return null;
        }

        if (!lastSeen) {
            seenDriveUpdatedCache.set(payload.area_id, newest.modifiedTime);
            return null;
        }

        console.log(lastSeen);
        console.log(newest);

        if (new Date(newest.modifiedTime) <= new Date(lastSeen)) {
            return null;
        }

        seenDriveUpdatedCache.set(payload.area_id, newest.modifiedTime);

        return {
            name: newest.name,
            modifiedTime: newest?.modifiedTime || '',
            webViewLink: newest.webViewLink
        };
    } catch (err: unknown) {
        console.error('googleDriveUpdatedFile error', err);
        return null;
    }
}

export default googleDriveEditFile;
