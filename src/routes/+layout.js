import { getEntries } from '$lib/content.js';
import { SECTIONS, getTags, tagHref } from '$lib/content-metadata.js';

export const prerender = true;

const NAV_ORDER = ['notes', 'research', 'projects'];

export function load() {
  const byId = new Map(SECTIONS.map(section => [section.id, section]));
  const ordered = NAV_ORDER.map(id => byId.get(id)).filter(Boolean);

  const navSections = ordered.map(section => {
    const all = getEntries(section.id);
    return {
      id: section.id,
      title: section.title,
      description: section.description,
      total: all.length,
      tags: getTags(all).map(tag => ({
        label: tag,
        href: tagHref(section.id, tag),
      })),
      recent: all.slice(0, 4).map(entry => ({
        title: entry.title,
        href: entry.href,
        date: entry.date,
      })),
    };
  });

  return { navSections };
}
