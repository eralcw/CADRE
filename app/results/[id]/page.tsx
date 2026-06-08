"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

type ResponseItem = {
  id: string;
  templateId?: string;
  answers?: Record<string, unknown>;
};

type Template = {
  id: string;
  title?: string;
};

export default function ResultsPage() {
  const params = useParams();
  const id = String(params.id || "");

  const [responses, setResponses] = useState<ResponseItem[]>([]);
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [templateResponse, responsesResponse] = await Promise.all([
          fetch(`/api/templates/${id}`),
          fetch(`/api/responses?templateId=${encodeURIComponent(id)}`),
        ]);

        if (templateResponse.ok) {
          const templateData = await templateResponse.json();
          setTemplate(templateData || null);
        } else {
          setTemplate(null);
        }

        if (responsesResponse.ok) {
          const responsesData = await responsesResponse.json();
          setResponses(Array.isArray(responsesData) ? responsesData : []);
        } else {
          setResponses([]);
        }
      } catch (error) {
        console.error("Erro ao carregar resultados:", error);
        setTemplate(null);
        setResponses([]);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id]);

  const filteredResponses = useMemo(() => {
    const searchLower = search.trim().toLowerCase();

    if (!searchLower) {
      return responses;
    }

    return responses.filter((r) =>
      JSON.stringify(r).toLowerCase().includes(searchLower)
    );
  }, [responses, search]);

  if (loading) return <p>Carregando dados...</p>;

  if (!template) return <p>Carregando template...</p>;

  return (
    <main style={{ padding: 30, maxWidth: 800 }}>
      <h1>Respostas recebidas</h1>

      <p>
        <strong>Template:</strong> {template.title}
      </p>

      <p>
        <strong>ID:</strong> {id}
      </p>

      <input
        type="text"
        placeholder="Buscar resposta..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          marginTop: 10,
          marginBottom: 20,
          padding: 8,
          width: "100%",
        }}
      />

      {filteredResponses.length === 0 && (
        <p>Nenhuma resposta encontrada para este template.</p>
      )}

      {filteredResponses.map((r) => (
        <div
          key={r.id}
          style={{
            border: "1px solid #ccc",
            borderRadius: 6,
            padding: 15,
            marginBottom: 20,
          }}
        >
          <p>
            <strong>Resposta ID:</strong> {r.id}
          </p>

          <p>
            <strong>Template ID salvo:</strong> {r.templateId}
          </p>

          <hr />

          <strong>Dados enviados:</strong>

          <ul>
            {Object.entries(r.answers || {}).map(([key, value]) => (
              <li key={key}>
                {key}: {String(value)}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </main>
  );
}