import * as zipModule from '../creative-codec/fflate-0.8.2.js';

const {Zip, ZipPassThrough, ZipDeflate} = globalThis.fflate || zipModule.default;
const mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const ns = 'http://schemas.openxmlformats.org';
const office = ns + '/officeDocument/2006/relationships';
const drawing = ns + '/drawingml/2006';
const w = ns + '/wordprocessingml/2006/main';
const m = ns + '/officeDocument/2006/math';
const namespaces = `xmlns:w="${w}" xmlns:m="${m}"`;
const utf8 = new TextEncoder();
const rels = entries => `<Relationships xmlns="${ns}/package/2006/relationships">${entries}</Relationships>`;
const badImage = () => Error('题图不完整，请重新导出。');

// The authenticated image endpoint returns a metadata-free JPEG. Read its
// dimensions without expanding full-sized photos into bitmaps on the phone.
function jpeg(encoded) {
  if (typeof encoded !== 'string' || encoded.length > 8 * 1024 * 1024) throw badImage();
  let binary;
  try { binary = atob(encoded); } catch { throw badImage(); }
  const raw = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) raw[i] = binary.charCodeAt(i);
  const read = i => raw[i] * 256 + raw[i+1];
  if (read(0) !== 0xffd8 || read(raw.length-2) !== 0xffd9) throw badImage();
  let width, height;
  for (let pos = 2; pos + 4 < raw.length;) {
    const mark = read(pos), size = read(pos+2);
    if (raw[pos] !== 0xff || size < 2 || pos+2+size >= raw.length-2) break;
    if (mark === 0xffc0 || mark === 0xffc2) {
      if (size < 8) break;
      height = read(pos+5);
      width = read(pos+7);
    }
    if (mark === 0xffda && width && height) return {raw, width, height};
    pos += size + 2;
  }
  throw badImage();
}

function heading(n) {
  return `<w:p>
    <w:pPr><w:keepNext/><w:spacing w:before="0" w:after="100" w:line="320" w:lineRule="atLeast"/></w:pPr>
    <w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Microsoft YaHei"/>
      <w:b/><w:color w:val="000000"/><w:sz w:val="24"/></w:rPr><w:t>第 ${n} 题</w:t></w:r>
  </w:p>`;
}

function picture(n, width, height) {
  // Fit between A4 margins without upscaling smaller crops excessively.
  const scale = 36000 * Math.min(172/width, 216/height, 25.4/120);
  const extent = `cx="${Math.round(scale*width)}" cy="${Math.round(scale*height)}"`;
  return `<w:p>
    <w:pPr><w:keepLines/><w:spacing w:before="0" w:after="1400" w:line="240" w:lineRule="auto"/></w:pPr>
    <w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">
      <wp:extent ${extent}/><wp:docPr id="${n}" name="题图 ${n}"/>
      <wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>
      <a:graphic><a:graphicData uri="${drawing}/picture"><pic:pic>
        <pic:nvPicPr><pic:cNvPr id="${n}" name="${n}.jpg"/><pic:cNvPicPr/></pic:nvPicPr>
        <pic:blipFill><a:blip r:embed="q${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
        <pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${extent}/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>
      </pic:pic></a:graphicData></a:graphic>
    </wp:inline></w:drawing></w:r>
  </w:p>`;
}

// Accept only paragraphs and equations from the authenticated question
// endpoint. Reject fields, comments, relationships and package resources.
const elements = new Set('p pPr spacing jc keepNext keepLines r rPr rFonts sz lang t'.split(' '));
const attributes = new Set('after before line lineRule val ascii hAnsi eastAsia'.split(' '));
function checkWord(fragment) {
  const invalid = Error('题目格式不完整，无法导出 Word。');
  if (typeof fragment !== 'string' || !fragment || fragment.length > 262144 ||
      /<[?!]|[\uFFFD\uD800-\uDFFF]/u.test(fragment)) throw invalid;
  const doc = new DOMParser().parseFromString(`<root ${namespaces}>${fragment}</root>`, 'application/xml');
  const root = doc.documentElement;
  if (root.nodeName !== 'root' || !root.childElementCount || doc.getElementsByTagName('parsererror').length) throw invalid;
  for (const part of root.childNodes) {
    if (part.nodeName !== 'w:p' && (part.nodeType !== 3 || part.nodeValue.trim())) throw invalid;
  }
  for (const el of root.getElementsByTagName('*')) {
    if (el.namespaceURI !== m && !(el.namespaceURI === w && elements.has(el.localName))) throw invalid;
    for (const attr of el.attributes) {
      if (attr.name === 'xml:space' || (attr.namespaceURI === m && attr.localName === 'val')) continue;
      if (attr.namespaceURI !== w || !attributes.has(attr.localName)) throw invalid;
    }
  }
  if (!root.textContent.trim() || root.textContent.includes('\uFFFD')) throw invalid;
}

export function createDocx() {
  const parts = [], questions = [], links = [];
  let bytes = 0;
  const zip = new Zip((error, data) => {
    if (error) throw Error('无法生成 Word 文件，请重新导出。');
    parts.push(new Blob([data]));
  });
  function file(path, data) {
    const entry = new ZipPassThrough(path);
    entry.mtime = new Date(2000, 0, 1);
    zip.add(entry);
    entry.push(data, true);
  }
  const xml = (path, value) => file(path, utf8.encode(value));
  function next(size) {
    if (questions.length >= 100) throw Error('一次最多导出 100 道题，请分批导出。');
    if (bytes + size > 64 * 1024 * 1024) throw Error('题目总大小超过 64 MB，请分批导出。');
    bytes += size;
    return questions.length + 1;
  }
  return {
    addWord(fragment) {
      checkWord(fragment);
      const n = next(utf8.encode(fragment).length);
      questions.push(heading(n) + fragment);
    },
    add(imageBase64) {
      const {raw, width, height} = jpeg(imageBase64);
      const n = next(raw.length);
      file(`word/media/${n}.jpg`, raw);
      questions.push(heading(n) + picture(n, width, height));
      links.push(`<Relationship Id="q${n}" Type="${office}/image" Target="media/${n}.jpg"/>`);
    },
    finish() {
      if (!questions.length) throw Error('请先选择要导出的题目。');
      xml('[Content_Types].xml', `<Types xmlns="${ns}/package/2006/content-types">
        <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
        <Default Extension="jpg" ContentType="image/jpeg"/>
        <Override PartName="/word/document.xml" ContentType="${mime}.main+xml"/>
      </Types>`);
      xml('_rels/.rels', rels(`<Relationship Id="main" Type="${office}/officeDocument" Target="word/document.xml"/>`));
      xml('word/_rels/document.xml.rels', rels(links.join('')));
      const document = new ZipDeflate('word/document.xml', {level:6});
      document.mtime = new Date(2000, 0, 1);
      zip.add(document);
      document.push(utf8.encode(`<?xml version="1.0" encoding="UTF-8"?>
        <w:document ${namespaces} xmlns:r="${office}"
        xmlns:wp="${drawing}/wordprocessingDrawing" xmlns:a="${drawing}/main" xmlns:pic="${drawing}/picture">
        <w:body>`));
      for (const question of questions) document.push(utf8.encode(question));
      document.push(utf8.encode(`<w:sectPr>
          <w:pgSz w:w="11906" w:h="16838"/>
          <w:pgMar w:top="1020" w:right="1020" w:bottom="1020" w:left="1020" w:header="0" w:footer="0" w:gutter="0"/>
        </w:sectPr></w:body></w:document>`), true);
      zip.end();
      return new Blob(parts, {type: mime});
    }
  };
}
