function inicializujStav() {
  const ulozenaTema = localStorage.getItem("tema");
  if (ulozenaTema === "dark") {
    document.body.classList.add("dark-mode");
  }

  const temaBtn = document.getElementById("temaBtn");
  if (temaBtn) {
    const nastavTextTemy = () => {
      const jeTmavy = document.body.classList.contains("dark-mode");
      temaBtn.textContent = jeTmavy ? "☀️ Svetlý režim" : "🌙 Tmavý režim";
    };
    nastavTextTemy();

    temaBtn.onclick = () => {
      document.body.classList.toggle("dark-mode");
      const jeTmavy = document.body.classList.contains("dark-mode");
      localStorage.setItem("tema", jeTmavy ? "dark" : "light");
      nastavTextTemy();
    };
  }

  const aktualnaStranka = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(odkaz => {
    if (odkaz.getAttribute("href") === aktualnaStranka) {
      odkaz.classList.add("active");
    }
  });

  const stavEl = document.getElementById("stavPrihlasenia");
  if (!stavEl) return;

  const prihlasenieOdkaz = document.getElementById("prihlasenieOdkaz");

  fetch("/api/me")
    .then(res => res.ok ? res.json() : null)
    .then(data => {
      stavEl.replaceChildren();

      if (data && data.prihlaseny) {
        stavEl.append("Prihlásený: ");
        const meno = document.createElement("strong");
        meno.textContent = data.pouzivatel.meno;
        stavEl.append(meno);

        if (prihlasenieOdkaz) {
          prihlasenieOdkaz.textContent = "Odhlásiť";
          prihlasenieOdkaz.href = "#";
          prihlasenieOdkaz.classList.remove("active");
          prihlasenieOdkaz.onclick = udalost => {
            udalost.preventDefault();
            fetch("/api/odhlasenie", { method: "POST" })
              .then(() => location.reload());
          };
        }
      } else {
        stavEl.textContent = "Neprihlásený";
      }
    })
    .catch(error => console.error("Stav prihlásenia sa nepodarilo zistiť:", error));
}

fetch("topbar.html")
  .then(response => {
    if (!response.ok) {
      throw new Error(`Navigáciu sa nepodarilo načítať (${response.status}).`);
    }
    return response.text();
  })
  .then(html => {
    document.body.insertAdjacentHTML("afterbegin", html);
    inicializujStav();
  })
  .catch(error => {
    console.error("Navigáciu sa nepodarilo načítať:", error);
    inicializujStav();
  });