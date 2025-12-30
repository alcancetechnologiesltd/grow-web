/**
 * Client-side helpers for users-courses features.
 * These call our server-side proxy routes which attach the API key
 * and forward the user's JWT from cookies (server) for security.
 */
export type SubmitQuizAnswer = { questionId: string; optionId?: string };

export async function submitQuiz(
  quizId: string,
  answers: SubmitQuizAnswer[],
  token?: string
) {
  const res = await fetch(
    `/api/users-courses/quizzes/${encodeURIComponent(quizId)}/submit`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ answers }),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err?.message || `Submit quiz failed: ${res.status}`);
  }

  return res.json();
}

export async function submitProject(
  projectId: string,
  repoUrls: string[],
  metadata?: any,
  token?: string
) {
  const res = await fetch(
    `/api/users-courses/projects/${encodeURIComponent(projectId)}/submit`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ repoUrls, metadata }),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err?.message || `Submit project failed: ${res.status}`);
  }

  return res.json();
}

export async function submitMilestone(
  milestoneId: string,
  repoUrls: string[],
  metadata?: any,
  token?: string
) {
  const res = await fetch(
    `/api/users-courses/milestones/${encodeURIComponent(milestoneId)}/submit`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ repoUrls, metadata }),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err?.message || `Submit milestone failed: ${res.status}`);
  }

  return res.json();
}
