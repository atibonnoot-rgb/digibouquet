import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import type { CollectionBouquet } from "@/lib/collection";
import { getSupabaseClient } from "@/lib/supabase";

const COLLECTION_FILE =
  process.env.VERCEL === "1"
    ? "/tmp/vision-florist-collection.json"
    : path.join(process.cwd(), ".collection.json");

const PUBLIC_COLLECTION_DIR = path.join(
  process.cwd(),
  "public",
  "assets",
  "collection"
);

function readLocalCollection(): CollectionBouquet[] {
  try {
    if (!fs.existsSync(COLLECTION_FILE)) return [];
    const raw = fs.readFileSync(COLLECTION_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalCollection(items: CollectionBouquet[]): void {
  try {
    fs.writeFileSync(COLLECTION_FILE, JSON.stringify(items, null, 2), "utf8");
  } catch {
    // ignore write failures in restricted environments
  }
}

export async function GET() {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("collection_bouquets")
      .select("id, image, alt, created_at")
      .order("created_at", { ascending: false });

    if (!error && data) {
      const items: CollectionBouquet[] = data.map((row) => ({
        id: String(row.id),
        image: String(row.image),
        alt: String(row.alt || "Readymade Bouquet"),
        createdAt: row.created_at ? String(row.created_at) : undefined,
        isCustom: true,
      }));
      return NextResponse.json({ items, source: "supabase" });
    }
  }

  const items = readLocalCollection();
  return NextResponse.json({ items, source: "local" });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string;
      imageDataUrl?: string;
      alt?: string;
    };

    const imageDataUrl = body?.imageDataUrl;
    if (
      !imageDataUrl ||
      typeof imageDataUrl !== "string" ||
      !imageDataUrl.startsWith("data:image/")
    ) {
      return NextResponse.json(
        { error: "Please provide a valid image file" },
        { status: 400 }
      );
    }

    const id =
      body.id ||
      `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = new Date().toISOString();
    const alt = body.alt?.trim() || "Readymade Bouquet";

    let storedImage = imageDataUrl;

    // On localhost (writable filesystem), save the image file into public/assets/collection/
    if (process.env.VERCEL !== "1") {
      try {
        const match = imageDataUrl.match(
          /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i
        );
        if (match) {
          const ext = match[1].toLowerCase() === "png" ? "png" : match[1].toLowerCase() === "webp" ? "webp" : "jpg";
          const base64Data = match[2];
          fs.mkdirSync(PUBLIC_COLLECTION_DIR, { recursive: true });
          const filename = `${id}.${ext}`;
          fs.writeFileSync(
            path.join(PUBLIC_COLLECTION_DIR, filename),
            Buffer.from(base64Data, "base64")
          );
          storedImage = `/assets/collection/${filename}`;
        }
      } catch {
        // fall back to storing data URL
      }
    }

    const item: CollectionBouquet = {
      id,
      image: storedImage,
      alt,
      createdAt,
      isCustom: true,
    };

    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from("collection_bouquets").upsert(
        {
          id: item.id,
          image: item.image,
          alt: item.alt,
          created_at: createdAt,
        },
        { onConflict: "id" }
      );
      if (!error) {
        return NextResponse.json({ item, source: "supabase" }, { status: 201 });
      }
    }

    const existing = readLocalCollection().filter((i) => i.id !== item.id);
    writeLocalCollection([item, ...existing]);
    return NextResponse.json({ item, source: "local" }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to add bouquet to collection" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing bouquet id" }, { status: 400 });
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase
      .from("collection_bouquets")
      .delete()
      .eq("id", id);
    if (!error) {
      return NextResponse.json({ ok: true, removedId: id, source: "supabase" });
    }
  }

  const existing = readLocalCollection();
  const target = existing.find((i) => i.id === id);
  if (
    process.env.VERCEL !== "1" &&
    target?.image?.startsWith("/assets/collection/custom-")
  ) {
    try {
      const filePath = path.join(process.cwd(), "public", target.image);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch {
      // ignore unlink error
    }
  }
  writeLocalCollection(existing.filter((i) => i.id !== id));
  return NextResponse.json({ ok: true, removedId: id, source: "local" });
}
