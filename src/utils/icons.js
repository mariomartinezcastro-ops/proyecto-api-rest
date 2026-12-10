import {
  createIcons,
  Megaphone,
  MessageSquare,
  Send,
  Trash2,
  Pencil,
  Eye,
  User,
} from 'lucide';

export function renderIcons(rootElement = document) {
  createIcons({
    icons: {
      Megaphone,
      MessageSquare,
      Send,
      Trash2,
      Pencil,
      Eye,
      User,
    },
    attrs: {
      width: 16,
      height: 16,
      'stroke-width': 2,
    },
    root: rootElement,
  });
}