import { Redis } from "@upstash/redis";
import type { Persona, Post } from "./types";
import { CRISTINA } from "./personas";

const redis = new Redis({
  url: process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? "",
  token: process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? "",
});

const POSTS = "kairo:posts";
const PERSONAS = "kairo:personas";

// ---- Publicaciones ----
export async function listPosts(): Promise<Post[]> {
  const all = (await redis.hgetall<Record<string, Post>>(POSTS)) ?? {};
  return Object.values(all).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

export async function getPost(id: string): Promise<Post | null> {
  return (await redis.hget<Post>(POSTS, id)) ?? null;
}

export async function savePost(p: Post): Promise<Post> {
  p.updatedAt = new Date().toISOString();
  await redis.hset(POSTS, { [p.id]: p });
  return p;
}

export async function updatePost(id: string, patch: Partial<Post>): Promise<Post> {
  const cur = await getPost(id);
  if (!cur) throw new Error("Publicación no encontrada");
  return savePost({ ...cur, ...patch, id });
}

export async function deletePost(id: string) {
  await redis.hdel(POSTS, id);
}

// ---- Clones (Studio Clones) ----
export async function listPersonas(): Promise<Persona[]> {
  const all = (await redis.hgetall<Record<string, Persona>>(PERSONAS)) ?? {};
  if (!Object.keys(all).length) {
    await savePersona(CRISTINA);
    return [CRISTINA];
  }
  return Object.values(all).sort((a, b) => a.name.localeCompare(b.name));
}

export async function getPersona(id: string): Promise<Persona | null> {
  return (await listPersonas()).find((p) => p.id === id) ?? null;
}

export async function savePersona(p: Persona): Promise<Persona> {
  await redis.hset(PERSONAS, { [p.id]: p });
  return p;
}

export async function deletePersona(id: string) {
  await redis.hdel(PERSONAS, id);
}
