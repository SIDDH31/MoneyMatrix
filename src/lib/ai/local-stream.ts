import { AIProviderError } from './provider';

// One CPU generation at a time per MoneyMatrix server process.
let busy = false;
export async function localStream(
  start: (signal: AbortSignal) => Promise<ReadableStream<Uint8Array>>,
  requestSignal: AbortSignal,
) {
  if (busy) throw new AIProviderError('The local advisor is busy. Try again shortly.', 429);
  busy = true;
  const signal = AbortSignal.any([requestSignal, AbortSignal.timeout(100_000)]);
  try {
    const reader = (await start(signal)).getReader();
    let closed = false;
    const release = () => {
      if (closed) return;
      closed = true;
      busy = false;
      signal.removeEventListener('abort', abort);
    };
    const abort = () => {
      release();
      void reader.cancel(signal.reason).catch(() => {});
    };
    if (signal.aborted) abort();
    else signal.addEventListener('abort', abort, { once: true });
    return new ReadableStream<Uint8Array>({
      async pull(controller) {
        try {
          const part = await reader.read();
          if (signal.aborted) throw signal.reason;
          if (closed) return;
          if (part.done) {
            release();
            controller.close();
          } else controller.enqueue(part.value);
        } catch (error) {
          release();
          controller.error(error);
        }
      },
      cancel(reason) {
        release();
        return reader.cancel(reason);
      },
    });
  } catch (error) {
    busy = false;
    throw error;
  }
}
