"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type TemplateVariable = {
  name: string;
  type: string;
};

export default function EditTemplatePage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id || "");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [variables, setVariables] = useState<TemplateVariable[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  function detectVariables() {
    const matches = content.match(/{{(.*?)}}/g) || [];

    const extracted = matches.map((m) =>
      m.replace("{{", "").replace("}}", "").trim()
    );

    const unique = Array.from(new Set(extracted));

    setVariables((prev) => {
      const previousTypeByName = new Map(
        prev.map((v) => [v.name, v.type])
      );

      return unique.map((name) => ({
        name,
        type: previousTypeByName.get(name) || "texto",
      }));
    });
  }

  function updateVariableType(index: number, newType: string) {
    const updated = [...variables];
    updated[index].type = newType;
    setVariables(updated);
  }

  useEffect(() => {
    router.prefetch("/dashboard");

    async function loadTemplate() {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/templates/${id}`, {
          cache: "no-store",
        });

        if (!response.ok) {
          alert("Template não encontrado");
          router.push("/dashboard");
          return;
        }

        const data = await response.json();

        setTitle(data.title || "");
        setDescription(data.description || "");
        setContent(data.content || "");
        setVariables(Array.isArray(data.variables) ? data.variables : []);
      } catch (error) {
        console.error("Erro ao carregar template:", error);
      } finally {
        setLoading(false);
      }
    }

    loadTemplate();
  }, [id, router]);

  async function saveTemplate() {
    setSaving(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(`/api/templates/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          title,
          description,
          content,
          variables,
        }),
      });

      if (!response.ok) {
        alert("Erro ao salvar alterações");
        return;
      }

      if (response.status === 202) {
        alert("Salvamento enviado. A atualização pode levar alguns segundos para aparecer.");
      }

      router.replace("/dashboard");
    } catch (error) {
      if ((error as { name?: string })?.name === "AbortError") {
        alert("O salvamento demorou demais. Tente novamente em instantes.");
      } else {
        console.error("Erro ao atualizar template:", error);
        alert("Erro ao salvar alterações");
      }
    } finally {
      clearTimeout(timeoutId);
      setSaving(false);
    }
  }

  if (loading) return <p>Carregando template...</p>;

  return (
    <main style={{ padding: 30, maxWidth: 1200 }}>
      <h1>Editar Template</h1>

      <section>
        <h2>Informações do Template</h2>

        <br />

        <div>
          <label>Título: </label>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Proposta Comercial"
          />
        </div>

        <br />

        <div>
          <label>Mensagem para o cliente: </label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Escreva uma mensagem para mostrar/instruir ao cliente"
            rows={10}
            style={{ width: "100%" }}
          />
        </div>
      </section>

      <hr />

      <section>
        <h2>Conteúdo do Template</h2>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Use {{nome_variavel}} no texto"
          rows={10}
          style={{ width: "100%" }}
        />

        <br />
        <br />

        <button
          type="button"
          onClick={detectVariables}
        >
          Detectar variáveis automaticamente
        </button>
      </section>

      <hr />

      <section>
        <h2>Variáveis detectadas</h2>

        {variables.length === 0 && (
          <p>Nenhuma variável detectada ainda</p>
        )}

        {variables.map((v, index) => (
          <div
            key={index}
            style={{ marginBottom: 10 }}
          >
            <strong>{v.name}</strong>

            <br />

            <select
              value={v.type}
              onChange={(e) =>
                updateVariableType(index, e.target.value)
              }
            >
              <option value="texto">Texto</option>
              <option value="numero">Número</option>
              <option value="data">Data</option>
              <option value="moeda">Moeda</option>
            </select>
          </div>
        ))}
      </section>

      <br />

      <button
        type="button"
        onClick={saveTemplate}
        disabled={saving}
      >
        {saving
          ? "Salvando..."
          : "Salvar alterações"}
      </button>

      <button
        type="button"
        onClick={() => router.push("/dashboard")}
        style={{ marginLeft: 10 }}
      >
        Cancelar
      </button>
    </main>
  );
}