import { Extension } from "@tiptap/core";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    docsTextAlign: {
      /** Set the block text alignment (left | center | right | justify). */
      setTextAlign: (alignment: string) => ReturnType;
      /** Clear an explicit alignment. */
      unsetTextAlign: () => ReturnType;
    };
  }
}

/**
 * Minimal block text-alignment extension (a trimmed local version of
 * `@tiptap/extension-text-align`, so we don't pull a new dependency). Stores
 * the alignment as an inline `text-align` style on paragraph / heading nodes,
 * which round-trips cleanly through the HTML `content` field.
 */
export const TextAlign = Extension.create({
  name: "docsTextAlign",

  addOptions() {
    return {
      types: ["paragraph", "heading"],
      alignments: ["left", "center", "right", "justify"],
      defaultAlignment: "left",
    };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          textAlign: {
            default: this.options.defaultAlignment,
            parseHTML: (element) =>
              element.style.textAlign || this.options.defaultAlignment,
            renderHTML: (attributes) => {
              if (
                !attributes.textAlign ||
                attributes.textAlign === this.options.defaultAlignment
              ) {
                return {};
              }
              return { style: `text-align: ${attributes.textAlign}` };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setTextAlign:
        (alignment: string) =>
        ({ commands }) => {
          if (!this.options.alignments.includes(alignment)) return false;
          return this.options.types
            .map((type: string) =>
              commands.updateAttributes(type, { textAlign: alignment }),
            )
            .every((res: boolean) => res);
        },
      unsetTextAlign:
        () =>
        ({ commands }) =>
          this.options.types
            .map((type: string) => commands.resetAttributes(type, "textAlign"))
            .every((res: boolean) => res),
    };
  },
});
