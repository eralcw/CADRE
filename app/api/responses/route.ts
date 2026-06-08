import { NextResponse } from "next/server";
import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

// Buscar todas as respostas
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const templateId = searchParams.get("templateId")?.trim();
    const responsesRef = collection(db, "responses");

    const snapshot = templateId
      ? await getDocs(query(responsesRef, where("templateId", "==", templateId)))
      : await getDocs(responsesRef);

    const responses = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json(responses);
  } catch (error) {
    console.error("Erro ao buscar respostas:", error);

    return NextResponse.json([], {
      status: 500,
    });
  }
}

// Salvar nova resposta
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const newResponse = {
      templateId: body.templateId || "",
      answers: body.answers || {},
      createdAt: new Date().toISOString(),
    };

    await addDoc(collection(db, "responses"), newResponse);

    return new Response(null, { status: 201 });
  } catch (error) {
    console.error("Erro ao salvar resposta:", error);

    return new Response(null, { status: 500 });
  }
}