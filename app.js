const monacoBase = "https://cdn.jsdelivr.net/npm/monaco-editor@0.58.0/min/";
let codeEditor;

require.config({ paths: { vs: `${monacoBase}vs` } });
window.MonacoEnvironment = {
  getWorkerUrl: () =>
    `data:text/javascript;charset=utf-8,${encodeURIComponent(
      `self.MonacoEnvironment={baseUrl:'${monacoBase}'};importScripts('${monacoBase}vs/base/worker/workerMain.js');`,
    )}`,
};

require(["vs/editor/editor.main"], () => {
  const starterCode = {
    javascript: `function solution() {
  // Write your solution here
  
}

`,
    python: `def solution():
    # Write your solution here
    

`,
    csharp: `using System;

public class Solution
{
    public int RemoveDuplicates(int[] nums)
    {
        // Write your solution here
        return 0;
    }
}`,
  };

  const models = Object.fromEntries(
    Object.entries(starterCode).map(([language, code]) => [
      language,
      monaco.editor.createModel(code, language),
    ]),
  );
  codeEditor = monaco.editor.create(
    document.getElementById("monaco-editor"),
    {
      model: models.javascript,
      theme: "vs-dark",
      automaticLayout: true,
      fontFamily: "'DM Mono', monospace",
      fontSize: 13,
      lineHeight: 24,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      tabSize: 4,
      insertSpaces: true,
      roundedSelection: true,
      padding: { top: 16, bottom: 16 },
      wordWrap: "off",
      renderLineHighlight: "line",
    },
  );

  const languageSelect = document.getElementById("language-select");
  const languageNames = {
    "nodejs-24": "JavaScript",
    "python-3.14": "Python",
    "dotnet-csharp-10": "C#",
  };
  const editorLanguages = {
    "nodejs-24": "javascript",
    "python-3.14": "python",
    "dotnet-csharp-10": "csharp",
  };

  languageSelect.addEventListener("change", () => {
    const language = languageSelect.value;
    codeEditor.setModel(models[editorLanguages[language]]);
    document.getElementById("active-language").textContent =
      languageNames[language];
    document.getElementById("editor-hint").textContent =
      `${languageNames[language]} editor`;
  });

  document.getElementById("task-view").addEventListener("change", () => {
    if (document.getElementById("task-view").checked)
      requestAnimationFrame(() => codeEditor.layout());
  });
});



const APIURL = "https://code-camp-5b78.onrender.com/api";
const SERVERURL = APIURL.replace(/\/api\/?$/, "");

fetch(`${SERVERURL}/`, { cache: "no-store" }).catch((error) => {
  console.warn("Backend wake-up request failed:", error);
});

const errorBanner = document.getElementById("error-banner");
function showerror(message) {
  errorBanner.textContent = message;
  errorBanner.hidden = false;
  clearTimeout(showerror.timer);
  showerror.timer = setTimeout(() => {
    errorBanner.hidden = true;
  }, 3000);
}

const problemname=document.getElementById("detail-title");
const dificulitytext=document.getElementById("detail-difficulty-text");
const problemtextstring=document.getElementById("detail-description");
const problemindex=document.getElementById("detail-kicker");

async function loadinfos(id) {
  try {
    const res = await fetch(`${APIURL}/problems/${encodeURIComponent(id)}`, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`Server error: ${res.status}`);

    const data = await res.json();
    if (!data) {
      showerror("Problem not found.");
      return;
    }

    problemname.textContent = data.name ?? data.Name ?? "";
    const difficulty = String(
      data.dificulty ?? data.Dificulty ?? data.difficulty ?? data.Difficulty ?? "Easy",
    );
    dificulitytext.textContent = difficulty;
    const difficultyClass = difficulty.toLowerCase();
    document.getElementById("detail-difficulty").className =
      ["easy", "medium", "hard"].includes(difficultyClass)
        ? `difficulty ${difficultyClass}`
        : "difficulty";
    problemtextstring.textContent =
      data.problemdescription ?? data.problemDescription ?? data.ProblemDescription ?? "";
    problemindex.textContent = `Problem / ${data.id ?? data.Id ?? id}`;

    const example = data.example ?? data.Example;
    document.getElementById("detail-example").textContent =
      example == null || String(example).trim() === ""
        ? "No example provided."
        : String(example);

    const topicsElement = document.getElementById("detail-topics");
    topicsElement.replaceChildren();
    const topicsValue = data.topics ?? [];
    const topics = Array.isArray(topicsValue) ? topicsValue : [];
    for (const topic of topics) {
      if (!topic) continue;
      const tag = document.createElement("i");
      tag.textContent = topic;
      topicsElement.append(tag);
    }
  } catch (error) {
    showerror(error.message);
    console.error("loadinfos failed:", error);
  }
}

async function loadproblems(dif = "") {
  try {
    const url = dif
      ? `${APIURL}/problems?difficulty=${encodeURIComponent(dif)}`
      : `${APIURL}/problems`;
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Server error: ${response.status}`);

    const data = await response.json();
    const container = document.getElementById("problems-container");
    const emptyMessage = document.getElementById("empty-problems");
    container.replaceChildren();
    emptyMessage.hidden = data.length > 0;
    if (data.length === 0) {
      emptyMessage.textContent = dif
        ? `No ${dif} problems found.`
        : "No problems found.";
      return;
    }

    for (let index = 0; index < data.length; index += 1) {
      const problem = data[index];
      if (!problem || typeof problem !== "object") continue;

      const card = document.createElement("label");
      card.className = "problem-row";
      card.htmlFor = "task-view";

      const titleBlock = document.createElement("span");
      titleBlock.className = "problem-title";

      const number = document.createElement("span");
      number.className = "number";
      number.textContent = String(index + 1).padStart(2, "0");

      const title = document.createElement("strong");
      title.textContent = problem.name;

      const description = document.createElement("small");
      description.textContent = problem.description;

      const titleText = document.createElement("span");
      titleText.append(title, description);
      titleBlock.append(number, titleText);

      const tags = document.createElement("span");
      tags.className = "tags";
      for (const topic of problem.topics ?? []) {
        if (topic == null) continue;
        const tag = document.createElement("i");
        tag.textContent = topic;
        if (tag.textContent) tags.append(tag);
      }

      const difficulty = document.createElement("span");
      const difficultyText = String(
        problem.dificulty ?? problem.Dificulty ?? problem.difficulty ?? "Easy",
      );
      const normalizedDifficulty = difficultyText.toLowerCase();
      difficulty.className = ["easy", "medium", "hard"].includes(normalizedDifficulty)
        ? `difficulty ${normalizedDifficulty}`
        : "difficulty";
      const dot = document.createElement("span");
      difficulty.append(dot, document.createTextNode(difficultyText));

      const arrow = document.createElement("span");
      arrow.className = "row-arrow";
      arrow.textContent = "↗";

      card.append(titleBlock, tags, difficulty, arrow);
      card.addEventListener("click", () => {
        const id = problem.id ?? problem.Id;
        if (id == null) {
          showerror("This problem is missing its ID.");
          return;
        }
        loadinfos(id);
      });
      container.append(card);
    }
  } catch (servererror) {
    showerror(servererror.message);
    console.error("loadproblems failed:", servererror);
  }
}

const runButton = document.getElementById("run-code");
runButton.addEventListener("click", async () => {
  if (!codeEditor) {
    showerror("The code editor is still loading.");
    return;
  }

  let output = document.getElementById("code-output")
    ?? document.querySelector(".console-body");
  if (!output) {
    const consolePanel = document.querySelector(".console");
    if (consolePanel) {
      output = document.createElement("div");
      output.id = "code-output";
      output.className = "console-body";
      consolePanel.append(output);
    }
  }
  const runtimeNote = document.getElementById("runtime-note");
  if (!output) {
    showerror("The output panel is missing from the page.");
    return;
  }
  runButton.disabled = true;
  if (runtimeNote) runtimeNote.textContent = "Running...";
  output.textContent = "Running code...";

  try {
    const response = await fetch(`${APIURL}/run-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        compiler: document.getElementById("language-select").value,
        code: codeEditor.getValue(),
        input: document.getElementById("program-input").value,
      }),
    });

    const responseText = await response.text();
    let result;
    try {
      result = JSON.parse(responseText);
    } catch {
      result = responseText;
    }

    if (!response.ok) {
      let message = result?.detail ?? result?.error ?? result?.title ?? response.statusText;
      if (typeof message === "string") {
        try {
          const nestedError = JSON.parse(message);
          message = nestedError.error ?? message;
        } catch {
        }
      }
      throw new Error(message || `Server error: ${response.status}`);
    }

    const stdout = typeof result === "string"
      ? result
      : result.output ?? result.Output ?? result.stdout ?? result.result ?? "";
    const stderr = typeof result === "object" && result !== null
      ? result.error ?? result.Error ?? ""
      : "";
    const exitCode = typeof result === "object" && result !== null
      ? result.exit_code ?? result.ExitCode
      : undefined;
    const outputLines = [stdout, stderr && `Error:\n${stderr}`];
    if (exitCode != null && exitCode !== 0) outputLines.push(`Exit code: ${exitCode}`);
    output.textContent = outputLines.filter(Boolean).join("\n\n")
      || (typeof result === "string" ? result : JSON.stringify(result, null, 2));
    if (runtimeNote) runtimeNote.textContent = "Finished.";
  } catch (error) {
    output.textContent = error.message;
    if (runtimeNote) runtimeNote.textContent = "Run failed.";
    showerror(error.message);
  } finally {
    runButton.disabled = false;
  }
});

const difChange = document.getElementById("difficulty");
difChange.addEventListener("change", () => loadproblems(difChange.value));

loadproblems();


