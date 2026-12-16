// Results from real runs with rustc 1.100.1 (edition 2024) on x86-64 Linux.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'core',
    code: `#![no_std]

pub fn total(xs: &[u32]) -> Option<u32> {
    let sum: u32 = xs.iter().sum();
    if sum == 0 { None } else { Some(sum) }
}`,
    mark: ['#![no_std]'],
    title: 'core: types, slices, iterators, Option, Result',
    result: '(compiles)',
    say: 'core needs no operating system and no heap. Option, slices and iterators all come from core, so this library builds.',
  },
  {
    name: 'Vec',
    code: `#![no_std]

pub fn evens(limit: u32) -> Vec<u32> {
    (0..limit).filter(|n| n % 2 == 0).collect()
}`,
    mark: ['Vec<u32>'],
    title: 'No heap in core',
    result: `error[E0425]: cannot find type \`Vec\` in this scope
 --> main.rs:3:29
  |
3 | pub fn evens(limit: u32) -> Vec<u32> {
  |                             ^^^ not found in this scope`,
    say: 'Vec needs heap memory. The core prelude does not contain it.',
  },
  {
    name: 'alloc',
    code: `#![no_std]

extern crate alloc;
use alloc::vec::Vec;

pub fn evens(limit: u32) -> Vec<u32> {
    (0..limit).filter(|n| n % 2 == 0).collect()
}`,
    mark: ['extern crate alloc;', 'use alloc::vec::Vec;'],
    title: 'alloc: Box, Vec, String, when there is a heap',
    result: '(compiles)',
    say: 'The alloc crate holds the heap types. A program that uses it must also provide an allocator; on a computer with an operating system, std usually gives one.',
  },
  {
    name: 'println!',
    code: `#![no_std]

pub fn show(n: u32) {
    println!("{n}");
}`,
    mark: ['println!'],
    title: 'std: files, threads, printing, the runtime',
    result: `error: cannot find macro \`println\` in this scope
 --> main.rs:4:5
  |
4 |     println!("{n}");
  |     ^^^^^^^`,
    say: 'Printing needs an operating system to write to. That lives in std, which no_std leaves out.',
  },
];
