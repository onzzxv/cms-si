"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BlockNoteEditor as BlockNoteEditorInstance } from "@blocknote/core";
import {
  ASSUNTOS,
  BRASIL_ESTADOS,
  GERAL,
  LOCALIZACOES_RJ,
} from "@/lib/constants";

const tagClasses = (selected: boolean) =>
  selected
    ? "rounded-full bg-slate-900 px-3 py-1 text-sm text-white"
    : "rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700 hover:bg-slate-200";

const locationButtonClasses = (selected: boolean) =>
  `px-3 py-1.5 text-sm rounded-full transition-colors ${
    selected
      ? "bg-slate-900 text-white font-medium shadow-md"
      : "bg-white border border-slate-300 text-slate-600 hover:bg-slate-200"
  }`;

const BlockNoteEditor = dynamic(
  () => import("@/components/editor/BlockNoteEditor"),
  { ssr: false }
);

export default function CriarNoticiaPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [editorInstance, setEditorInstance] = useState<BlockNoteEditorInstance | null>(
    null
  );

  const handleSave = useCallback(
    async (status: "DRAFT" | "PUBLISHED") => {
      if (!editorInstance) return;

      if (!category || !location) {
        setErrorMessage(
          "Por favor, selecione um assunto e uma localização para continuar."
        );
        return;
      }

      setErrorMessage("");

      const contentJson = editorInstance.document;

      const response = await fetch("/api/articles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          summary,
          contentJson,
          category,
          location,
          status,
        }),
      });

      if (!response.ok) {
        throw new Error("Falha ao salvar a notícia.");
      }

      router.push("/noticias");
    },
    [category, editorInstance, location, router, summary, title]
  );

  return (
    <section className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Nova notícia</h1>
        <p className="text-sm text-muted-foreground">
          Monte o conteúdo principal e publique quando estiver pronto.
        </p>
      </header>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title">Manchete</Label>
          <Input
            id="title"
            placeholder="Digite a manchete"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="summary">Resumo</Label>
          <Input
            id="summary"
            placeholder="Resumo curto para a listagem"
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
          />
        </div>

        <div className="space-y-3">
          <Label>Conteúdo</Label>
          <BlockNoteEditor onEditorReady={setEditorInstance} />
        </div>

        <div className="space-y-3">
          <Label>Assunto</Label>
          <div className="flex flex-wrap gap-2">
            {ASSUNTOS.map((assunto) => (
              <button
                type="button"
                key={assunto}
                className={tagClasses(category === assunto)}
                onClick={() => setCategory(assunto)}
              >
                {assunto}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label>Localização</Label>
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-bold text-slate-900 border-b pb-2 mb-4">
                Estado do Rio de Janeiro
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
                {LOCALIZACOES_RJ.map((regiao) => (
                  <div
                    key={regiao.nome}
                    className="bg-slate-50 border border-slate-200 p-4 rounded-xl"
                  >
                    <h4 className="font-semibold text-slate-700 mb-3">
                      {regiao.nome}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {regiao.locais.map((cidade) => (
                        <button
                          key={cidade}
                          type="button"
                          onClick={() => setLocation(cidade)}
                          className={locationButtonClasses(location === cidade)}
                        >
                          {cidade}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 border-b pb-2 mb-4">
                Outros Estados
              </h3>
              <div className="flex flex-wrap gap-2 bg-slate-50 border border-slate-200 p-4 rounded-xl">
                {BRASIL_ESTADOS.map((estado) => (
                  <button
                    key={estado}
                    type="button"
                    onClick={() => setLocation(estado)}
                    className={locationButtonClasses(location === estado)}
                  >
                    {estado}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 border-b pb-2 mb-4">
                Nacional / Internacional
              </h3>
              <div className="flex flex-wrap gap-2">
                {GERAL.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setLocation(item)}
                    className={locationButtonClasses(location === item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {errorMessage && (
          <p className="text-sm text-red-500">{errorMessage}</p>
        )}
        <Button onClick={() => handleSave("DRAFT")}>Salvar rascunho</Button>
        <Button variant="outline" onClick={() => handleSave("PUBLISHED")}>
          Publicar
        </Button>
      </div>
    </section>
  );
}
