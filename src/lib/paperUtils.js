export function splitLines(value) {
  return String(value || '')
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function splitTags(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function joinList(value) {
  return Array.isArray(value) ? value.join('\n') : '';
}

export function joinTags(value) {
  return Array.isArray(value) ? value.join(', ') : '';
}

export function summarizeQuestion(paper) {
  const questions = [
    ...(paper?.stillConfused || []),
    ...(paper?.mentorQuestions || []),
    ...(paper?.template?.unresolved || []),
  ];
  return questions.find(Boolean) || '';
}

export function getPaperById(papers, paperId) {
  return papers.find((paper) => paper.id === paperId);
}
