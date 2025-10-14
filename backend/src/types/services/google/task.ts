// Google Task
export interface GoogleTaskPayload {
    title: string;
    due_date?: string;
    notes?: string;
}

export interface GoogleTaskResult {
    title: string;
    due_date: string;
    web_link: string;
}
