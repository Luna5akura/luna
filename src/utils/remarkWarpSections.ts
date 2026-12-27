import type { Plugin } from 'unified';
import type { Node, Parent } from 'unist';

function group(children: Node[], properties?: Record<string, string>): Parent {
  return {
    type: 'element',
    children,
    data: { hName: 'div', hProperties: properties },
  } as Parent;
}

// Keep headings outside deferred content so the TOC can locate them without
// forcing layout of all the KaTeX spans. The browser remembers measured sizes.
function sectionBody(blocks: Node[], source: string) {
  const start = blocks[0]?.position?.start.offset;
  const end = blocks[blocks.length - 1]?.position?.end.offset;
  if (start === undefined || end === undefined) return blocks;

  const text = source.slice(start, end);
  // Let images reserve their true aspect ratio and use native lazy loading.
  if (!text.includes('$') || text.includes('![')) return blocks;

  // Estimate lines in em units for the first scroll, allowing for the wider
  // glyphs of CJK text and for equations that occupy their own lines.
  const displays = text.match(/\$\$[\s\S]*?\$\$/g) ?? [];
  const inline = text.replace(/\$\$[\s\S]*?\$\$/g, '').replace(/\\[a-zA-Z]+/g, 'x');
  const width = inline.length + (inline.match(/[\u3000-\u9fff]/g)?.length ?? 0);
  const estimate = (columns: number) =>
    Math.ceil(1.85 * width / columns + 2 * blocks.length + 4 * displays.length);

  return [group(blocks, {
    className: 'math-section',
    style: `--wide-height:${estimate(100)}em;--narrow-height:${estimate(40)}em`,
  })];
}

const remarkWrapSections: Plugin = () => {
  return (tree, file) => {
    const parent = tree as Parent;
    const source = file.toString();
    const sections: Node[] = [];
    let heading: Node | undefined;
    let body: Node[] = [];

    const flush = () => {
      if (!heading && !body.length) return;
      const content = sectionBody(body, source);
      sections.push(group(heading ? [heading, ...content] : content));
      body = [];
    };

    for (const node of parent.children) {
      if (node.type === 'heading') {
        flush();
        heading = node;
      } else {
        body.push(node);
      }
    }
    flush();
    parent.children = sections;
  };
};

export default remarkWrapSections;
