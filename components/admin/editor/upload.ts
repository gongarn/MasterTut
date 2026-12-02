import { collectIssues, readApiJson } from "../api-client";

const maxSize = 5 * 1024 * 1024;
const allowedTypes: Record<string, true> = {
  "image/jpeg": true,
  "image/png": true,
  "image/webp": true,
};

export async function uploadImage(siteId: string, file: File): Promise<{ url: string } | { error: string }> {
  if (!allowedTypes[file.type]) return { error: "Поддерживаются только JPG, PNG и WebP." };
  if (file.size > maxSize) return { error: "Файл больше 5 МБ. Сожмите изображение и повторите." };

  const formData = new FormData();
  formData.set("siteId", siteId);
  formData.set("file", file);

  try {
    const response = await fetch("/api/upload", { method: "POST", body: formData });
    if (response.status === 401) {
      window.location.href = "/admin/login";
      return { error: "Требуется авторизация." };
    }
    const body = await readApiJson(response);
    if (!response.ok) return { error: collectIssues(body).messages[0] ?? "Не удалось загрузить изображение." };
    const url = typeof body.url === "string" ? body.url : "";
    return url ? { url } : { error: "Сервер не вернул адрес изображения." };
  } catch {
    return { error: "Не удалось связаться с сервером. Повторите попытку." };
  }
}
