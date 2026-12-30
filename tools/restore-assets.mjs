// Restore missing MIT-licensed runtime assets from the matching Strada source release.
// The manifest is pinned and SHA-1 verified; existing fork files are never overwritten.
import { createHash } from 'node:crypto';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const sourceRepo = 'Leonxlnx/Strada';
const sourceCommit = '49c6e860c5370dbeac152e8b1a59f57cb88c219a';
const assets = [
  {
    "path": "public/models/1-lite.car",
    "sha": "157c0e34ba92824dffafa5ec162699b505c68241",
    "size": 203664
  },
  {
    "path": "public/models/1.car",
    "sha": "b73d126bba4b22b482b3fefcb19259b5d2f44a15",
    "size": 3291092
  },
  {
    "path": "public/models/2-lite.car",
    "sha": "b6353c01d3e1f464f00dd5e2575478f51473bac9",
    "size": 225916
  },
  {
    "path": "public/models/2.car",
    "sha": "8ceb3fa14c787b35affcaacebd1f7ac59668cda3",
    "size": 2977324
  },
  {
    "path": "public/models/3-lite.car",
    "sha": "a7622ba94eba07507942e6af32f465aa36a3bb79",
    "size": 362276
  },
  {
    "path": "public/models/4-lite.car",
    "sha": "e381e0df65a727991f1ab3c3d8a4b260ab7a2391",
    "size": 382508
  },
  {
    "path": "public/models/5-lite.car",
    "sha": "ba30f3a8599635cac14b336e3265e03dc64087ee",
    "size": 351748
  },
  {
    "path": "public/models/ali.bin",
    "sha": "b31b7b91de6208fd638264063450773127c71083",
    "size": 49532
  },
  {
    "path": "public/models/argine.bin",
    "sha": "05d3307dba6f0140acc07d78fcb928db677ad65c",
    "size": 31648
  },
  {
    "path": "public/models/bridges.bin",
    "sha": "9f921246fc97366efff21074c5265ea5197d5d88",
    "size": 1508268
  },
  {
    "path": "public/models/cascata.bin",
    "sha": "9294fc1af18fe93c9e2bc6c42996c37e1c649164",
    "size": 703680
  },
  {
    "path": "public/models/cockpit.bin",
    "sha": "5b0ae5a3a1008dbea9fdacaf7c7438005cf28078",
    "size": 3598816
  },
  {
    "path": "public/models/contact.bin",
    "sha": "a0a4359e7c09cef73a342723e4eb100cf7fb8e49",
    "size": 49152
  },
  {
    "path": "public/models/crinale.bin",
    "sha": "fe0d4e260072feb93fc897d8a601514738d21f6a",
    "size": 130512
  },
  {
    "path": "public/models/cronometro.bin",
    "sha": "5240428316570e8ea4603430b2ca3956601773e9",
    "size": 116023
  },
  {
    "path": "public/models/falesia.bin",
    "sha": "184565a6ff4d79e562f8d69280206478cb2c5259",
    "size": 420928
  },
  {
    "path": "public/models/forte.bin",
    "sha": "725b011bd187f1e28b547cbe7acc2505ae3aface",
    "size": 367277
  },
  {
    "path": "public/models/funivia.bin",
    "sha": "c765afcd4426dcfe448d2ae3fbcd22b8afa449a5",
    "size": 196351
  },
  {
    "path": "public/models/ivy.bin",
    "sha": "4b9976ee35b6b41165bd2559f19e97b73bf44d4c",
    "size": 185363
  },
  {
    "path": "public/models/lago.bin",
    "sha": "b64e7518ca737f528ccd20a49d451d096adf32f7",
    "size": 2410308
  },
  {
    "path": "public/models/lampglass.bin",
    "sha": "da911763765ae634785a403e7630f34ffccb4cad",
    "size": 235592
  },
  {
    "path": "public/models/osservatorio.bin",
    "sha": "0c5debec98a34679d2c0dad270d280bf3323ede3",
    "size": 423648
  },
  {
    "path": "public/models/pace.bin",
    "sha": "f588400ff6343e9bd28e4f96fb3056cc454d0c36",
    "size": 162992
  },
  {
    "path": "public/models/pass.bin",
    "sha": "697b78982108b3f713b1d0806f7aa45ba39f9beb",
    "size": 1466536
  },
  {
    "path": "public/models/pietra.bin",
    "sha": "04686fd12ab768bc5f1b36eb12c2e63239955fc6",
    "size": 91560
  },
  {
    "path": "public/models/porto.bin",
    "sha": "635ca5671ee26c81ff950bc25306dc1c9a4ff211",
    "size": 536538
  },
  {
    "path": "public/models/promontorio.bin",
    "sha": "068df65e7b905b7a9364707d47d0103ce2dd682b",
    "size": 711917
  },
  {
    "path": "public/models/rami.bin",
    "sha": "8a6f300aec03e44ce273656a279ce09aa58b1fb0",
    "size": 11676
  },
  {
    "path": "public/models/riva.bin",
    "sha": "de9bfe1757d3274c0fff29d9eb5b7c83d0a10e6b",
    "size": 1289248
  },
  {
    "path": "public/models/sottobosco.bin",
    "sha": "1c68a05a526c4bfb8ba3b8928bd6088ff127cade",
    "size": 33048
  },
  {
    "path": "public/models/stella.bin",
    "sha": "43d359de308e0e8c9eb83a14bae0133c0f884882",
    "size": 1967308
  },
  {
    "path": "public/models/tunnels.bin",
    "sha": "a58c023a737b9db1c578725a44a7e539714efc21",
    "size": 1940647
  },
  {
    "path": "public/models/villages.bin",
    "sha": "ec06d504fa968e535a463218b2b9c944a089096f",
    "size": 3539752
  },
  {
    "path": "public/plates/1.webp",
    "sha": "d51a4eaae5fcc4f83589e82dceb23e0af01acd01",
    "size": 341892
  },
  {
    "path": "public/plates/2.webp",
    "sha": "07bf062e5c8db361bc3f5002b9d5c34bc3b16856",
    "size": 598690
  },
  {
    "path": "public/plates/3.webp",
    "sha": "9646b7c30681e4a69db282f24c11ff2239407887",
    "size": 375706
  },
  {
    "path": "public/plates/4.webp",
    "sha": "50bf6563186bea20291c592743ad3bfca4f497cc",
    "size": 442256
  },
  {
    "path": "public/plates/5.webp",
    "sha": "f5eb10d0a0950ec41ec97ae17e941956fb0c4291",
    "size": 460568
  },
  {
    "path": "public/plates/6.webp",
    "sha": "ee3079b85fc9d2eba004ecbd6ff1dbf1d16b097f",
    "size": 420880
  },
  {
    "path": "public/plates/7.webp",
    "sha": "f5f7725d3648f2c48c97891048f70f1e734952b5",
    "size": 332190
  },
  {
    "path": "public/plates/8.webp",
    "sha": "80404a60f34080cf67d239f6b7d2f036bd1828a4",
    "size": 323936
  },
  {
    "path": "public/plates/9.webp",
    "sha": "d548577932eca094d4b062e14ca0eb7ceb1e93d0",
    "size": 375630
  },
  {
    "path": "public/sound/Afterglow.mp3",
    "sha": "7f356c39bec32bc4c2876da319182bca623da3e5",
    "size": 3429960
  },
  {
    "path": "public/sound/Highline.mp3",
    "sha": "413b721bc9a4d6e37b0f1b9cd67ac6dfeb186a9a",
    "size": 3447722
  },
  {
    "path": "public/surface/aretes.webp",
    "sha": "008a56685b4a9bf0d39d39e6beb7b85bc36d464a",
    "size": 1080950
  },
  {
    "path": "public/surface/bark.png",
    "sha": "a667518ef920be7dc961236238d18cd6e5c560df",
    "size": 2913339
  },
  {
    "path": "public/surface/beads.png",
    "sha": "d3680ed5e85f1304bd9f14cfdffb05dddd71b79d",
    "size": 2864589
  },
  {
    "path": "public/surface/bosco.bin",
    "sha": "dced7749a4895e55a0c5b2bae5e5454b53128151",
    "size": 2097164
  },
  {
    "path": "public/surface/botany.webp",
    "sha": "a7afaa1113938cdb8fd80e6081e49af971ec1854",
    "size": 4133100
  },
  {
    "path": "public/surface/bridges.webp",
    "sha": "f1dc922963a2254f2182a768eb6a36c53c6ba3bf",
    "size": 816008
  },
  {
    "path": "public/surface/chip.png",
    "sha": "d847e4320f67292426dbe9d6951e51a75a742412",
    "size": 3736130
  },
  {
    "path": "public/surface/fields.png",
    "sha": "f55e65c24cfdf4dcb81d589beb511537c0be7a50",
    "size": 2207559
  },
  {
    "path": "public/surface/forte.webp",
    "sha": "07caf68a8120468e0670b3f8a6c5346d6b18cf5e",
    "size": 1232304
  },
  {
    "path": "public/surface/groves.png",
    "sha": "119a172ba5097ea1a4a5faf52c2879d3fc2f6bae",
    "size": 3192830
  },
  {
    "path": "public/surface/luce.webp",
    "sha": "d88bea69d8b8d2f0b124e4da91870001ae85a10e",
    "size": 882834
  },
  {
    "path": "public/surface/relief.webp",
    "sha": "68a34d977335c81e3333c311b4ee7ef654e2a39c",
    "size": 476714
  },
  {
    "path": "public/surface/schist.png",
    "sha": "fc1efdaedb0d7546ae43b9aa6b259d0efd81261d",
    "size": 3072313
  },
  {
    "path": "public/surface/slate.png",
    "sha": "b073f3f1a220278050bb2635eaf978fc47d8e5ed",
    "size": 7292413
  },
  {
    "path": "public/surface/stella.webp",
    "sha": "22c0de6de26c125e7312c9824c31ee3c8f3cbe98",
    "size": 1502706
  },
  {
    "path": "public/surface/tramonto.webp",
    "sha": "05401dadb7915b2a5432dc180a55dd63a6797647",
    "size": 1768270
  },
  {
    "path": "public/surface/treeline.webp",
    "sha": "bd86cef075cb4890a5a7ae1e7ea47733cc8f75eb",
    "size": 2222506
  },
  {
    "path": "public/surface/tunnels.webp",
    "sha": "29edfd52f124510bc16eefbe5fc8f30aba59573f",
    "size": 1081164
  },
  {
    "path": "public/surface/villages.webp",
    "sha": "e0d8546ecd73a367d1e51a58f845cc6572c8d443",
    "size": 3985252
  }
];
const missing = [];
for (const item of assets) {
  const destination = resolve(process.cwd(), item.path);
  try { await access(destination); } catch { missing.push({ ...item, destination }); }
}
let cursor = 0;
async function worker() {
  while (cursor < missing.length) {
    const item = missing[cursor++];
    const urls = [
      `https://raw.githubusercontent.com/${sourceRepo}/${sourceCommit}/${item.path}`,
      `https://cdn.jsdelivr.net/gh/${sourceRepo}@${sourceCommit}/${item.path}`
    ];
    let bytes, lastError;
    for (const url of urls) {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        bytes = Buffer.from(await response.arrayBuffer());
        if (bytes.length !== item.size) throw new Error(`size ${bytes.length}, expected ${item.size}`);
        break;
      } catch (error) { lastError = error; bytes = undefined; }
    }
    if (!bytes) throw new Error(`Asset download failed: ${item.path} (${lastError?.message || 'unknown error'})`);
    const gitHash = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
    if (gitHash !== item.sha) throw new Error(`Asset integrity check failed: ${item.path}`);
    await mkdir(dirname(item.destination), { recursive: true });
    await writeFile(item.destination, bytes);
    console.log(`[assets] restored ${item.path} (${bytes.length} bytes)`);
  }
}
await Promise.all(Array.from({ length: 5 }, () => worker()));
console.log(`[assets] restored ${missing.length} missing assets; ${assets.length - missing.length} files preserved.`);
