export async function run(bytes, input) {
  let memory,
    out = "",
    data = new TextEncoder().encode(input + "\n");
  function io(fd, v, n, count) {
    let m = new Uint8Array(memory.buffer),
      d = new DataView(m.buffer),
      total = 0;
    for (let i = 0; i < n; i++, v += 8) {
      let start = d.getUint32(v, true),
        len = d.getUint32(v + 4, true);
      if (fd === 0) {
        len = Math.min(len, data.length);
        m.set(data.slice(0, len), start);
        data = data.slice(len);
      }
      if (fd === 1)
        out += new TextDecoder().decode(m.subarray(start, start + len));
      total += len;
    }
    d.setUint32(count, total, true);
    return 0;
  }
  const bad = () => 8;
  const { instance } = await WebAssembly.instantiate(bytes, {
    wasi_snapshot_preview1: {
      fd_close: bad,
      fd_fdstat_get: bad,
      fd_prestat_get: bad,
      fd_prestat_dir_name: bad,
      fd_seek: bad,
      fd_read: io,
      fd_write: io,
      proc_exit(code) {
        if (code === 42)
          throw Error(
            "Over 200 structures. Reduce the energy window or use Zuker.",
          );
        throw Error("ViennaRNA exit " + code);
      },
      random_get(p, n) {
        crypto.getRandomValues(new Uint8Array(memory.buffer, p, n));
        return 0;
      },
    },
  });
  memory = instance.exports.memory;
  instance.exports._start();
  return JSON.parse(out);
}
