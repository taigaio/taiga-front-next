/**
 * This source code is licensed under the terms of the
 * GNU Affero General Public License found in the LICENSE file in
 * the root directory of this source tree.
 *
 * Copyright (c) 2021-present Kaleidos INC
 */

// Ported from taiga-html-editor (packages/ckeditor5-build-classic/plugins/mention-customization.js)
// onto the current, maintained `ckeditor5` package. Logic unchanged except
// for rejecting non-http(s) mention URLs (e.g. `javascript:`), which the
// original let through into both the rendered href and `window.open`. Import
// paths moved to the unified package's named exports. `ckeditor5` is loaded
// at runtime (see html-editor.component.ts), so this plugin class is built
// from the loaded module's `Plugin`/`MouseObserver` rather than a static
// import.
function isSafeUrl(url: any): boolean {
  if (typeof url !== 'string') {
    return false;
  }
  try {
    return ['http:', 'https:'].includes(new URL(url, window.location.href).protocol);
  } catch {
    return false;
  }
}

export function createMentionCustomizationPlugin(ck: any) {
  return class MentionCustomization extends ck.Plugin {
  init() {
    const editor = this.editor;
    const viewDocument = this.editor.editing.view.document;

    editor.editing.view.addObserver(ck.MouseObserver);

    editor.conversion.for('upcast').elementToAttribute({
      view: {
        name: 'a',
        key: 'data-mention',
        classes: 'mention',
        attributes: {
          href: true,
        },
      },
      model: {
        key: 'mention',
        value: (viewItem: any) => {
          const href = viewItem.getAttribute('href');
          return (editor.plugins.get('Mention') as any).toMentionAttribute(
            viewItem,
            {
              link: isSafeUrl(href) ? href : null,
            }
          );
        },
      },
      converterPriority: 'high',
    } as any);

    editor.conversion.for('downcast').attributeToElement({
      model: 'mention',
      view: (modelAttributeValue: any, { writer }: any) => {
        if (!modelAttributeValue || !modelAttributeValue.id) {
          return;
        }

        if (modelAttributeValue.id.startsWith(':')) {
          return writer.createAttributeElement(
            'span',
            {
              class: 'mention',
            },
            {
              priority: 20,
              id: modelAttributeValue.uid,
            }
          );
        } else if (isSafeUrl(modelAttributeValue.link)) {
          return writer.createAttributeElement(
            'a',
            {
              class: 'mention',
              href: modelAttributeValue.link,
              target: '_blank',
              rel: 'noopener noreferrer',
            },
            {
              priority: 20,
              id: modelAttributeValue.uid,
            }
          );
        } else {
          return writer.createAttributeElement(
            'span',
            {
              class: 'mention',
            },
            {
              priority: 20,
              id: modelAttributeValue.uid,
            }
          );
        }
      },
      converterPriority: 'high',
    } as any);

    this.listenTo(viewDocument, 'click', () => {
      const selection = viewDocument.selection;
      const position = selection.getFirstPosition();
      const mention = position
        ?.getAncestors()
        .find((ancestor: any) => this.isMentionLink(ancestor));

      if (mention) {
        const href = (mention as any).getAttribute('href');
        if (isSafeUrl(href)) {
          window.open(href, '_blank', 'noopener,noreferrer');
        }
      }
    });
  }

  isMentionLink(node: any) {
    return (
      node.is('attributeElement') &&
      node.hasClass('mention') &&
      isSafeUrl(node.getAttribute('href'))
    );
  }
  };
}
