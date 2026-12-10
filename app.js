const byId = (id) => document.getElementById(id);
const form = byId("task-form");
const demoPanel = byId("demo-panel");
let configuration;
let taskId = null;
let pending = false;
let patch = "";

function status(message, error = false) {
  byId("status").textContent = message;
  byId("status").dataset.error = error;
}

function controls() {
  byId("demo").disabled = pending;
  byId("run").disabled = pending || !configuration?.model;
  byId("resume").disabled = pending || !taskId;
  byId("new-task").disabled = pending || !taskId;
  byId("write").disabled = pending || !configuration?.allow.length;
}

function display(result) {
  const response = result.response;
  byId("result").textContent = [
    result.first_turn,
    typeof response === "string" ? response : JSON.stringify(response, null, 2),
  ].filter(Boolean).join("\n\n");
  const trace = byId("trace");
  trace.replaceChildren();
  const events = result.tool_events ?? result.events?.filter((event) => event.event === "tool") ?? [];
  if (!events.length) {
    const item = document.createElement("li");
    item.textContent = "本轮没有工具调用。";
    trace.append(item);
  }
  for (const event of events) {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = [event.tool, event.args?.path, event.args?.targets?.join(", ")].filter(Boolean).join(" · ");
    const detail = document.createElement("strong");
    const failed = !event.ok || (event.exit_code != null && event.exit_code !== 0);
    detail.dataset.failed = failed;
    detail.textContent = event.exit_code != null
      ? "退出码 " + event.exit_code + " · " + event.duration_ms + " ms"
      : (failed ? "调用失败" : "完成") + " · " + event.duration_ms + " ms";
    item.append(label, detail);
    trace.append(item);
  }
  patch = result.diff || "";
  byId("download").disabled = !patch;
  const diff = byId("diff");
  diff.replaceChildren();
  for (const line of (patch || "本轮没有生成补丁。").split("\n")) {
    const span = document.createElement("span");
    if (line.startsWith("+")) span.className = "added";
    if (line.startsWith("-")) span.className = "removed";
    span.textContent = line + "\n";
    diff.append(span);
  }
}

async function request(endpoint, data) {
  pending = true;
  controls();
  status("正在运行，请稍候。");
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(data),
    });
    const output = await response.json();
    if (output.task) taskId = output.task;
    if (!response.ok) throw Error(output.error || "运行失败。");
    display(output);
    status(output.cached ? "已显示最近一次示例结果。" : taskId ? "本轮已完成 · " + taskId.slice(0, 8) : "示例已执行完成。");
  } catch (error) {
    status(error.message, true);
  } finally {
    pending = false;
    controls();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  request("./api/run", {task: taskId, prompt: byId("prompt").value, write: byId("write").checked});
});
byId("resume").addEventListener("click", () => request("./api/run", {
  task: taskId, resume: true, write: byId("write").checked,
}));
byId("new-task").addEventListener("click", () => {
  taskId = null;
  byId("prompt").value = "";
  status("下一轮将创建新任务。");
  controls();
});
byId("download").addEventListener("click", () => {
  const objectUrl = URL.createObjectURL(new Blob([patch], {type: "text/x-diff"}));
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = "changes.patch";
  link.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
});

async function initialize() {
  try {
    if (document.body.dataset.mode === "replay") {
      initializeReplay();
      return;
    }
    const response = await fetch("./api/config");
    if (!response.ok) throw Error("配置不可用。");
    configuration = await response.json();
    const local = configuration.mode === "local";
    form.hidden = !local;
    demoPanel.hidden = !configuration.demo;
    byId("environment").textContent = local ? "本地工作台" : "在线示例";
    byId("repo").textContent = configuration.repo || "";
    byId("scope").textContent = configuration.allow.length ? configuration.allow.join(" · ") : "当前仅允许读取仓库。";
    status(local && !configuration.model ? "配置 CODE_AGENT_MODEL 后可运行仓库任务。" : "就绪。");
    byId("demo").addEventListener("click", () => request("./api/demo", {}));
    controls();
  } catch (error) {
    status(error.message, true);
  }
}
function initializeReplay() {
  byId("environment").textContent = "公开回放";
  byId("description").textContent = "查看一次已执行的 MCP 和 Docker 示例。";
  demoPanel.hidden = false;
  const button = byId("demo");
  button.textContent = "查看运行记录";
  status("回放就绪。");
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      const response = await fetch("./demo-trace.json");
      if (!response.ok) throw Error("运行记录暂不可用。");
      display(await response.json());
      status("已加载运行记录。");
    } catch (error) {
      status(error.message, true);
    } finally {
      button.disabled = false;
    }
  });
}
initialize();
