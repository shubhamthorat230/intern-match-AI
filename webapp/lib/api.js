"use client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const message = error?.detail || "Request failed";
    throw new Error(message);
  }
  return response.json();
}

export async function fetchRecommendations(payload) {
  const response = await fetch(`${API_BASE_URL}/recommend`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  return handleResponse(response);
}

export async function fetchInternships(limit = 20) {
  const response = await fetch(`${API_BASE_URL}/internships?limit=${limit}`);
  return handleResponse(response);
}

