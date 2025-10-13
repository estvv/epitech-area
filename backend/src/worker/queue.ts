export async function popEvent(client: any): Promise<string | null> {
    const v = await client.rPop('event_queue');

    return v ? v.toString() : null;
}

export default popEvent;
