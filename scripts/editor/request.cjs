// A dropped preview is safe to retry. A write may have reached the server
// before the connection failed, so only retry it when the user clicks Save.
class EditorUnavailableError extends Error {
  constructor(action) {
    const port = globalThis.location?.port;
    const prefix = port && port !== "8890" ? `PORT=${port} ` : "";
    const command = `${prefix}npm run edit -- --no-open`;
    const retry =
      action === "load"
        ? "Then reload this page."
        : "Keep this tab open and try Save again once the server is running.";
    super(
      `Can’t reach the local editor. If it stopped, run ${command} in d2-docs. ${retry}`,
    );
  }
}

async function request(action, data, signal) {
  const body = JSON.stringify(data);
  let response, result;
  try {
    response = await fetch("/__d2edit/" + action, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-D2-Editor": "1" },
      body,
      signal,
    });
    result = await response.json();
  } catch (error) {
    if (signal?.aborted || error.name === "AbortError") throw error;
    throw new EditorUnavailableError(action);
  }
  if (!response.ok) throw new Error(result.error);
  return result;
}

module.exports = { request, EditorUnavailableError };
