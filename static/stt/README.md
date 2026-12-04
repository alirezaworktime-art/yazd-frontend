# static/stt — voice to text files (stt1, 2026-12-04)

The page's voice-to-text (every note box, `src/app/scripts/ui/stt1-voice-to-text.js`) runs **on the device itself**: the
browser downloads these two files once, from the clinic's own server (`/stt/…`), and turns speech into Persian text locally.
No voice ever leaves the device; nothing is stored on the server.

| served at | from | licence |
|---|---|---|
| `/stt/vosk-0.0.8.js` | npm `vosk-browser@0.0.8` `dist/vosk.js`, unchanged (npm integrity `sha512-df9MuChirUGKxP/+4k8tBV6hJOic8IRdJXv64+ET0Ue5CddOzLZINiHOWCka765gBzHJWNtQKgaYakS0FXZIJA==`) | Apache-2.0 (vosk-browser, Vosk, Kaldi) |
| `/stt/fa-0.42.tar.gz` | `vosk-model-small-fa-0.42.zip` from https://alphacephei.com/vosk/models (zip sha256 `977cb5faa538f3a835ccfd35f5f6d8284b5c450b89c700b9bd4736b66536ad46`), repacked as tar.gz of the folder `fa/` without its `test/` folder; kept here as `.part00`, `.part01` (GitHub: files under 50 MB) | Apache-2.0 |

`MANIFEST` = sha256 of each served file. The deploy (`impyar-backend/ops/iran-server/stt-install.sh`) joins the parts,
checks every sha256 and only then replaces `<app>/stt` on the server; `server.mjs` serves exactly that folder.
A new model or engine version gets a **new file name** (the browser keeps files by name).
