"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type TemplateSummary = {
  id: string;
  title?: string;
};

export default function DashboardPage() {
  const [templates, setTemplates] = useState<TemplateSummary[]>([]);
  const [searchTemplate, setSearchTemplate] = useState("");
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [feedback, setFeedback] = useState("");

  async function loadTemplates() {
    setLoadingTemplates(true);

    try {
      const response = await fetch("/api/templates");

      if (!response.ok) {
        throw new Error("Erro ao buscar templates");
      }

      const data = await response.json();

      setTemplates(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erro ao carregar templates:", error);
      setTemplates([]);
    } finally {
      setLoadingTemplates(false);
    }
  }

  // Initial load happens once when the dashboard mounts.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    loadTemplates();
  }, []);

  function showFeedback(message: string) {
    setFeedback(message);

    setTimeout(() => {
      setFeedback("");
    }, 1500);
  }

  async function copyTemplateId(id: string) {
    await navigator.clipboard.writeText(String(id));
    showFeedback("ID copiado!");
  }

  async function copyFormLink(id: string) {
    const link = `${window.location.origin}/form/${id}`;
    await navigator.clipboard.writeText(link);
    showFeedback("Link do formulário copiado!");
  }

  async function deleteTemplate(id: string) {
    const confirmDelete = confirm(
      "Tem certeza que deseja excluir este template?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`/api/templates/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        alert("Erro ao excluir template");
        return;
      }

      setTemplates((prev) =>
        prev.filter((template) => template.id !== id)
      );

      showFeedback("Template excluído!");
    } catch (error) {
      console.error("Erro ao excluir template:", error);
    }
  }

  const filteredTemplates = useMemo(() => {
    const search = searchTemplate.toLowerCase().trim();

    if (!search) {
      return templates;
    }

    return (
      templates.filter((template) => {
        return (
          String(template.title || "").toLowerCase().includes(search) ||
          String(template.id || "").toLowerCase().includes(search)
        );
      })
    );
  }, [templates, searchTemplate]);

  return (
    <main style={{ padding: 30 }}>
      <h1>Dashboard</h1>

      {feedback && (
        <div
          style={{
            background: "#111",
            color: "#fff",
            padding: 10,
            borderRadius: 8,
            marginBottom: 15,
          }}
        >
          {feedback}
        </div>
      )}

      <div style={{ marginBottom: 20 }}>
        <Link href="/templates/new">
          <button>Criar novo template</button>
        </Link>

        <Link href="/responses">
          <button style={{ marginLeft: 10 }}>Respostas gerais</button>
        </Link>
      </div>

      <hr />

      <h2>Templates</h2>

      <input
        type="text"
        placeholder="Buscar template por nome ou ID..."
        value={searchTemplate}
        onChange={(e) => setSearchTemplate(e.target.value)}
        style={{
          width: "100%",
          padding: 8,
          marginBottom: 15,
        }}
      />

      {loadingTemplates && <p>Carregando templates...</p>}

      {!loadingTemplates && filteredTemplates.length === 0 && (
        <p>Nenhum template encontrado.</p>
      )}

      {filteredTemplates.map((template) => (
        <div
          key={template.id}
          style={{
            border: "1px solid #ccc",
            padding: 15,
            marginBottom: 15,
          }}
        >
          <strong>{template.title || "Sem título"}</strong>

          <p>ID: {template.id}</p>

          <button type="button" onClick={() => copyTemplateId(template.id)}>
            Copiar ID
          </button>

          <button
            type="button"
            onClick={() => copyFormLink(template.id)}
            style={{ marginLeft: 10 }}
          >
            Copiar link
          </button>

          <br />
          <br />

          <Link href={`/results/${template.id}`}>
            Ver respostas deste template
          </Link>

          <br />
          <br />

          <Link href={`/templates/edit/${template.id}`}>Editar</Link>

          <br />
          <br />

          <button
            type="button"
            onClick={() => deleteTemplate(template.id)}
          >
            Excluir template
          </button>
        </div>
      ))}
    </main>
  );
}