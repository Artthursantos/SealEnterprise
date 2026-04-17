import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const BUCKET = "product-images";

const serviceClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  // Auth check — verify admin role
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
  }

  // Parse the multipart form
  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const filename = formData.get("filename") as string | null;
  const oldFilename = formData.get("oldFilename") as string | null;

  if (!file || !filename) {
    return NextResponse.json(
      { error: "Arquivo e nome são obrigatórios" },
      { status: 400 }
    );
  }

  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Arquivo excede 5MB" },
      { status: 400 }
    );
  }

  try {
    // Delete old file(s) using service role (bypasses RLS)
    const filesToRemove = [filename];
    if (oldFilename && oldFilename !== filename) {
      filesToRemove.push(oldFilename);
    }
    await serviceClient.storage.from(BUCKET).remove(filesToRemove);

    // Upload new file with service role
    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: upErr } = await serviceClient.storage
      .from(BUCKET)
      .upload(filename, buffer, {
        cacheControl: "3600",
        upsert: true,
        contentType: file.type,
      });

    if (upErr) throw upErr;

    const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${filename}`;

    return NextResponse.json({ url: publicUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro ao enviar imagem";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  // Auth check
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
  }

  const { filename } = await req.json();
  if (!filename) {
    return NextResponse.json({ error: "Filename obrigatório" }, { status: 400 });
  }

  await serviceClient.storage.from(BUCKET).remove([filename]);

  return NextResponse.json({ ok: true });
}
