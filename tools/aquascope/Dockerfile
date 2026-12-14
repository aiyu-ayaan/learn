# Records what a Rust snippet does in memory. The compiler version is fixed by Aquascope.
FROM rust:1-bookworm
ENV RUSTUP_TOOLCHAIN=nightly-2026-05-01
RUN rustup toolchain install nightly-2026-05-01 --profile minimal \
      -c rust-src -c rustc-dev -c llvm-tools-preview -c miri
RUN cargo install aquascope_front --locked \
      --git https://github.com/cognitive-engineering-lab/aquascope \
      --rev f2d0a06034b86765a91f10b7c8e40ec31ecb87a6
RUN cargo miri setup
ENV LD_LIBRARY_PATH=/usr/local/rustup/toolchains/nightly-2026-05-01-x86_64-unknown-linux-gnu/lib
WORKDIR /work
