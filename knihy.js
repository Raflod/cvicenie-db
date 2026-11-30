const formular = document.querySelector("#formular");
const zoznamKnih = document.querySelector("#zoznam-knih");
const sprava = document.querySelector("#sprava");
const chyba = document.querySelector("#chyba");

function pridajBunku(riadok, hodnota) {
  const bunka = document.createElement("td");
  bunka.textContent = hodnota ?? "";
  riadok.append(bunka);
}

async function textChyby(odpoved) {
  const text = await odpoved.text();
  return text || `Chyba servera (${odpoved.status})`;
}

let poslednaPoziadavka = 0;

async function nacitajKnihy() {
  const cisloPoziadavky = ++poslednaPoziadavka;

  const hladat = document.getElementById("hladatInput").value;
  const zoradit = document.getElementById("zoraditSelect").value;
  const smer = document.getElementById("smerSelect").value;
  const params = new URLSearchParams({ hladat, zoradit, smer });

  try {
    const odpoved = await fetch("/api/knihy?" + params.toString());
    if (!odpoved.ok) {
      throw new Error(await textChyby(odpoved));
    }

    const knihy = await odpoved.json();

    if (cisloPoziadavky !== poslednaPoziadavka) return;
    chyba.textContent = "";
    zoznamKnih.replaceChildren();

    if (!Array.isArray(knihy)) {
      throw new Error("Server vrátil neočakávaný formát údajov.");
    }

    if (knihy.length === 0) {
      const riadok = document.createElement("tr");
      const bunka = document.createElement("td");
      bunka.className = "empty";
      bunka.colSpan = 6;
      bunka.textContent = "V databáze zatiaľ nie sú žiadne knihy.";
      riadok.append(bunka);
      zoznamKnih.append(riadok);
      return;
    }

    for (const kniha of knihy) {
      const riadok = document.createElement("tr");
      pridajBunku(riadok, kniha.id);
      pridajBunku(riadok, kniha.nazov);
      pridajBunku(riadok, kniha.autor);
      pridajBunku(riadok, kniha.rok);
      pridajBunku(riadok, kniha.cena);

      const akcia = document.createElement("td");

      const tlacidla = document.createElement("div");
      tlacidla.className = "book-actions";

      const tlacidloNazov = vytvorTlacidlo("Zmeniť názov", `Zmeniť názov knihy ${kniha.nazov}`);
      tlacidloNazov.addEventListener("click", () => zmenitUdajeKnihy(kniha, "nazov"));

      const tlacidloAutor = vytvorTlacidlo("Zmeniť autora", `Zmeniť autora knihy ${kniha.nazov}`);
      tlacidloAutor.addEventListener("click", () => zmenitUdajeKnihy(kniha, "autor"));

      const tlacidloRok = vytvorTlacidlo("Zmeniť rok", `Zmeniť rok vydania knihy ${kniha.nazov}`);
      tlacidloRok.addEventListener("click", () => zmenitUdajeKnihy(kniha, "rok"));

      const tlacidloCena = vytvorTlacidlo("Zmeniť cenu o sumu", `Zmeniť cenu knihy ${kniha.nazov} o sumu z poľa Cena`);
      tlacidloCena.addEventListener("click", () => zmenitCenu(kniha.id));

      const tlacidloVymazat = document.createElement("button");
      tlacidloVymazat.type = "button";
      tlacidloVymazat.className = "delete-button";
      tlacidloVymazat.textContent = "Vymazať";
      tlacidloVymazat.setAttribute("aria-label", `Vymazať knihu ${kniha.nazov}`);
      tlacidloVymazat.addEventListener("click", () => vymazKnihu(kniha.id, kniha.nazov));

      const pozicatBtn = document.createElement("button");
      pozicatBtn.type = "button";
      pozicatBtn.className = "edit-button";
      pozicatBtn.textContent = "Požičať";
      pozicatBtn.setAttribute("aria-label", `Požičať knihu ${kniha.nazov}`);
      pozicatBtn.onclick = () => {
        fetch("/api/vypozicky", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kniha_id: kniha.id })
        })
          .then(async res => {
            const msg = await res.text();
            alert(msg);
            if (res.ok) nacitajKnihy();
          })
          .catch(() => alert("Server nie je dostupný."));
      };

      tlacidla.append(pozicatBtn, tlacidloNazov, tlacidloAutor, tlacidloRok, tlacidloCena, tlacidloVymazat);
      akcia.append(tlacidla);
      riadok.append(akcia);
      zoznamKnih.append(riadok);
    }
  } catch (error) {
    if (cisloPoziadavky !== poslednaPoziadavka) return;
    zoznamKnih.replaceChildren();
    chyba.textContent = `Knihy sa nepodarilo načítať: ${error.message}`;
    const riadok = document.createElement("tr");
    const bunka = document.createElement("td");
    bunka.className = "empty";
    bunka.colSpan = 6;
    bunka.textContent = "Skontrolujte, či je spustený server a databáza.";
    riadok.append(bunka);
    zoznamKnih.append(riadok);
  }
}

async function vymazKnihu(id, nazov) {
  if (!window.confirm(`Naozaj chcete vymazať knihu „${nazov}“?`)) {
    return;
  }

  chyba.textContent = "";
  try {
    const odpoved = await fetch(`/api/knihy/${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
    if (!odpoved.ok) {
      throw new Error(await textChyby(odpoved));
    }
    await nacitajKnihy();
  } catch (error) {
    chyba.textContent = `Knihu sa nepodarilo vymazať: ${error.message}`;
  }
}

function vytvorTlacidlo(text, popis) {
  const tlacidlo = document.createElement("button");
  tlacidlo.type = "button";
  tlacidlo.className = "edit-button";
  tlacidlo.textContent = text;
  tlacidlo.setAttribute("aria-label", popis);
  return tlacidlo;
}

async function zmenitUdajeKnihy(kniha, pole) {
  const popisy = {
    nazov: "nový názov",
    autor: "nového autora",
    rok: "nový rok vydania"
  };
  const vstup = prompt(`Zadaj ${popisy[pole]} pre knihu "${kniha.nazov}"`, kniha[pole]);

  if (vstup === null) {
    return;
  }

  const hodnota = vstup.trim();
  if (!hodnota) {
    alert("Hodnota nesmie byť prázdna.");
    return;
  }
  if (pole === "rok" && !Number.isInteger(Number(hodnota))) {
    alert("Rok musí byť celé číslo.");
    return;
  }

  const udaje = {
    nazov: kniha.nazov,
    autor: kniha.autor,
    rok: Number(kniha.rok)
  };
  udaje[pole] = pole === "rok" ? Number(hodnota) : hodnota;

  chyba.textContent = "";
  try {
    const odpoved = await fetch(`/api/knihy/${encodeURIComponent(kniha.id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(udaje)
    });

    if (!odpoved.ok) {
      throw new Error(await textChyby(odpoved));
    }

    await nacitajKnihy();
  } catch (error) {
    chyba.textContent = `Údaje knihy sa nepodarilo zmeniť: ${error.message}`;
  }
}

async function zmenitCenu(id) {
  const cenaInput = document.getElementById("cena");
  const cenaText = cenaInput.value.trim().replace(",", ".");

  if (cenaText === "") {
    alert("Do poľa Cena (€) zadajte sumu, o ktorú sa má cena zmeniť (napr. 2 alebo -2).");
    cenaInput.focus();
    return;
  }

  const zmena = Number(cenaText);
  if (!Number.isFinite(zmena)) {
    alert("Suma musí byť číslo.");
    return;
  }

  chyba.textContent = "";
  try {
    const odpoved = await fetch(`/api/knihy/${encodeURIComponent(id)}/cena`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cena: zmena })
    });

    if (!odpoved.ok) {
      throw new Error(await textChyby(odpoved));
    }

    cenaInput.value = "";
    await nacitajKnihy();
  } catch (error) {
    chyba.textContent = `Cenu sa nepodarilo zmeniť: ${error.message}`;
  }
}

formular.addEventListener("submit", async udalost => {
  udalost.preventDefault();
  sprava.textContent = "";
  chyba.textContent = "";

  const data = new FormData(formular);
  const kniha = {
    nazov: String(data.get("nazov")).trim(),
    autor: String(data.get("autor")).trim(),
    rok: Number(data.get("rok")),
    cena: Number(data.get("cena"))
  };

  if (!kniha.nazov || !kniha.autor || !Number.isInteger(kniha.rok)
    || !Number.isFinite(kniha.cena) || kniha.cena < 0) {
    chyba.textContent = "Vyplňte správne všetky polia.";
    return;
  }

  const odoslat = formular.querySelector('button[type="submit"]');
  odoslat.disabled = true;

  try {
    const odpoved = await fetch("/api/knihy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(kniha)
    });
    if (!odpoved.ok) {
      throw new Error(await textChyby(odpoved));
    }

    formular.reset();
    sprava.textContent = "Kniha bola pridaná.";
    await nacitajKnihy();
  } catch (error) {
    chyba.textContent = `Knihu sa nepodarilo pridať: ${error.message}`;
  } finally {
    odoslat.disabled = false;
  }
});

document.getElementById("hladatInput").addEventListener("input", nacitajKnihy);
document.getElementById("zoraditSelect").addEventListener("change", nacitajKnihy);
document.getElementById("smerSelect").addEventListener("change", nacitajKnihy);

document.getElementById("resetFilterBtn").addEventListener("click", () => {
  document.getElementById("hladatInput").value = "";
  document.getElementById("zoraditSelect").value = "id";
  document.getElementById("smerSelect").value = "ASC";
  nacitajKnihy();
});

function zobrazPrihlaseneho() {
  const info = document.getElementById("prihlasenyInfo");

  fetch("/api/me")
    .then(res => res.ok ? res.json() : null)
    .then(data => {
      if (data && data.prihlaseny) {
        info.textContent = `Prihlásený používateľ: ${data.pouzivatel.meno} (${data.pouzivatel.email})`;
      } else {
        info.textContent = "Nie ste prihlásený. ";
        const odkaz = document.createElement("a");
        odkaz.href = "prihlasenie.html";
        odkaz.textContent = "Prihlásiť sa";
        info.append(odkaz);
      }
    })
    .catch(() => {
      info.textContent = "";
    });
}

zobrazPrihlaseneho();
nacitajKnihy();