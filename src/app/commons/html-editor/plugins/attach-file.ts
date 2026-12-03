/**
 * This source code is licensed under the terms of the
 * GNU Affero General Public License found in the LICENSE file in
 * the root directory of this source tree.
 *
 * Copyright (c) 2021-present Kaleidos INC
 */

// Ported from taiga-html-editor (packages/ckeditor5-build-classic/plugins/attach-file.js)
// onto the current, maintained `ckeditor5` package. Logic unchanged; only the
// import paths moved from the old per-package `@ckeditor/ckeditor5-*/src/...`
// style to the unified package's named exports. `ckeditor5` is loaded at
// runtime (see html-editor.component.ts), so this plugin class is built from
// the loaded module's `Plugin`/`FileRepository` rather than a static import.
export function createAttachFilePlugin(ck: any) {
  return class AttachFile extends ck.Plugin {
  init() {
    const editor = this.editor;
    const imageTypes = editor.config
      .get('image.upload.types')
      .map((type: string) => `image/${type}`);

    this.listenTo(
      editor.editing.view.document,
      'clipboardInput',
      (evt: any, data: any) => {
        const files = Array.from(data.dataTransfer.files as File[]).filter(
          (file) => {
            if (!file) {
              return false;
            }

            return !imageTypes.includes(file.type);
          }
        );

        if (!data.targetRanges) {
          return;
        }

        const ranges = data.targetRanges.map((viewRange: any) =>
          editor.editing.mapper.toModelRange(viewRange)
        );

        editor.model.change((writerModel: any) => {
          writerModel.setSelection(ranges);

          if (files.length) {
            evt.stop();

            editor.model.enqueueChange('default' as any, () => {
              const fileRepository = editor.plugins.get(ck.FileRepository);

              files.forEach((file) => {
                const loader = fileRepository.createLoader(file);

                if (!loader) {
                  return;
                }

                loader.upload().then((result: any) => {
                  editor.model.change((writer: any) => {
                    const node = writer.createText(result.text, {
                      linkHref: result.default,
                    });

                    const position =
                      editor.model.document.selection.getFirstPosition();

                    editor.model.insertContent(node, position);

                    const emptySpace = writer.createText(' ');
                    editor.model.insertContent(
                      emptySpace,
                      writer.createPositionAfter(node)
                    );

                    writer.setSelection(writer.createPositionAfter(emptySpace));
                  });
                });
              });
            });
          }
        });
      }
    );
  }
  };
}
