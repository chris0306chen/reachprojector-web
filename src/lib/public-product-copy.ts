const DRAFT_ONLY_SENTENCES = [
  'Regional configuration, included streaming devices, price, availability, warranty and shipping terms require confirmation before publication.',
  'Additional brightness, contrast, connectivity and regional smart-platform specifications should be confirmed before publication.',
  'Price, stock, regional configuration, included accessories, warranty and shipping terms require confirmation before publication.',
  'Price, inventory, regional version, warranty and shipping terms require confirmation before publication.',
];

export function cleanPublicProductText(value: string | null | undefined) {
  if (!value) return '';
  return DRAFT_ONLY_SENTENCES.reduce(
    (text, sentence) => text.replaceAll(sentence, ''),
    value
  )
    .replace(/(^|[\s(])\*+(?=[A-Za-z])/g, '$1')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function distinctProductDescription(description: string, summary: string) {
  return description.replace(/\s+/g, ' ').trim() === summary.replace(/\s+/g, ' ').trim()
    ? ''
    : description;
}
