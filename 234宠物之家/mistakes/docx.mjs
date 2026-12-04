import * as zipModule from '../creative-codec/fflate-0.8.2.js';

const {Zip, ZipPassThrough} = globalThis.fflate || zipModule.default;
const mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const ns = 'http://schemas.openxmlformats.org';
const office = ns + '/officeDocument/2006/relationships';
const drawing = ns + '/drawingml/2006';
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

function question(n, width, height) {
  // A4, 18 mm margins. Fit both axes, allowing room for the number
  // and handwriting. Avoid blowing up a small crop to fill a whole page.
  const scale = 36000 * Math.min(172/width, 216/height, 25.4/120);
  const extent = `cx="${Math.round(scale*width)}" cy="${Math.round(scale*height)}"`;
  return `<w:p>
    <w:pPr><w:keepNext/><w:spacing w:before="0" w:after="100" w:line="320" w:lineRule="atLeast"/></w:pPr>
    <w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Microsoft YaHei"/>
      <w:b/><w:color w:val="000000"/><w:sz w:val="24"/></w:rPr><w:t>第 ${n} 题</w:t></w:r>
  </w:p>
  <w:p>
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

// Only JPEG bytes enter the document. No caller-provided text, IDs,
// timestamps, filenames or URLs are included in any of the package parts.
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
  const xml = (path, value) => file(path, new TextEncoder().encode(value));
  return {
    add(imageBase64) {
      const n = questions.length + 1;
      if (n > 100) throw Error('一次最多导出 100 道题，请分批导出。');
      const {raw, width, height} = jpeg(imageBase64);
      if (bytes + raw.length > 64 * 1024 * 1024) throw Error('题图总大小超过 64 MB，请分批导出。');
      file(`word/media/${n}.jpg`, raw);
      bytes += raw.length;
      questions.push(question(n, width, height));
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
      xml('word/document.xml', `<w:document xmlns:w="${ns}/wordprocessingml/2006/main" xmlns:r="${office}"
        xmlns:wp="${drawing}/wordprocessingDrawing" xmlns:a="${drawing}/main" xmlns:pic="${drawing}/picture">
        <w:body>${questions.join('')}<w:sectPr>
          <w:pgSz w:w="11906" w:h="16838"/>
          <w:pgMar w:top="1020" w:right="1020" w:bottom="1020" w:left="1020" w:header="0" w:footer="0" w:gutter="0"/>
        </w:sectPr></w:body>
      </w:document>`);
      zip.end();
      return new Blob(parts, {type: mime});
    }
  };
}
