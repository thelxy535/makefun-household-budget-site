// main.ts — 家计本的提交程序（Node 22，标准库 only）。
// 它把仓库里的 app/ 和 screenshots/ 原样交给 /output，
// 再用 vendor/makefun-frontend.ts 里的 buildDossier 写出 /output/dossier.json，
// 那是评委读到的站点摘要：截图、首屏加载的文件和字节、全部源码。
// 在评分容器外跑时，用 MAKEFUN_OUTPUT_DIR 代替 /output：
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// 评分器的上限（见 RULES.txt 的 gate）：截图最多 4 张、每张至多 256 KiB；
// app/ 最多 993 个文件和目录、总共至多 16 MiB；dossier 正文至多 160 KiB。
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
