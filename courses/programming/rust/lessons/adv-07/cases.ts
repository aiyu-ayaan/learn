// Results from real runs with rustc 1.100.1 and, where marked, rustc 1.102.0-nightly (2026-11-29), on x86-64 Linux.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: '1 source',
    code: `fn double(x: u32) -> u32 {
    x * 2
}

fn main() {
    println!("{}", double(21));
}`,
    title: 'Text in a file',
    result: `$ rustc main.rs && ./main
42`,
    say: 'The lexer cuts this text into tokens, and the parser builds a syntax tree (AST) from them. No flag on stable prints either.',
  },
  {
    name: '2 expanded',
    code: `rustc +nightly -Zunpretty=expanded main.rs`,
    title: 'After macro expansion (nightly only)',
    result: `#![feature(prelude_import)]
extern crate std;
#[prelude_import]
use std::prelude::rust_2024::*;
fn double(x: u32) -> u32 { x * 2 }

fn main() { { ::std::io::_print(format_args!("{0}\\n", double(21))); }; }`,
    say: 'println! is gone: macro expansion replaced it with a call to _print. The prelude import that every crate gets is now written out.',
  },
  {
    name: '3 HIR',
    code: `rustc +nightly -Zunpretty=hir main.rs`,
    title: 'High-level IR: desugared, then type checked (nightly only)',
    result: `fn double(x: u32) -> u32 { x * 2 }

fn main() {
    {
        ::std::io::_print({
                super let args = (&double(21),);
                super let args = [format_argument::new_display(args.0)];
                unsafe { format_arguments::new(b"\\xc0\\x01\\n\\x00", &args) }
            });
    };
}`,
    say: 'Lowering to HIR removed format_args! too. Type inference, trait solving and type checking work on this form.',
  },
  {
    name: '4 MIR',
    code: `rustc --emit=mir main.rs`,
    title: 'Mid-level IR: basic blocks (stable)',
    result: `fn double(_1: u32) -> u32 {
    debug x => _1;
    let mut _0: u32;
    let mut _2: (u32, bool);

    bb0: {
        _2 = MulWithOverflow(copy _1, const 2_u32);
        assert(!move (_2.1: bool), "attempt to compute \`{} * {}\`, which would overflow", copy _1, const 2_u32) -> [success: bb1, unwind continue];
    }

    bb1: {
        _0 = move (_2.0: u32);
        return;
    }
}`,
    mark: ['MulWithOverflow', 'assert('],
    say: 'x * 2 became a multiply that also reports overflow, then an assert. The borrow checker works on this form: numbered places and blocks that jump to each other.',
  },
  {
    name: '5 LLVM IR',
    code: `rustc --emit=llvm-ir main.rs`,
    title: 'LLVM IR (stable)',
    result: `define internal i32 @_RNvCsl8imeE7Hi1r_4main6double(i32 %x) unnamed_addr #1 !guid !17 {
start:
  %0 = call { i32, i1 } @llvm.umul.with.overflow.i32(i32 %x, i32 2)
  %_2.0 = extractvalue { i32, i1 } %0, 0
  %_2.1 = extractvalue { i32, i1 } %0, 1
  br i1 %_2.1, label %panic, label %bb1

bb1:
  ret i32 %_2.0

panic:
  call void @_RNvNtNtCsiNekjdl96nZ_4core9panicking11panic_const24panic_const_mul_overflow(...)
  unreachable
}`,
    mark: ['@llvm.umul.with.overflow.i32'],
    say: 'rustc hands this to LLVM. The name of double is now mangled, so each function in every crate has a unique symbol.',
  },
  {
    name: '6 assembly',
    code: `rustc --emit=asm main.rs`,
    title: 'Machine code for x86-64 (stable)',
    result: `_RNvCsl8imeE7Hi1r_4main6double:
	pushq	%rax
	movl	%edi, %eax
	movl	$2, %ecx
	mull	%ecx
	movl	%eax, 4(%rsp)
	seto	%al
	jo	.LBB7_2
	movl	4(%rsp), %eax
	popq	%rcx
	retq`,
    mark: ['mull', 'jo'],
    say: 'LLVM picked real instructions: mull multiplies, jo jumps to the panic when the overflow flag is set.',
  },
  {
    name: '7 link',
    code: `rustc --print link-args main.rs`,
    title: 'Linking: one file from many',
    result: `"cc" ... ".../libstd-4bd8b0308e1f99f0.rlib"
         ".../libpanic_unwind-072a34c08bc12667.rlib" ...

$ file main
main: ELF 64-bit LSB pie executable, x86-64, ... dynamically linked`,
    say: 'The linker, here started through cc, joins the object file of main.rs with the compiled std and its dependencies into one program.',
  },
];
