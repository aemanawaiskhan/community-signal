
const API_URL = "http://127.0.0.1:8000";

// Coordinator authentication
export async function coordinatorLogin(username, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || "Coordinator login failed");
  }

  localStorage.setItem("coordinator_token", result.access_token);

  return result;
}

export function coordinatorLogout() {
  localStorage.removeItem("coordinator_token");
}

export function getCoordinatorToken() {
  return localStorage.getItem("coordinator_token");
}

// Common request helper
async function apiRequest(endpoint, options = {}, protectedRoute = true) {
  const headers = {
    ...(options.headers || {}),
  };

  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (protectedRoute) {
    const token = getCoordinatorToken();

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const result = await response.json().catch(() => ({}));

  if (response.status === 401 && protectedRoute) {
    coordinatorLogout();
    window.dispatchEvent(new Event("coordinator-session-expired"));
  }

  if (!response.ok) {
    throw new Error(
      result.detail || "Something went wrong with the API request"
    );
  }

  return result;
}

// Public report submission
export async function submitReport(data) {
  return apiRequest(
    "/reports",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    false
  );
}

// Public audio transcription using Gemini
export async function transcribeAudio(audioBlob, language = "Auto-detect") {
  const formData = new FormData();

  const mimeType = audioBlob.type || "audio/webm";

  let extension = "webm";

  if (mimeType.includes("ogg")) extension = "ogg";
  else if (mimeType.includes("mp4")) extension = "mp4";
  else if (mimeType.includes("mpeg")) extension = "mp3";
  else if (mimeType.includes("wav")) extension = "wav";
  else if (mimeType.includes("aac")) extension = "aac";

  const audioFile = new File(
    [audioBlob],
    `community-report.${extension}`,
    { type: mimeType }
  );

  formData.append("audio", audioFile);
  formData.append("language", language);

  const response = await fetch(`${API_URL}/transcribe`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.detail || "Audio transcription failed.");
  }

  return result;
}

// Coordinator: get all reports
export async function getReports() {
  return apiRequest("/reports");
}

// Coordinator: analyze a report
export async function analyzeReport(reportId) {
  return apiRequest(`/reports/${reportId}/analyze`, {
    method: "POST",
  });
}

// Coordinator: get saved AI analysis
export async function getReportAnalysis(reportId) {
  try {
    return await apiRequest(`/reports/${reportId}/analysis`);
  } catch (error) {
    if (error.message.includes("AI analysis not found")) {
      return null;
    }
    throw error;
  }
}

// Coordinator: find similar reports
export async function getSimilarReports(reportId) {
  return apiRequest(`/reports/${reportId}/similar`);
}

// Coordinator: verify or reject a report
export async function verifyReport(reportId, status) {
  return apiRequest(`/reports/${reportId}/verification`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// Check whether the coordinator session is valid
export async function checkCoordinatorSession() {
  await getReports();
  return true;
}
