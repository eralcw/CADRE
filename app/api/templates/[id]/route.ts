import { NextResponse } from "next/server";
import { doc, getDoc, deleteDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const ref = doc(db, "templates", id);
    const snapshot = await getDoc(ref);

    if (!snapshot.exists()) {
      return NextResponse.json(
        { error: "Template não encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: snapshot.id,
      ...snapshot.data(),
    });
  } catch (error) {
    console.error("Erro ao buscar template:", error);

    return NextResponse.json(
      { error: "Erro ao buscar template" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: Context) {
  try {
    const { id } = await context.params;

    const ref = doc(db, "templates", id);

    await deleteDoc(ref);

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Erro ao excluir template:", error);

    return NextResponse.json(
      { error: "Erro ao excluir template" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const ref = doc(db, "templates", id);

    const savePromise = setDoc(ref, {
      title: body.title || "",
      description: body.description || "",
      content: body.content || "",
      variables: body.variables || [],
      updatedAt: new Date().toISOString(),
    }, { merge: true });

    const result = await Promise.race([
      savePromise.then(() => "saved" as const),
      new Promise<"timeout">((resolve) => {
        setTimeout(() => resolve("timeout"), 8000);
      }),
    ]);

    if (result === "saved") {
      return new Response(null, { status: 204 });
    }

    void savePromise.catch((err) => {
      console.error("Erro assíncrono ao atualizar template:", err);
    });

    return NextResponse.json(
      { success: true, pending: true },
      { status: 202 }
    );
  } catch (error) {
    console.error("Erro ao atualizar template:", error);

    return NextResponse.json(
      { error: "Erro ao atualizar template" },
      { status: 500 }
    );
  }
}