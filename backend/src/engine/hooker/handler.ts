// Types
import { cronHook } from '@/engine/hooker/hooks/cron.js';
// import { gmailNewMailHook } from '@/engine/hooker/hooks/gmail.newMail.js';
import { clashroyaleGameFinishedHook } from '@/engine/hooker/hooks/clashroyale.gameFinished.js';
import { brawlstarsGameFinishedHook } from '@/engine/hooker/hooks/brawlstars.gameFinished.js';
import { chessGameFinishedHook } from '@/engine/hooker/hooks/chess.gameFinished.js';
// import { openweatherRainAtLocationHook } from '@/engine/hooker/hooks/openweather.rainAtLocation.js';
import { googleCalendarUpcomingEventHook } from '@/engine/hooker/hooks/google.calendar.upcomingEvent.js';
import { googleDriveNewFileHook } from '@/engine/hooker/hooks/google.drive.newFile.js';
import { googleDriveEditFileHook } from '@/engine/hooker/hooks/google.drive.editFile.js';
import { ActionPayload } from '@/types/action/action.js';

export const hooksHandler: Record<string, (payload: ActionPayload<any>, ...args: any[]) => boolean> = {
    cron: cronHook,
    // 'gmail.newMail': gmailNewMailHook,
    // 'openweather.rainAtLocation': openweatherRainAtLocationHook,
    'chess.gameFinished': chessGameFinishedHook,
    'brawl-stars.gameFinished': brawlstarsGameFinishedHook,
    'clash-royale.gameFinished': clashroyaleGameFinishedHook,
    'google.calendar.upcomingEvent': googleCalendarUpcomingEventHook,
    'google.drive.newFile': googleDriveNewFileHook,
    'google.drive.editFile': googleDriveEditFileHook
};

export function isHookTriggered(action_code: string, payload: ActionPayload<any>, ...args: any[]): boolean {
    const hook = hooksHandler[action_code];

    if (!hook) {
        console.warn("Can't trigger this action because there is no hooks linked to it.");
        return false;
    }
    return hook(payload, ...args);
}
