export async function pushEvent(client: any, evt: any) {
    await client.lPush('event_queue', JSON.stringify(evt));
}

export default pushEvent;
