// Types
import { ActionPayload } from '@/types/action/action.js';
import { GoogleDriveNewFilePayload, GoogleDriveObject } from '@/types/services/google/drive.js';

export function googleDriveNewFileHook(
    payload: ActionPayload<GoogleDriveNewFilePayload>,
    cache: Map<number, string>,
    files: Array<GoogleDriveObject>
): boolean {
    if (files.length === 0) {
        return false;
    }
    if (cache.get(payload.area_id) === files[0].id) {
        return false;
    }
    return false;
}

export default googleDriveNewFileHook;
