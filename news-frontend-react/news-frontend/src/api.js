
const API_URL = import.meta.env.VITE_API_URL || "";

export async function getArticles(category = "") {
  const params = new URLSearchParams({ limit: "50" });

  if (category) {
    params.set("category", category);
  }

  const response = await fetch(
    `${API_URL}/api/articles?${params}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch articles");
  }

  return response.json();
}
