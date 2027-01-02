# Open Russian Course + Lupa

A free, open-source Russian course that runs in the browser, and a small browser extension (**Lupa**) that translates and explains words on any page.

> **Languages:** the website opens in **English**, with Portuguese (Brazil) one tap away. The 500 Adventure lessons and the Lupa extension are **still in Portuguese**. With your own AI connected, the ES button translates the screen.

## What is new (Lupa 1.16.1 and the website)

- **Colours in any sentence:** each word you wrote takes the colour of its Russian partner. A solid line is a match by meaning; a dashed line is a guess by position and can be wrong.
- **Your own translator key (optional):** there is now a field for a Gemini, DeepL or Microsoft key. No key is included. Without one, Lupa keeps using Google Translate.
- **Translation memory:** every translation is saved in your browser, and the ones you approve or correct come first next time. It starts empty.
- **Better Russian:** more natural slang and expressions, commas, « », — and ё.
- **Website:** the Rules page now has 56 rules in 9 topics, with search.

## What is inside

| Folder | What it is |
|---|---|
| `docs/` | The course website. Plain HTML, CSS, JavaScript and JSON. No build step, no server, no account. |
| `extension/` | Lupa, a Chrome / Brave / Edge extension you load from this folder. |

**The website has:**

- 500 short "Adventure" lessons, A0 to B2, set as scenes in Saint Petersburg (dialogue, explanation, listening, quiz, conversation, writing task).
- A few longer course lessons, a study plan up to B1, a level test and a grammar guide with 56 rules by topic.
- Flashcards with spaced repetition, exercises with answers, 10 ready-made activities.
- "My words": everything you save from the lessons or from Lupa.

## Try it

- **Online (after GitHub Pages is on):** `https://l-henriq.github.io/open-russian-course/`
- **On your computer:** download this repository, then run `python3 -m http.server -d docs` and open `http://localhost:8000`. (Opening `index.html` straight from disk does not work, because the browser will not load the lesson files.)

### Put your own copy online (free)

1. Fork this repository.
2. In your fork: **Settings → Pages → Build and deployment → Deploy from a branch**, pick `main` and the `/docs` folder, then **Save**.
3. After a minute or two the address shows at the top of that page.

## Connect your own AI (optional)

**No key or account of anyone's is included.** Lessons, cards, quizzes and audio work without AI. Explanations, free conversation, writing correction, new activities and screen translation need one. Open **⚙ AI & backup** (⚙ IA e cópia) at the top of the site:

| Choice | What you need | Notes |
|---|---|---|
| **No key (copy and paste)** | Any AI chat: Claude, ChatGPT, Gemini… | The site shows the prompt, you paste it in your chat and paste the answer back. Free with a free chat account. Screen translation is not available this way. |
| **Anthropic (Claude)** | An API key from `console.anthropic.com` | Press *Load models* and pick one. |
| **OpenAI (ChatGPT)** | An API key from `platform.openai.com` | Same. |
| **Google (Gemini)** | An API key from `aistudio.google.com` | Same. |
| **Other (OpenAI-compatible)** | A base URL, e.g. Ollama `http://localhost:11434/v1`, LM Studio, OpenRouter | The server must allow requests from the site's address (CORS). For Ollama, set `OLLAMA_ORIGINS` to that address. |

An API key is **not** the same as a Claude or ChatGPT subscription: API use is billed separately.

**About your key:** it is kept in your browser and sent only to the provider you picked. It is never part of this repository. Any page on the same web address can read what the browser stores for it (on GitHub Pages, that means every page of the same account), so use a key with a low spending limit and do not type it on a shared computer. Untick *Remember the key* to keep it only until you close the tab.

### Or run it inside your own Claude

The page also works as a Claude artifact, where Claude itself answers and no key is needed (it uses your plan's limits) and progress is saved to your account. Give Claude the `docs/` folder and ask:

> Publish this folder as a private artifact with `index.html` as the page, keeping the other files next to it, and declare the capabilities db, user, sample, dictation and tts. Do not change the code.

## Your progress

Saved in your browser, on your device. Clearing site data erases it. Use **Download backup** and **Restore backup** in *AI & backup* to keep a copy or move to another device. The backup never contains your API key.

## Lupa, the browser extension

Select a word or sentence on any page: Russian, English and Spanish are translated into Portuguese and explained; Portuguese is translated into Russian, English or Spanish. It can also show a translation while you type, and it colours each of your words to match the Russian. Its popup is available in PT / EN / ES; the explanation card is in Portuguese.

### Install

1. Download this repository (**Code → Download ZIP**) and unzip it somewhere permanent.
2. Open `chrome://extensions` (or `brave://extensions`, `edge://extensions`).
3. Turn on **Developer mode**.
4. **Load unpacked** → choose the `extension` folder.
5. Reload (F5) tabs that were already open.

To send saved words to the site: open **Minhas palavras** on the site and press **Trazer da Lupa**. This works on `claude.ai`, any `github.io` page and `localhost`. On another address, use *Copiar para o site* in the extension and paste.

### Your own translator key (optional)

Open the Lupa icon → **Ajustes: tradutores e memória** (settings, in Portuguese), paste a key in its field, press **Salvar**, then **Testar**.

| Service | Key from | Notes |
|---|---|---|
| **Gemini** | `aistudio.google.com/apikey` | Free tier. Google may use the text sent on it to improve its products. |
| **DeepL** | `deepl.com/pro-api` | Check its current free allowance before you sign up. |
| **Microsoft Translator** | `azure.microsoft.com/free` | Free monthly allowance; sign-up may ask for a credit card. |

Lupa tries the services you added, in the order you choose, and falls back to Google. Your key stays in your browser and is sent only to its own service. **It is never part of this repository.** While you type, your key is used too, unless you untick *Usar também enquanto digito*.

### Translation memory

Every translation is saved in your browser, including what you translate while typing. **Boa, lembrar** and **Corrigir** decide what comes back first; the automatic copies are used only when no translator answers. On the settings page you can delete entries, download a copy or bring one back.

### Update without reinstalling

Do not download or add it again. Inside the `extension` folder:

- **Windows:** double-click `update.bat`.
- **Automatic on Windows:** double-click `update-auto-on.bat` once. It checks each time you sign in. `update-auto-off.bat` undoes it.
- **macOS / Linux:** `sh update.sh`.

The script copies the newest files from this repository into your folder. Lupa notices within a minute and reloads itself; you only press F5 on tabs that were already open. Your saved words stay, because the folder stays the same. (An extension loaded from a folder cannot download its own update, which is why the script is needed.)

Forked the project? Change `REPO=` at the top of `update.bat` and `update.sh`. Keep in mind that updating installs whatever is in that repository, so point it only at one you trust.

### Privacy

- The selected text goes to **Google Translate**, or to the services whose key you added, and single words to **Wiktionary**. With writing help on, what you type in text boxes (except password and e-mail fields) is also sent to be translated.
- **Corrigir** asks every service you added, plus Google, for another version of that sentence.
- With a Gemini key, some translations you approved or corrected are sent along as examples.
- **Urban Dictionary** is contacted only when you press its button.
- Saved words, the translation memory and your keys stay in your browser.
- The website loads fonts from Google Fonts, and video links open YouTube.
- The sound buttons use the Russian voice of your device. **If it has none, the website plays one from Google Translate, so the text you play is sent to Google.** That voice address is unofficial too and may stop working.
- The Google Translate address used is a free, unofficial one with no guarantee; it may refuse requests for a while.

## Please know before you rely on it

- **The lessons and explanations were written by AI** and have not been reviewed by a teacher or a native speaker.
- **Stress marks in the lessons were not checked against a dictionary.**
- **Some lessons contain slang and swearing**, taught so you can recognise it.
- Machine translation and AI answers can be wrong.
- The update scripts have not been run on a real Windows or macOS machine yet, and the extension's self-reload has only been tested with a simulated browser. The AI and translator connections were tested with simulated answers, not with real keys.

## License

[MIT](LICENSE). Linked videos and external services belong to their owners.
