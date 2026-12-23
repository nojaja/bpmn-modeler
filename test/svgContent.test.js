import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
import { setSvgContent, getSvgContent } from '../src/js/modeler/svgContent';

const impl = { DOMParser, XMLSerializer };

// bpmn-js の saveSVG() が出す形に近い SVG
const svg = '<?xml version="1.0" encoding="utf-8"?>\n'
  + '<!-- created with bpmn-js / http://bpmn.io -->\n'
  + '<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">\n'
  + '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="100" height="50" viewBox="0 0 100 50" version="1.1">'
  + '<defs><marker id="m"><path d="M 1 5 L 11 10 L 1 15 Z"/></marker></defs>'
  + '<g class="djs-group"><rect x="1" y="2" width="3" height="4" style="fill: white"/>'
  + '<text>日本語 &amp; &lt;x&gt;</text></g></svg>';

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" id="D">'
  + '<bpmn:process id="P"><bpmn:task id="T" name="タスク &amp; 1"/></bpmn:process>'
  + '</bpmn:definitions>';

const base64 = Buffer.from(xml).toString('base64');

describe('svgContent', () => {
  test('embeds the content attribute and reads it back', () => {
    const out = setSvgContent(svg, base64, impl);
    const content = getSvgContent(out, impl);
    expect(content).toBe(base64);
    expect(Buffer.from(content, 'base64').toString()).toBe(xml);
  });

  test('keeps the XML declaration, the comment and the drawing', () => {
    const out = setSvgContent(svg, base64, impl);
    expect(out.startsWith('<?xml version="1.0" encoding="utf-8"?>')).toBe(true);
    expect(out).toContain('<!-- created with bpmn-js / http://bpmn.io -->');
    expect(out).toContain('<rect x="1" y="2" width="3" height="4" style="fill: white"/>');
    expect(out).toContain('日本語 &amp; &lt;x&gt;');
    expect(out).toContain(`content="${base64}"`);
  });

  test('replaces an existing content attribute', () => {
    const once = setSvgContent(svg, 'b2xk', impl);
    const twice = setSvgContent(once, base64, impl);
    expect(getSvgContent(twice, impl)).toBe(base64);
    expect(twice).not.toContain('b2xk');
  });

  test('returns null for a plain BPMN file', () => {
    expect(getSvgContent(xml, impl)).toBeNull();
  });

  test('returns null for an SVG without content', () => {
    expect(getSvgContent(svg, impl)).toBeNull();
  });

  test('returns null for empty or broken input', () => {
    expect(getSvgContent('', impl)).toBeNull();
    expect(getSvgContent(undefined, impl)).toBeNull();
    expect(getSvgContent('<svg content="x"', impl)).toBeNull();
  });

  test('throws on SVG that cannot be parsed', () => {
    expect(() => setSvgContent('<svg', base64, impl)).toThrow();
  });
});
