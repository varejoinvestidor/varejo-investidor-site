"use client";

import { Node } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { useContext, useState } from "react";
import { CHART_NODE, INLINE_BANNER_NODE, parseBlockAttribute, validateChart, validateInlineBanner } from "../blocks/editorialBlocks";
import { EditorialChart } from "../blocks/EditorialChart";
import { InlineArticleBanner } from "../blocks/InlineArticleBanner";
import { InlineBannerEditorContext } from "./InlineBannerEditorContext";
import { EditorialBlockForm } from "./EditorialBlockForm";

function BlockNodeView({ node, editor, updateAttributes, deleteNode }: NodeViewProps) {
  const [editing, setEditing] = useState(false);
  const { language } = useContext(InlineBannerEditorContext);
  const isChart = node.type.name === CHART_NODE;
  const kind = isChart ? CHART_NODE : INLINE_BANNER_NODE;
  const chart = isChart ? validateChart(node.attrs.data) : null;
  const banner = isChart ? null : validateInlineBanner(node.attrs.data);
  const name = isChart ? "Gráfico 3D" : "Banner no texto";
  return (
    <NodeViewWrapper contentEditable={false} className="my-3 block max-w-full">
      {chart && <EditorialChart data={chart} language={language} />}
      {banner && <InlineArticleBanner data={banner} language={language} preview={editor.isEditable} />}
      {editor.isEditable && !editing && (
        <div className="mt-1 flex flex-wrap gap-2">
          <button type="button" className="min-h-[44px] rounded border border-line/20 px-2 text-xs font-semibold text-paper" onClick={() => setEditing(true)}>Editar {name}</button>
          <button type="button" className="min-h-[44px] rounded border border-line/20 px-2 text-xs text-paper" onClick={() => deleteNode()}>Remover {name}</button>
        </div>
      )}
      {editor.isEditable && editing && <EditorialBlockForm kind={kind} initial={chart ?? banner} onCancel={() => setEditing(false)} onSave={(data) => { updateAttributes({ data }); setEditing(false); }} />}
    </NodeViewWrapper>
  );
}

function articleBlock(kind: typeof CHART_NODE | typeof INLINE_BANNER_NODE) {
  const parse = kind === CHART_NODE ? validateChart : validateInlineBanner;
  return Node.create({
    name: kind,
    group: "block",
    atom: true,
    selectable: true,
    draggable: true,
    addAttributes() {
      return {
        data: {
          default: null,
          parseHTML: element => parse(parseBlockAttribute(element.getAttribute("data-editorial-content"))),
          renderHTML: attrs => {
            const data = parse(attrs.data);
            return data ? { "data-editorial-content": JSON.stringify(data) } : {};
          },
        },
      };
    },
    parseHTML() { return [{ tag: `figure[data-editorial-block="${kind}"]` }]; },
    renderHTML({ HTMLAttributes }) {
      return ["figure", { ...HTMLAttributes, "data-editorial-block": kind }];
    },
    addNodeView() { return ReactNodeViewRenderer(BlockNodeView); },
  });
}
export const PublisherChart3d = articleBlock(CHART_NODE);
export const PublisherInlineBanner = articleBlock(INLINE_BANNER_NODE);
