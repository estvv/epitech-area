export async function popEvent(client: any): Promise<string | null> {
    const result = await client.brPop('event_queue', 0);

    return result ? (result.element?.toString() ?? result[1].toString()) : null;
}

export default popEvent;
