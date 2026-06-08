"use client";

import { useEffect, useState } from "react";

export default function ResponsesPage() {
  const [responses, setResponses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  async function loadResponses() {
    try {
      const response = await fetch("/api/responses");

      const data = await response.json();

      setResponses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erro ao carregar respostas:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResponses();
  }, []);

  const filteredResponses = responses.filter((response) => {
    const searchLower = search.toLowerCase();

    return JSON.stringify(response)
      .toLowerCase()
      .includes(searchLower);
  });

  return (
    <main style={{ padding: 30 }}>
      <h1>Respostas Gerais</h1>

      <input
        type="text"
        placeholder="Buscar respostas..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: "100%",
          padding: 10,
          marginBottom: 20,
        }}
      />

      {loading && <p>Carregando respostas...</p>}

      {!loading && filteredResponses.length === 0 && (
        <p>Nenhuma resposta encontrada.</p>
      )}

      {filteredResponses.map((response, index) => (
        <div
          key={response.id || index}
          style={{
            border: "1px solid #ccc",
            padding: 15,
            marginBottom: 15,
          }}
        >
          <strong>
            {response.templateTitle || "Sem título"}
          </strong>

          <br />
          <br />

          <pre
            style={{
              whiteSpace: "pre-wrap",
            }}
          >
            {JSON.stringify(response, null, 2)}
          </pre>
        </div>
      ))}
    </main>
  );
}