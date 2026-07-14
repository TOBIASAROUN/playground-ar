# Playground AR (WebAR Verze) – Průvodce a Nastavení

Tento adresář obsahuje kompletní kód pro **Webovou AR aplikaci**, která funguje na telefonech a tabletech **iOS (Safari)** a **Android (Chrome)** bez nutnosti cokoli instalovat z obchodů s aplikacemi a bez potřeby vlastnit počítač Mac k sestavení aplikace.

Aplikace využívá standard **WebXR** a nativní prohlížeče rozšířené reality:
*   **iOS:** Apple AR Quick Look (nativní 3D zobrazení v iOS přes systémový ARKit).
*   **Android:** Google Scene Viewer (nativní systémové zobrazení přes ARCore).

---

## 🚀 Jak aplikaci spustit lokálně (Pro testování)

Z důvodu zabezpečení prohlížečů (CORS politiky) nelze soubory `.html` a 3D modely otevírat pouhým poklepáním na soubor v počítači (hlásilo by to chybu načítání modelu). Stránka musí běžet na lokálním webovém serveru.

Můžete použít jakýkoli jednoduchý server:

### Možnost A: Přes Node.js / NPM (Pokud máte nainstalováno)
V příkazovém řádku v tomto adresáři spusťte:
```bash
npx http-server
```
Poté v prohlížeči otevřete zobrazenou adresu (např. `http://localhost:8080`).

### Možnost B: Přes Python (Součást většiny systémů)
V příkazovém řádku v tomto adresáři spusťte:
```bash
python -m http.server 8080
```
Poté otevřete `http://localhost:8080` v prohlížeči.

---

## 🌐 Jak aplikaci nahrát na internet (Zdarma a za 5 minut)

Aby montážníci na staveništi mohli aplikaci používat, stačí tyto soubory nahrát na jakýkoli webový hosting podporující HTTPS (HTTPS je pro spuštění kamery a AR povinné).

### Nejjednodušší cesta: GitHub Pages (Zdarma)
1.  Vytvořte si bezplatný účet na [GitHubu](https://github.com).
2.  Vytvořte nový repozitář (např. `playground-ar`).
3.  Nahrajte do něj všechny soubory z tohoto adresáře (`index.html`, `style.css`, `app.js` a složku `models/`).
4.  Přejděte do nastavení repozitáře (*Settings -> Pages*).
5.  V sekci *Build and deployment* zvolte jako zdroj větev `main` (nebo `master`) a klikněte na *Save*.
6.  Během minuty bude vaše aplikace dostupná na adrese `https://vase-jmeno.github.io/playground-ar/`. Tento odkaz (nebo vygenerovaný QR kód) otevřou montážníci v telefonu.

---

## 📦 Příprava 3D modelů z vašeho SketchUpu

Aplikace vyžaduje pro každý projekt dva formáty:
*   **`.glb`** pro Android zařízení.
*   **`.usdz`** pro iOS (Apple) zařízení.

### Krok 1: Export do GLB ze SketchUpu
1.  Ve SketchUpu si model hřiště rozdělte a uložte třikrát (pro podporu vrstev):
    *   **Kompletní model**
    *   **Pouze EPDM kresba** (ploché 2D obrazce)
    *   **Pouze konstrukce** (sloupy, patky)
2.  Každý z nich vyexportujte jako **`.glb`** nebo **`.gltf`**. 
    *   *Poznámka:* Novější verze SketchUpu mají export do glTF přímo v sobě (*File -> Export -> 3D Model -> glTF*). Ponechte měřítko v metrech.

### Krok 2: Převod GLB do USDZ (pro Apple iOS)
Pro zobrazení na iPhonech je nutné soubory převést do formátu `.usdz`.
*   **Online převodník zdarma:** Použijte bezplatný online nástroj jako [Aspose GLB to USDZ](https://products.aspose.app/3d/conversion/glb-to-usdz) nebo [Needle Tools USDZ Converter](https://usdz.needle.tools/).
*   **Apple Reality Converter (Pokud máte Mac):** Bezplatný oficiální nástroj od Applu pro drag-and-drop převod 3D modelů do USDZ.

### Krok 3: Umístění do složky `models/`
Vytvořte ve složce projektu složku `models/` a uložte do ní soubory s těmito názvy (pro demo projekty):
*   `playground_a_full.glb` a `playground_a_full.usdz` (Kompletní verze hřiště A)
*   `playground_a_epdm.glb` a `playground_a_epdm.usdz` (Pouze EPDM hřiště A)
*   `playground_a_structure.glb` a `playground_a_structure.usdz` (Pouze konstrukce hřiště A)

---

## 🛠️ Funkce pro testování: Nahrání vlastních souborů přímo v mobilu
Abyste nemuseli pokaždé modely nahrávat na server, přidal jsem do výběru projektů možnost **"Vlastní projekt"**.
1.  Uživatel v telefonu vybere v menu "Vlastní projekt".
2.  Zobrazí se tlačítka pro nahrání souborů.
3.  Uživatel klikne, vybere z paměti telefonu svůj vyexportovaný `.glb` nebo `.usdz` soubor.
4.  Tento soubor se okamžitě nahraje do 3D náhledu a je připraven ke spuštění v AR v měřítku 1:1. Skvělé pro okamžité otestování nového návrhu přímo na stavbě.
