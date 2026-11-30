const infoEl = document.getElementById("vystupInfo");
const theadEl = document.getElementById("vystupHead");
const tbodyEl = document.getElementById("vystupBody");

async function nacitajVystup(typ, nazovZostavy) {
  localStorage.setItem("poslednyVystup", JSON.stringify({ typ, nazovZostavy }));

  theadEl.innerHTML = "";
  tbodyEl.innerHTML = "";

  let odpoved;
  try {
    odpoved = await fetch("/api/vystupy/" + typ);
  } catch (error) {
    infoEl.textContent = "Server nie je dostupný.";
    return;
  }

  if (!odpoved.ok) {
    const chyba = await odpoved.text();
    infoEl.textContent = chyba;
    return;
  }

  const data = await odpoved.json();
  infoEl.textContent = `Zostava: ${nazovZostavy} | Počet záznamov: ${data.length}`;

  if (data.length === 0) return;

  const stlpce = Object.keys(data[0]);
  const jeMojeVypozicky = typ === "moje-vypozicky";

  const trHead = document.createElement("tr");
  stlpce.forEach(stlpec => {
    const th = document.createElement("th");
    th.textContent = stlpec;
    trHead.appendChild(th);
  });
  if (jeMojeVypozicky) {
    const th = document.createElement("th");
    th.textContent = "akcia";
    trHead.appendChild(th);
  }
  theadEl.appendChild(trHead);

  data.forEach(riadok => {
    const tr = document.createElement("tr");
    stlpce.forEach(stlpec => {
      const td = document.createElement("td");
      td.textContent = riadok[stlpec] === null ? "NULL" : riadok[stlpec];
      tr.appendChild(td);
    });

    if (jeMojeVypozicky) {
      const td = document.createElement("td");
      if (!riadok.vratena) {
        const vratitBtn = document.createElement("button");
        vratitBtn.type = "button";
        vratitBtn.textContent = "Vrátiť";
        vratitBtn.onclick = async () => {
          const res = await fetch(`/api/vypozicky/${riadok.vypozicka_id}/vratit`, { method: "PATCH" });
          alert(await res.text());
          nacitajVystup(typ, nazovZostavy);
        };
        td.appendChild(vratitBtn);
      } else {
        td.textContent = "vrátená";
      }
      tr.appendChild(td);
    }

    tbodyEl.appendChild(tr);
  });
}

document.querySelectorAll("#vystupyTlacidla button").forEach(btn => {
  btn.addEventListener("click", () => {
    nacitajVystup(btn.dataset.typ, btn.textContent);
  });
});

document.getElementById("vymazatVrateneBtn").addEventListener("click", async () => {
  if (!confirm("Naozaj vymazať všetky vaše vrátené výpožičky?")) return;
  const res = await fetch("/api/vypozicky/vratene", { method: "DELETE" });
  alert(await res.text());

  const ulozeny = localStorage.getItem("poslednyVystup");
  if (ulozeny) {
    const { typ, nazovZostavy } = JSON.parse(ulozeny);
    nacitajVystup(typ, nazovZostavy);
  }
});

const ulozenyVystup = localStorage.getItem("poslednyVystup");
if (ulozenyVystup) {
  const { typ, nazovZostavy } = JSON.parse(ulozenyVystup);
  nacitajVystup(typ, nazovZostavy);
}