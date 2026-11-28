import type { APIRoute } from 'astro';
import { REPO_URL, firstParagraph, isIndex, loadDocs } from '../lib/docs';

/**
 * /llms.txt — an index (https://llmstxt.org) pointing language models at the
 * raw Markdown sources, with a description of what each file covers.
 */
export const GET: APIRoute = ({ site }) => {
  const docs = loadDocs();
  const base = new URL(import.meta.env.BASE_URL.replace(/\/?$/, '/'), site);
  const url = (file: string) => new URL(file, base).href;
  const index = docs.find(isIndex);
  const guides = docs.filter((d) => !isIndex(d));

  const readme = index?.raw ?? '';
  const paragraphs = readme
    .replace(/^#\s+.+$/m, '')
    .split(/^##\s+/m)[0]
    .split(/\n\s*\n/)
    .map((p) => p.trim().replace(/\s*\n\s*/g, ' '))
    .filter(Boolean);

  const lines = [
    '# Sonim XP8 (XP8800) hardware and firmware reference',
    '',
    `> ${paragraphs[0] ?? firstParagraph(readme)}`,
    '',
    ...paragraphs.slice(1).flatMap((p) => [p, '']),
    'This file indexes the documentation as plain Markdown. Every link below is the',
    'raw, unmodified Markdown source of one page, byte-for-byte identical to the file',
    `at the root of the source repository (${REPO_URL}). The pages are written as a`,
    'standalone reference: they describe the SoC, PMICs, display, touch, keys, audio,',
    'wireless, cameras, sensors, NFC, power, connectors, pin map, memory map,',
    'partitions, boot chain, bootloader unlock, EDL, fastboot, NV backup, stock',
    'firmware, and mainline Linux support. Read the overview first, then the page',
    'that matches the task at hand. Links between pages use relative `.md` paths,',
    'which resolve against the same directory as this file.',
    '',
    '## Overview',
    '',
    ...(index
      ? [
          `- [Overview (${index.file})](${url(index.file)}): Start here. Explains what the XP8 is, how to read the confidence labels, the contents of the wiki, and the safety rules.`,
        ]
      : []),
    '',
    '## Documentation',
    '',
    ...guides.map((d) => {
      const intro = firstParagraph(d.raw).replace(/:$/, '.');
      const covers = d.description ? ` Covers: ${d.description}.` : '';
      return `- [${d.label}](${url(d.file)}): ${intro}${covers}`;
    }),
    '',
    '## Optional',
    '',
    `- [Full text](${url('llms-full.txt')}): Every page above concatenated into one Markdown file, for loading the whole set into context at once.`,
    `- [Source repository](${REPO_URL}): Git history, issues, and pull requests for these documents.`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
