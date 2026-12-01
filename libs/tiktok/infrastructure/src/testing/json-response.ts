/** Antwort für einen gefälschten fetch in Specs */
export const jsonResponse = (body: unknown, status = 200): Response => {
  return new Response(JSON.stringify(body), { status });
};
