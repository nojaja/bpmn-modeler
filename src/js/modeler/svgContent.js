/**
 * bpmn.svg ファイルの svg タグの content 属性に、編集用データ（base64）を
 * 埋め込む／取り出す処理。
 * ブラウザ標準の DOMParser と XMLSerializer を使う（テストでは別の実装を渡せる）。
 */

const XML_DECLARATION = /^\s*<\?xml[^>]*\?>\s*/;

function getImpl(impl) {
  return {
    DOMParser: (impl && impl.DOMParser) || globalThis.DOMParser,
    XMLSerializer: (impl && impl.XMLSerializer) || globalThis.XMLSerializer,
  };
}

function hasParseError(doc) {
  return doc.getElementsByTagName('parsererror').length > 0;
}

function firstElement(doc, tagName, attrName) {
  const list = doc.getElementsByTagName(tagName);
  for (let i = 0; i < list.length; i++) {
    if (!attrName || list[i].hasAttribute(attrName)) return list[i];
  }
  return null;
}

/**
 * svg タグに content 属性を付けた SVG 文字列を返す。
 * @param {string} svg 元の SVG 文字列
 * @param {string} content content 属性に入れる値
 * @param {{DOMParser?: Function, XMLSerializer?: Function}} [impl]
 * @returns {string}
 */
export function setSvgContent(svg, content, impl) {
  const {DOMParser, XMLSerializer} = getImpl(impl);
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const root = hasParseError(doc) ? null : firstElement(doc, 'svg');
  if (!root) throw new Error('could not parse SVG');
  root.setAttribute('content', content);
  let result = new XMLSerializer().serializeToString(doc);
  // DOM は XML 宣言を持たないので、元にあれば付け直す
  const declaration = svg.match(XML_DECLARATION);
  if (declaration && !XML_DECLARATION.test(result)) {
    result = declaration[0] + result;
  }
  return result;
}

/**
 * content 属性を持つ svg タグがあれば、その値を返す。なければ null。
 * @param {string} contents ファイルの中身（SVG または BPMN の XML）
 * @param {{DOMParser?: Function, XMLSerializer?: Function}} [impl]
 * @returns {string|null}
 */
export function getSvgContent(contents, impl) {
  if (!contents) return null;
  const {DOMParser} = getImpl(impl);
  let doc;
  try {
    doc = new DOMParser().parseFromString(contents, 'application/xml');
  } catch (e) {
    // 読めない内容は content なしとして扱う（呼び出し側がそのまま bpmn-js に渡す）
    return null;
  }
  if (hasParseError(doc)) return null;
  const svg = firstElement(doc, 'svg', 'content');
  return svg ? svg.getAttribute('content') : null;
}
