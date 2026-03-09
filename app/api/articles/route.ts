import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { title, summary, contentJson, status, category, location } =
      await request.json();

    let author = await prisma.user.findFirst();

    if (!author) {
      author = await prisma.user.create({
        data: {
          name: "Admin Teste",
          email: "admin@teste.com",
          password: "123",
          role: "ADMIN",
        },
      });
    }

    const article = await prisma.article.create({
      data: {
        title,
        summary,
        contentJson,
        category,
        location,
        status,
        wpCategories: [],
        authorId: author.id,
      },
    });

    // TODO: Integrar com a API do WordPress (JetEngine) para sincronizar o post.

    return NextResponse.json({ ok: true, data: article }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: "Falha ao criar artigo.", error },
      { status: 400 }
    );
  }
}
