// Types
import { ActionPayload } from '@/types/action/action.js';
import { GoogleDriveEditFilePayload, GoogleDriveObject } from '@/types/services/google/drive.js';

export function googleDriveEditFileHook(
    payload: ActionPayload<GoogleDriveEditFilePayload>,
    cache: Map<number, string>,
    files: Array<GoogleDriveObject>
): boolean {
    if (files.length === 0 || !files[0].modifiedTime) {
        return false;
    }
    if (!cache.get(payload.area_id)) {
        cache.set(payload.area_id, files[0].modifiedTime);
        return false;
    }
    if (new Date(files[0].modifiedTime) <= new Date(cache.get(payload.area_id) ?? 0)) {
        return false;
    }
    return true;
}

export default googleDriveEditFileHook;
