const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    primaryNav.classList.toggle("is-open", !expanded);
  });

  primaryNav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      menuToggle.setAttribute("aria-expanded", "false");
      primaryNav.classList.remove("is-open");
    }
  });
}

document.querySelectorAll("[data-year]").forEach((year) => {
  year.textContent = String(new Date().getFullYear());
});

document.querySelectorAll("[data-mailto-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;

    const name = new FormData(form).get("name")?.toString().trim() ?? "";
    const email = new FormData(form).get("email")?.toString().trim() ?? "";
    const subject = encodeURIComponent("Ishantra studio updates");
    const body = encodeURIComponent(
      `Please add me to the Ishantra studio update list.\n\nName: ${name || "Not provided"}\nEmail: ${email}`,
    );
    const status = form.querySelector(".form-status");

    if (status) {
      status.textContent = "Your email app should open with a ready-to-send message. You’ll be added after you send it.";
    }
    window.location.href = `mailto:contact@ishantara.com?subject=${subject}&body=${body}`;
  });
});
