const input = document.querySelector("#q");
const slips = [...document.querySelectorAll(".slip")];
const count = document.querySelector("[data-count]");
const empty = document.querySelector("#empty");
const clear = document.querySelector("#clear");

if (input && count && empty && clear) {
  const apply = () => {
    const query = input.value.trim().toLowerCase();
    let shown = 0;
    for (const slip of slips) {
      const haystack = slip.dataset.search || "";
      const match = query === "" || haystack.includes(query);
      slip.hidden = !match;
      if (match) shown += 1;
    }
    count.textContent = String(shown);
    empty.hidden = shown !== 0;
    clear.hidden = query === "";
    const url = new URL(location.href);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    history.replaceState(null, "", url);
  };

  input.value = new URLSearchParams(location.search).get("q") || "";
  apply();
  input.addEventListener("input", apply);
  input.form?.addEventListener("submit", (event) => {
    event.preventDefault();
    apply();
  });
  clear.addEventListener("click", () => {
    input.value = "";
    apply();
    input.focus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && target.closest("input, textarea, [contenteditable='true']")) return;
    event.preventDefault();
    input.focus();
  });
}

for (const button of document.querySelectorAll(".btn-copy")) {
  button.addEventListener("click", async () => {
    const text = button.getAttribute("data-prompt") || "";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    const previous = button.textContent;
    button.textContent = "已复制";
    button.dataset.copied = "true";
    window.setTimeout(() => {
      button.textContent = previous;
      delete button.dataset.copied;
    }, 1600);
  });
}
