"""Local Amharic and Afaan Oromoo text-to-speech for Bloom Cycle.

Uses Meta's MMS-TTS models (facebook/mms-tts-amh and facebook/mms-tts-orm) through
the transformers library. Runs on this machine only: no text leaves it, nothing is
stored or logged.

First start downloads the two models (a few hundred MB, once). See tts/README.md.
"""
import io
import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import numpy as np
import torch
from scipy.io import wavfile
import uroman
from transformers import AutoTokenizer, VitsModel

MODELS = {"am": "facebook/mms-tts-amh", "om": "facebook/mms-tts-orm"}
loaded = {}
romanizer = uroman.Uroman()


def load(lang):
    if lang not in loaded:
        name = MODELS[lang]
        loaded[lang] = (AutoTokenizer.from_pretrained(name), VitsModel.from_pretrained(name).eval())
    return loaded[lang]


def speak(lang, text):
    tok, model = load(lang)
    if lang == "am":  # the Amharic model reads romanized text, not Ge'ez letters
        text = romanizer.romanize_string(text)
    inputs = tok(text, return_tensors="pt")
    if inputs["input_ids"].shape[-1] == 0:
        raise ValueError("no speakable text")
    with torch.no_grad():
        wave = model(**inputs).waveform[0].numpy()
    pcm = (np.clip(wave, -1, 1) * 32767).astype(np.int16)
    buf = io.BytesIO()
    wavfile.write(buf, model.config.sampling_rate, pcm)
    return buf.getvalue()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):  # never log requests (they contain her words)
        pass

    def _send(self, code, data, ctype="application/json"):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == "/health":
            self._send(200, json.dumps({"langs": list(MODELS)}).encode())
        else:
            self._send(404, b"{}")

    def do_POST(self):
        if self.path != "/speak":
            return self._send(404, b"{}")
        try:
            n = int(self.headers.get("Content-Length", "0"))
            req = json.loads(self.rfile.read(n))
            lang, text = req["lang"], str(req["text"])[:700]
            if lang not in MODELS:
                raise ValueError("language")
            self._send(200, speak(lang, text), "audio/wav")
        except Exception:
            self._send(400, b'{"error":"could not speak"}')


if __name__ == "__main__":
    print("Loading speech models (first run downloads them)...", flush=True)
    ready = []
    for code in list(MODELS):
        try:
            load(code)
            ready.append(code)
        except Exception as err:  # one language failing must not stop the other
            print(f"Could not load {code}: {type(err).__name__}. It will be unavailable.", flush=True)
            del MODELS[code]
    print(f"Speech service ready on http://127.0.0.1:5005 (languages: {', '.join(ready) or 'none'})", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 5005), Handler).serve_forever()
