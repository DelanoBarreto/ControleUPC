import { NextResponse } from "next/server";
import type { z } from "zod";

export type ParsedJson<T> =
  | { data: T; response: null }
  | { data: null; response: NextResponse };

export async function parseJsonBody<T extends z.ZodType>(request: Request, schema: T): Promise<ParsedJson<z.infer<T>>> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return {
      data: null,
      response: NextResponse.json({ message: "Corpo da requisição inválido." }, { status: 400 })
    };
  }

  return parseJsonValue(body, schema);
}

export function parseJsonValue<T extends z.ZodType>(body: unknown, schema: T): ParsedJson<z.infer<T>> {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return {
      data: null,
      response: NextResponse.json({ message: "Dados recebidos inválidos." }, { status: 400 })
    };
  }

  return { data: parsed.data, response: null };
}
