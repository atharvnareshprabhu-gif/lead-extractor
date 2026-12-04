async function getActiveTabData() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return null;

  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const text = document.body ? document.body.innerText : "";
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
      const matches = text.match(emailRegex) || [];
      const uniqueEmails = [...new Set(matches.map((e) => e.toLowerCase()))];

      const cleanLines = text
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 25);

      const snippet = cleanLines.slice(0, 5).join(" | ").slice(0, 350);

      return {
        title: document.title || "",
        url: location.href,
        emails: uniqueEmails,
        snippet
      };
    }
  });

  return result;
}

function renderData(data) {
  const emailsEl = document.getElementById("emails");
  const contextEl = document.getElementById("context");

  if (!data) {
    emailsEl.textContent = "Could not read this tab.";
    contextEl.textContent = "";
    return;
  }

  if (data.emails.length === 0) {
    emailsEl.textContent = "No visible email found on this page.";
  } else {
    emailsEl.innerHTML = "";
    data.emails.forEach((email) => {
      const row = document.createElement("div");
      row.className = "email-row";

      const span = document.createElement("span");
      span.textContent = email;

      const btn = document.createElement("button");
      btn.textContent = "Copy";
      btn.addEventListener("click", async () => {
        await navigator.clipboard.writeText(email);
        btn.textContent = "Copied";
        setTimeout(() => (btn.textContent = "Copy"), 1200);
      });

      row.appendChild(span);
      row.appendChild(btn);
      emailsEl.appendChild(row);
    });
  }

  contextEl.textContent = `Title: ${data.title}\n\nContext: ${data.snippet || "No summary text found."}`;
}

getActiveTabData().then(renderData);
