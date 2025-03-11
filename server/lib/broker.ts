import { loader } from "gruber";
import { EventEmitter } from "node:events";

// TODO: could be backed by redis?
export class MessageBroker {
  events = new EventEmitter();

  iterate<T>(key: string): AsyncIterable<T> {
    // NOTE: This makes node complain about memory leaks
    // while (true) {
    //   const payload = await new Promise((r) =>
    //     this.events.once(key, (payload) => r(payload)),
    //   );
    //   yield payload as T;
    // }

    let handler: any = null;

    return new ReadableStream<T>({
      start: (controller) => {
        handler = (payload: T) => {
          controller.enqueue(payload);
        };
        this.events.on(key, handler);
      },
      cancel: () => {
        this.events.off(key, handler);
      },
    });
  }

  // This isn't particularly efficient
  stream<T>(key: string): ReadableStream<T> {
    return consume(this.iterate(key));
  }

  emit<T>(key: string, payload: T): void {
    this.events.emit(key, payload);
  }
}

export const useBroker = loader(() => new MessageBroker());

export function consume<T>(stream: AsyncIterable<T>): ReadableStream<T> {
  return new ReadableStream<T>({
    async pull(controller) {
      for await (const item of stream) controller.enqueue(item);
    },
  });
}
