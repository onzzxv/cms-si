"use client";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";
import { useEffect } from "react";
import type { BlockNoteEditor as BlockNoteEditorInstance } from "@blocknote/core";
import { createReactBlockSpec, useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import {
  BlockNoteSchema,
  createHeadingBlockSpec,
  defaultBlockSpecs,
} from "@blocknote/core";

const CitationG1 = createReactBlockSpec(
  {
    type: "citacaoG1",
    propSchema: {
      texto: { default: "" },
      autor: { default: "" },
    },
    content: "none",
  },
  {
    render: ({ block }) => {
      return (
        <div className="my-4 rounded-lg border-l-4 border-red-600 bg-muted/40 p-4">
          <div className="border-y-2 border-red-600 py-4">
            <p className="text-lg font-semibold text-foreground">
              {block.props.texto || "Citação em destaque"}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {block.props.autor || "Autor"}
            </p>
          </div>
        </div>
      );
    },
  }
);

const customHeading = createHeadingBlockSpec({ levels: [2, 3] });

const schema = BlockNoteSchema.create({
  blockSpecs: {
    ...defaultBlockSpecs,
    heading: customHeading,
    citacaoG1: CitationG1(),
  },
});

type BlockNoteEditorProps = {
  onEditorReady?: (editor: BlockNoteEditorInstance) => void;
  initialContent?: unknown;
};

export default function BlockNoteEditor({
  onEditorReady,
  initialContent,
}: BlockNoteEditorProps) {
  const editor = useCreateBlockNote({
    schema,
    initialContent: Array.isArray(initialContent)
      ? (initialContent as [])
      : undefined,
    editorProps: {
      attributes: {
        class:
          "min-h-[420px] rounded-lg border bg-background p-4 shadow-sm",
      },
    },
  });

  useEffect(() => {
    onEditorReady?.(editor as BlockNoteEditorInstance);
  }, [editor, onEditorReady]);

  return (
    <BlockNoteView editor={editor} theme="light" />
  );
}
