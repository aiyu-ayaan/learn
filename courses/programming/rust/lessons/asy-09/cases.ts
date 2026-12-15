// Results from real runs with rustc 1.100.1 (edition 2024) and tokio 1.54.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "std::sync::Mutex (short)",
    code: "let total = Arc::new(StdMutex::new(0_u32));\nfor i in 1..=3 {\n    let total = Arc::clone(&total);\n    handles.push(tokio::spawn(async move {\n        {\n            let mut guard = total.lock().unwrap();\n            *guard += i;\n        }\n        tokio::time::sleep(Duration::from_millis(5)).await;\n    }));\n}",
    mark: ["let mut guard = total.lock().unwrap();", "}"],
    title: "Drop the guard before .await",
    result: "std_short: 6",
    say: "The braces end before .await, so the MutexGuard is dropped before the task yields. Nothing holds a non-Send guard across a suspension point, and the lock is held for nanoseconds.",
  },
  {
    name: "std::sync::Mutex across .await",
    code: "let handle = tokio::spawn(async move {\n    let mut guard = c.lock().unwrap();\n    *guard += 1;\n    tokio::time::sleep(Duration::from_millis(5)).await;\n});",
    mark: ["let mut guard = c.lock().unwrap();", ".await;"],
    title: "Rejected by the compiler",
    result: "error: future cannot be sent between threads safely\n  = help: the trait `Send` is not implemented for `std::sync::MutexGuard<'_, i32>`\nnote: future is not `Send` as this value is used across an await",
    say: "A task on Tokio's multi-threaded runtime may resume on a different OS thread after .await. std::sync::MutexGuard is !Send, so the compiler refuses to spawn this future.",
  },
  {
    name: "tokio::sync::Mutex",
    code: "let mut guard = log.lock().await;\nguard.push(format!(\"{id}:start\"));\ntokio::time::sleep(Duration::from_millis(5)).await;\nguard.push(format!(\"{id}:end\"));",
    mark: ["log.lock().await;"],
    title: "An async lock yields instead of blocking",
    result: "tokio_mutex: [\"a:start\", \"a:end\", \"b:start\", \"b:end\"]",
    say: "tokio::sync::Mutex::lock returns a future whose guard is Send. While task a sleeps holding the guard, task b yields its worker thread instead of blocking it.",
  },
  {
    name: "mpsc + oneshot",
    code: "enum Cmd {\n    Set { key: String, val: i32 },\n    Get { key: String, reply: oneshot::Sender<Option<i32>> },\n}\n// One owner task holds HashMap with no Mutex at all.\nlet (reply_tx, reply_rx) = oneshot::channel();\ntx.send(Cmd::Get { key: \"hits\".into(), reply: reply_tx }).await.unwrap();\nlet got = reply_rx.await.unwrap();",
    mark: ["oneshot::channel()", "reply_rx.await"],
    title: "Own the state in one task",
    result: "mpsc_oneshot: Some(42)",
    say: "One task owns the HashMap exclusively, so no lock is needed. Callers send a command on an mpsc channel and attach a oneshot sender for the reply.",
  },
  {
    name: "watch & broadcast",
    code: "let (tx, mut rx) = watch::channel(\"v1\");\ntx.send(\"v2\").unwrap();\ntx.send(\"v3\").unwrap();\nrx.changed().await.unwrap();\nprintln!(\"watch: {}\", *rx.borrow());\n\nlet (btx, mut brx1) = broadcast::channel(8);\nlet mut brx2 = btx.subscribe();\nbtx.send(\"hello\").unwrap();",
    mark: ["watch::channel", "broadcast::channel"],
    title: "Latest value vs every message",
    result: "watch: v3\nbroadcast: hello, hello",
    say: "watch keeps only the newest value, so the receiver sees v3 and skips v2. broadcast delivers every sent message to every active subscriber.",
  },
];
