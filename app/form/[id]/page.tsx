"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type TemplateVariable = {
  name: string;
  type: string;
};

type Template = {
  id: string;
  title?: string;
  description?: string;
  content?: string;
  variables?: TemplateVariable[];
};

export default function FormPage() {
  const params = useParams();
  const id = String(params.id || "");

  const [template, setTemplate] = useState<Template | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTemplate() {
      try {
        const response = await fetch(`/api/templates/${id}`);

        if (!response.ok) {
          setTemplate(null);
          return;
        }

        const data = await response.json();

        setTemplate(data || null);
      } catch (error) {
        console.error("Erro ao carregar template:", error);
      } finally {
        setLoading(false);
      }
    }

    loadTemplate();
  }, [id]);

  function handleChange(name: string, value: string) {
    setAnswers((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!template) return;

    const response = await fetch("/api/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        templateId: template.id,
        templateContent: template.content,
        answers,
      }),
    });

    if (!response.ok) {
      alert("Erro ao enviar resposta.");
      return;
    }

    setSuccess(true);
  }

  function renderInput(v: TemplateVariable) {
    switch (v.type) {
      case "numero":
        return (
          <input
            type="number"
            placeholder={`Digite ${v.name}`}
            onChange={(e) => handleChange(v.name, e.target.value)}
          />
        );

      case "data":
        return (
          <input
            type="date"
            onChange={(e) => handleChange(v.name, e.target.value)}
          />
        );

      case "moeda":
        return (
          <div>
            <span>R$ </span>
            <input
              type="number"
              step="0.01"
              placeholder="Ex: 2000"
              onChange={(e) => handleChange(v.name, e.target.value)}
            />
          </div>
        );

      default:
        return (
          <input
            type="text"
            placeholder={`Digite ${v.name}`}
            onChange={(e) => handleChange(v.name, e.target.value)}
          />
        );
    }
  }

  if (loading) return <p>Carregando...</p>;

  if (!template) return <p>Template não encontrado.</p>;

  return (
    <main style={{ padding: 30, maxWidth: 600 }}>
      <h2>{template.title}</h2>

      {template.description && (
        <p style={{ color: "#555" }}>{template.description}</p>
      )}

      <hr />

      {success ? (
        <p style={{ color: "green", fontWeight: "bold" }}>
          Dados enviados com sucesso! Em breve você receberá sua proposta.
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          {(template.variables || []).map((v) => (
            <div
              key={v.name}
              style={{
                marginBottom: 15,
                padding: 10,
                border: "1px solid #ddd",
                borderRadius: 5,
              }}
            >
              <label style={{ fontWeight: "bold" }}>{v.name}</label>

              <br />

              {renderInput(v)}
            </div>
          ))}

          <button type="submit">Enviar</button>
        </form>
      )}
    </main>
  );
}