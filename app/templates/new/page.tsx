"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewTemplatePage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [variables, setVariables] = useState<any[]>([]);

  function detectVariables() {
    const matches = content.match(/{{(.*?)}}/g) || [];

    const extracted = matches.map((m) =>
      m.replace("{{", "").replace("}}", "").trim()
    );

    const unique = Array.from(new Set(extracted));

    const vars = unique.map((name) => ({
      name,
      type: "texto",
    }));

    setVariables(vars);
  }

  function updateVariableType(index: number, newType: string) {
    const updated = [...variables];
    updated[index].type = newType;
    setVariables(updated);
  }

async function saveTemplate() {
  await fetch("/api/templates", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title,
      description,
      content,
      variables,
    }),
  });
}
  return (
    <main style={{ padding: 30, maxWidth: 1200 }}>
      <h1>Criar Template</h1>

      {/* 🔹 BLOCO 1 */}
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

      {/* 🔹 BLOCO 2 */}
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

      {/* 🔹 BLOCO 3 */}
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

      {/* 🔹 AÇÃO FINAL */}
      <button
  type="button"
  onClick={() => {
    saveTemplate();
    window.location.href = "/dashboard";
  }}
>
  Salvar Template
</button>
    </main>
  );
}