// Results from real runs with rustc 1.100.1 (edition 2024), tokio 1.54.1, and tokio-stream 0.1.19.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "iter + next",
    code: "let mut s = tokio_stream::iter([10, 20, 30]);\nlet mut out = Vec::new();\nwhile let Some(v) = s.next().await {\n    out.push(v);\n}\nprintln!(\"iter: {out:?}\");",
    mark: ["while let Some(v) = s.next().await"],
    title: "Async loop over a stream",
    result: "iter: [10, 20, 30]",
    say: "StreamExt::next returns a future for the next item. The while let loop awaits each item and stops when poll_next yields Poll::Ready(None).",
  },
  {
    name: "filter + map + take",
    code: "let s = tokio_stream::iter(1..=10)\n    .filter(|n| n % 2 == 0)\n    .map(|n| n * 10)\n    .take(3);\nlet out: Vec<_> = s.collect().await;\nprintln!(\"combinators: {out:?}\");",
    mark: [".filter(|n| n % 2 == 0)", ".map(|n| n * 10)", ".take(3)", ".collect().await"],
    title: "Lazy adapters, like Iterator",
    result: "combinators: [20, 40, 60]",
    say: "Adapters build a new stream without running anything yet. Work starts only when collect().await (or next().await) polls the stream.",
  },
  {
    name: "ReceiverStream",
    code: "let (tx, rx) = mpsc::channel(4);\ntokio::spawn(async move {\n    for word in [\"one\", \"two\", \"three\"] {\n        tx.send(word).await.unwrap();\n    }\n});\nlet mut rx_stream = ReceiverStream::new(rx);\nwhile let Some(w) = rx_stream.next().await {\n    out.push(w);\n}",
    mark: ["ReceiverStream::new(rx)"],
    title: "Wrap an mpsc channel as a Stream",
    result: "receiver_stream: [\"one\", \"two\", \"three\"]",
    say: "ReceiverStream adapts a Tokio mpsc::Receiver into a Stream. When the producer task drops tx, the stream finishes with None.",
  },
  {
    name: "merge",
    code: "let a = tokio_stream::iter([1, 3, 5]);\nlet b = tokio_stream::iter([2, 4, 6]);\nlet merged: Vec<_> = a.merge(b).collect().await;\nprintln!(\"merge: {merged:?}\");",
    mark: ["a.merge(b)"],
    title: "Interleave two streams",
    result: "merge: [1, 2, 3, 4, 5, 6]",
    say: "StreamExt::merge polls both streams and yields items as either one becomes ready, ending once both return None.",
  },
  {
    name: "impl Stream",
    code: "struct Countdown(u32);\n\nimpl Stream for Countdown {\n    type Item = u32;\n    fn poll_next(mut self: Pin<&mut Self>, _cx: &mut Context<'_>)\n        -> Poll<Option<Self::Item>>\n    {\n        if self.0 == 0 { Poll::Ready(None) }\n        else { let n = self.0; self.0 -= 1; Poll::Ready(Some(n)) }\n    }\n}",
    mark: ["fn poll_next", "Poll<Option<Self::Item>>"],
    title: "The trait underneath",
    result: "custom: [3, 2, 1]",
    say: "poll_next returns Poll::Pending while waiting, Poll::Ready(Some(item)) for a value, and Poll::Ready(None) when the stream is finished.",
  },
];
