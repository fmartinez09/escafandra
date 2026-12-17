import { getEntries } from '$lib/content.js';
import { SECTIONS } from '$lib/content-metadata.js';

export function load() {
  const sections = SECTIONS.map((section, index) => {
    const all = getEntries(section.id);
    return {
      ...section,
      index: String(index + 1).padStart(2, '0'),
      total: all.length,
      entries: all.slice(0, 4),
    };
  });

  return {
    sections,
    totalEntries: sections.reduce((sum, s) => sum + s.total, 0),
  };
}
