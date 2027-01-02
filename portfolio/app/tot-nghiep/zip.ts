const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});
const crc32 = (data: Uint8Array) => {
  let c = 0xffffffff;
  for (const byte of data) c = TABLE[(c ^ byte) & 255] ^ (c >>> 8);
  return ~c >>> 0;
};

/** One file out of many. Photos are compressed already, so they are only stored. Names must be plain ASCII; 4 GB at most. */
export async function zip(files: File[]) {
  const body: BlobPart[] = [], index: BlobPart[] = [];
  let offset = 0, indexSize = 0;
  const day = (2027 - 1980) * 512 + 4 * 32 + 1; // DOS dates have to be something
  for (const file of files) {
    const name = new TextEncoder().encode(file.name);
    const crc = crc32(new Uint8Array(await file.arrayBuffer()));
    // Shared by both headers: version, flags, method, time, date, crc, sizes, name length, extra length.
    const facts = (view: DataView, at: number) => {
      view.setUint16(at, 20, true);
      view.setUint16(at + 8, day, true);
      view.setUint32(at + 10, crc, true);
      view.setUint32(at + 14, file.size, true);
      view.setUint32(at + 18, file.size, true);
      view.setUint16(at + 22, name.length, true);
    };
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    facts(local, 4);
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    facts(entry, 6);
    entry.setUint32(42, offset, true);
    body.push(local, name, file);
    index.push(entry, name);
    offset += 30 + name.length + file.size;
    indexSize += 46 + name.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, indexSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...body, ...index, end], { type: "application/zip" });
}
