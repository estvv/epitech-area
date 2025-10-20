export type GoogleDriveObject = {
    id: string;
    name: string;
    createdTime?: string;
    modifiedTime?: string;
    webViewLink: string;
};

export type GoogleDriveNewFilePayload = {
    name_contains?: string;
};

export type GoogleDriveNewFileResult = {
    name: string;
    createdTime: string;
    webViewLink?: string;
};

export type GoogleDriveEditFilePayload = {
    name_contains?: string;
};

export type GoogleDriveEditFileResult = {
    name: string;
    modifiedTime: string;
    webViewLink?: string;
};
