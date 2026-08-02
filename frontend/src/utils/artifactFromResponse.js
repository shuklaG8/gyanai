const normalizeName = (name, fallback) => {
  const trimmed = typeof name === 'string' ? name.trim() : '';
  return trimmed || fallback;
};

const inferExt = (lang = '') => {
  const key = String(lang).trim().toLowerCase();
  if (!key) return 'txt';
  if (key === 'javascript' || key === 'js') return 'js';
  if (key === 'typescript' || key === 'ts') return 'ts';
  if (key === 'python' || key === 'py') return 'py';
  if (key === 'markdown' || key === 'md') return 'md';
  if (key === 'shell' || key === 'bash' || key === 'sh') return 'sh';
  if (key === 'html' || key === 'css' || key === 'json' || key === 'xml' || key === 'yaml' || key === 'yml') return key;
  return 'txt';
};

const fromJsonSchema = (content, title) => {
  const cleaned = String(content ?? '').trim();
  if (!cleaned) return [];

  const unfenced = cleaned
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const firstBrace = unfenced.indexOf('{');
  const lastBrace = unfenced.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace < firstBrace) {
    return [];
  }

  try {
    const parsed = JSON.parse(unfenced.slice(firstBrace, lastBrace + 1));
    if (!Array.isArray(parsed?.files) || parsed.files.length === 0) {
      return [];
    }

    const files = parsed.files
      .filter((f) => f && typeof f === 'object')
      .map((f, index) => ({
        name: normalizeName(f.name, `file-${index + 1}.txt`),
        content: typeof f.content === 'string' ? f.content : '',
      }))
      .filter((f) => f.content.length > 0 || f.name);

    if (files.length === 0) return [];

    return [
      {
        id: Date.now(),
        type: 'code',
        title: title || 'Generated Code',
        files,
      },
    ];
  } catch {
    return [];
  }
};

const fromCodeFences = (content, title) => {
  const text = String(content ?? '');
  const regex = /```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g;
  const blocks = [];

  let match;
  while ((match = regex.exec(text)) !== null) {
    const lang = match[1] || '';
    const code = String(match[2] ?? '').trim();
    if (!code) continue;
    blocks.push({ lang, code });
  }

  if (blocks.length === 0) return [];

  const files = blocks.map((block, index) => {
    const ext = inferExt(block.lang);
    return {
      name: `file-${index + 1}.${ext}`,
      content: block.code,
    };
  });

  return [
    {
      id: Date.now(),
      type: 'code',
      title: title || 'Generated Code',
      files,
    },
  ];
};

export const buildArtifactsFromResponse = (content, title = '') => {
  const jsonArtifacts = fromJsonSchema(content, title);
  if (jsonArtifacts.length > 0) return jsonArtifacts;
  return fromCodeFences(content, title);
};
