// ws-client.ts (use this everywhere you create WS)
export class ResilientWS {
  private ws: WebSocket | null = null;
  private urlFactory: () => Promise<string>;
  private queue: string[] = [];
  public onmessage?: (data: any) => void;

  constructor(urlFactory: () => Promise<string>) {
    this.urlFactory = urlFactory; // () => url with fresh token
    this.connect();
  }

  async connect() {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) return;
    const url = await this.urlFactory(); // ensure token is awaited
    this.ws = new WebSocket(url);

    this.ws.addEventListener('open', () => {
      console.log('WS connected', new Date().toISOString());
      // flush queue
      while (this.queue.length) this.ws!.send(this.queue.shift()!);
    });

    this.ws.addEventListener('close', () => {
      console.log('WS closed, reconnecting...', new Date().toISOString());
      // try reconnect after small delay
      setTimeout(() => this.connect(), 500);
    });

    this.ws.addEventListener('error', (error) => {
      console.error('WS error:', error);
      // ensure closed; connect() will retry
      try { this.ws!.close(); } catch(e){}
    });

    this.ws.addEventListener('message', e => {
      // handle incoming messages
      if (this.onmessage) {
        this.onmessage(JSON.parse(e.data));
      }
    });
  }

  send(obj: any) {
    const data = JSON.stringify(obj);
    console.log('WS send attempt:', obj, new Date().toISOString());
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(data);
      console.log('WS message sent');
    } else {
      this.queue.push(data);
      console.log('WS message queued, connection state:', this.ws?.readyState);
    }
  }

  close() {
    try { this.ws?.close(); } catch(e){}
  }
}