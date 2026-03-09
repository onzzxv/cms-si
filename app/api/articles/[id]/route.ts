import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    const article = await prisma.article.findUnique({
      where: { id },
      include: { author: true },
    });

    if (!article) {
      return NextResponse.json(
        { ok: false, message: "Notícia não encontrada." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, data: article }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: "Falha ao carregar notícia.", error },
      { status: 400 }
    );
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const { title, summary, contentJson, status, category, location } =
      await request.json();

    const article = await prisma.article.update({
      where: { id },
      data: {
        title,
        summary,
        contentJson,
        category,
        location,
        status,
      },
    });

    return NextResponse.json({ ok: true, data: article }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: "Falha ao atualizar notícia.", error },
      { status: 400 }
    );
  }
}
