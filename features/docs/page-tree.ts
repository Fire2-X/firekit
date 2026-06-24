import type { ReactNode } from 'react';
import type { Folder, Node, Root } from 'fumadocs-core/page-tree';
import { docsNavLabelsByLocale } from '@/features/docs/localization';
import type { Locale } from '@/i18n.config';

export const docsZhNavLabels = docsNavLabelsByLocale.zh ?? {};

function translateName(locale: Locale, name: ReactNode): ReactNode {
  if (typeof name !== 'string') {
    return name;
  }

  return docsNavLabelsByLocale[locale]?.[name] ?? name;
}

function localizeFolder(locale: Locale, folder: Folder): Folder {
  return {
    ...folder,
    name: translateName(locale, folder.name),
    index: folder.index
      ? {
          ...folder.index,
          name: translateName(locale, folder.index.name),
        }
      : undefined,
    children: folder.children.map((child) => localizeNode(locale, child)),
  };
}

function localizeNode(locale: Locale, node: Node): Node {
  if (node.type === 'folder') {
    return localizeFolder(locale, node);
  }

  return {
    ...node,
    name: translateName(locale, node.name),
  };
}

export function localizeDocsPageTree(locale: Locale, tree: Root): Root {
  if (!docsNavLabelsByLocale[locale]) {
    return tree;
  }

  return {
    ...tree,
    name: translateName(locale, tree.name),
    children: tree.children.map((child) => localizeNode(locale, child)),
    fallback: tree.fallback
      ? localizeDocsPageTree(locale, tree.fallback)
      : undefined,
  };
}
