import * as pdfjsLib from 'pdfjs-dist/build/pdf.mjs';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const ABSTRACT_MARKERS = ['abstract', '摘要'];
const NOISE_PATTERNS = [
  /^arxiv/i,
  /^doi[:\s]/i,
  /^preprint/i,
  /^proceedings/i,
  /^copyright/i,
  /^journal/i,
  /^conference/i,
  /^\d+$/,
];

function cleanText(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .replace(/[ \t]+([,.;:!?])/g, '$1')
    .trim();
}

function isNoiseLine(line) {
  const text = cleanText(line);
  return !text || text.length < 3 || NOISE_PATTERNS.some((pattern) => pattern.test(text));
}

function hasAbstractMarker(line) {
  const text = cleanText(line).toLowerCase();
  return ABSTRACT_MARKERS.some((marker) => text === marker || text.startsWith(`${marker} `));
}

function itemFontSize(item) {
  const transform = item.transform || [];
  return Math.abs(transform[3] || transform[0] || item.height || 0);
}

async function getPageLines(page) {
  const textContent = await page.getTextContent();
  const buckets = new Map();

  textContent.items
    .filter((item) => cleanText(item.str))
    .forEach((item) => {
      const transform = item.transform || [];
      const x = transform[4] || 0;
      const y = Math.round(transform[5] || 0);
      const key = String(y);
      const bucket = buckets.get(key) || { y, items: [], fontSize: 0 };
      bucket.items.push({ x, str: item.str });
      bucket.fontSize = Math.max(bucket.fontSize, itemFontSize(item));
      buckets.set(key, bucket);
    });

  return [...buckets.values()]
    .sort((a, b) => b.y - a.y)
    .map((line) => ({
      text: cleanText(line.items.sort((a, b) => a.x - b.x).map((item) => item.str).join(' ')),
      y: line.y,
      fontSize: line.fontSize,
    }))
    .filter((line) => line.text);
}

function usefulMetadataTitle(metadataTitle) {
  const title = cleanText(metadataTitle);
  if (!title) return '';
  if (/^(Microsoft Word|untitled|paper|main|anonymous)/i.test(title)) return '';
  if (title.endsWith('.doc') || title.endsWith('.pdf')) return '';
  return title;
}

function inferTitle(firstPageLines, metadataTitle) {
  const metadata = usefulMetadataTitle(metadataTitle);
  if (metadata) return metadata;

  const linesBeforeAbstract = [];
  for (const line of firstPageLines) {
    if (hasAbstractMarker(line.text)) break;
    if (!isNoiseLine(line.text)) linesBeforeAbstract.push(line);
  }

  const candidates = linesBeforeAbstract.filter((line) => line.text.length >= 10 && line.text.length <= 220);
  if (!candidates.length) return '';

  const maxFont = Math.max(...candidates.map((line) => line.fontSize || 0));
  const titleLines = candidates
    .filter((line) => line.fontSize >= maxFont * 0.85)
    .slice(0, 3)
    .map((line) => line.text);

  return cleanText(titleLines.join(' '));
}

function inferAuthors(firstPageLines, title) {
  const titleTokens = title ? title.split(/\s+/).slice(0, 6).join(' ') : '';
  const startIndex = Math.max(
    0,
    firstPageLines.findIndex((line) => titleTokens && line.text.includes(titleTokens)),
  );
  const scanLines = firstPageLines.slice(startIndex + 1, startIndex + 8).map((line) => line.text);
  const authorLines = [];

  for (const line of scanLines) {
    if (hasAbstractMarker(line)) break;
    if (/@|university|institute|department|laboratory|school|college/i.test(line)) continue;
    if (line.length > 180) continue;
    if (/[,;]|\band\b|[\u4e00-\u9fa5]{2,}/i.test(line)) {
      authorLines.push(line);
    }
    if (authorLines.length >= 2) break;
  }

  return cleanText(authorLines.join(' '));
}

function inferYear(text, fileName) {
  const source = `${text} ${fileName}`;
  const years = source.match(/\b(19|20)\d{2}\b/g) || [];
  return years.find((year) => Number(year) >= 1980 && Number(year) <= new Date().getFullYear() + 1) || '';
}

function inferIdentifiers(text) {
  const doi = text.match(/\b10\.\d{4,9}\/[-._;()/:A-Z0-9]+\b/i)?.[0]?.replace(/[).,;]+$/, '') || '';
  const arxiv = text.match(/\barXiv:\s*(\d{4}\.\d{4,5}(v\d+)?)\b/i)?.[1] || '';
  const url = doi ? `https://doi.org/${doi}` : arxiv ? `https://arxiv.org/abs/${arxiv.replace(/v\d+$/, '')}` : '';
  return { doi, arxiv, url };
}

function inferVenue(text) {
  const known = text.match(/\b(NeurIPS|ICLR|ICML|ACL|EMNLP|CVPR|ICCV|ECCV|KDD|SIGIR|WWW|CHI|AAAI|IJCAI)\b/i);
  return known?.[0] || '';
}

function fileNameTitle(fileName) {
  return cleanText(
    fileName
      .replace(/\.pdf$/i, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\b(arxiv|main|paper|final|camera ready)\b/gi, ''),
  );
}

export async function extractPaperInfoFromPdf(file) {
  if (!file || file.type !== 'application/pdf') {
    throw new Error('请选择 PDF 文件。');
  }

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const metadata = await pdf.getMetadata().catch(() => ({ info: {} }));
  const maxPages = Math.min(pdf.numPages, 3);
  const pageLines = [];

  for (let pageNumber = 1; pageNumber <= maxPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    pageLines.push(...(await getPageLines(page)));
  }

  const firstPageLines = pageLines.slice(0, 80);
  const allText = pageLines.map((line) => line.text).join('\n');
  const title = inferTitle(firstPageLines, metadata.info?.Title) || fileNameTitle(file.name);
  const authors = inferAuthors(firstPageLines, title);
  const year = inferYear(allText, file.name);
  const { doi, arxiv, url } = inferIdentifiers(allText);
  const venue = inferVenue(allText);
  const tags = ['PDF import', arxiv ? 'arXiv' : '', doi ? 'DOI' : ''].filter(Boolean);

  return {
    title,
    authors,
    year,
    venue,
    url,
    tags,
    status: '待读',
    importance: '普通',
    sourceFileName: file.name,
    template: {
      problem: '',
      method: '',
      evidence: '',
      limitations: '',
      unresolved: [],
    },
    stillConfused: [],
    mentorQuestions: [
      doi ? `DOI: ${doi}` : '',
      arxiv ? `arXiv: ${arxiv}` : '',
      '这篇论文最核心的贡献是什么？',
    ].filter(Boolean),
    presentation: {
      hook: '',
      problem: '',
      method: '',
      result: '',
      takeaway: '',
    },
  };
}
