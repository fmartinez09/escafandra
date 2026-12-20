import { getEntries } from '$lib/content.js';
import { SECTIONS } from '$lib/content-metadata.js';

function loadSection(id, limit = 6) {
  const meta = SECTIONS.find(section => section.id === id);
  const all = getEntries(id);
  return {
    ...meta,
    total: all.length,
    entries: all.slice(0, limit),
  };
}

export function load() {
  return {
    notes: loadSection('notes', 6),
    research: loadSection('research', 6),
    projects: loadSection('projects', 6),
  };
}
