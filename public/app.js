const $ = (id) => document.getElementById(id);

const headerForm = $("headerForm");
const previewOut = $("previewOut");
const previewError = $("previewError");
const toggleLicenseBtn = $("toggleLicenseBtn");
const licenseKeyInput = $("licenseKeyInput");

function show(el, on) {
  el.classList.toggle("hidden", !on);
}

function setError(el, msg) {
  if (!msg) {
    show(el, false);
    el.textContent = "";
    return;
  }
  el.textContent = msg;
  show(el, true);
}

headerForm.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  setError(previewError, "");
  show(previewOut, false);

  try {
    const res = await fetch("/api/send", {
      method: "POST",
      // Let the browser set multipart/form-data + boundary (for file upload)
      body: new FormData(headerForm)
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Send failed (${res.status}). ${text}`.slice(0, 600));
    }

    const data = await res.json();
    previewOut.textContent = JSON.stringify(data, null, 2);
    show(previewOut, true);
  } catch (e) {
    setError(previewError, e?.message || String(e));
  }
});

toggleLicenseBtn?.addEventListener("click", () => {
  if (!licenseKeyInput) return;
  const isPassword = licenseKeyInput.type === "password";
  licenseKeyInput.type = isPassword ? "text" : "password";
  toggleLicenseBtn.textContent = isPassword ? "Hide" : "Show";
});

