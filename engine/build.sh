set -e
export ZIG_GLOBAL_CACHE_DIR=/tmp/zig-cache
root=$PWD
cd "$1"
sed -i '/^#define VRNA_WITH_PTHREADS/d' config.h
python -m ziglang cc -target wasm32-wasi -O2 -Wno-error -w -DHAVE_CONFIG_H -I. -Isrc -Isrc/ViennaRNA -Isrc/cephes -D_DEFAULT_SOURCE -D_WASI_EMULATED_SIGNAL -lwasi-emulated-signal $(find src/ViennaRNA -name '*.c' ! -name '*avx*' ! -name '*sse*' ! -name 'svm_utils.c' ! -name 'zscore.c' ! -name 'ali_plex.c') src/json/json.c src/cephes/{kn,const,mtherr,expn}.c "$root/engine/main.c" -o "$root/public/fold.wasm"
