# Local Amharic and Afaan Oromoo voice

Most phones and browsers have no voice for these two languages. This small service
speaks them using Meta's MMS-TTS models. It runs on the same computer as the API and
nothing is sent to any outside company, stored or logged.

```powershell
pip install torch transformers scipy numpy uroman
python tts/server.py
```

The first start downloads two models (a few hundred MB, once). Leave it running next
to the API. The app checks for it automatically: if it is not running, the speaker
button for Amharic and Afaan Oromoo uses a voice on the phone if one exists, and is
hidden otherwise.

Honest limits: the voices are machine-made and sound robotic; a native speaker should
listen before real use. Meta MMS-TTS models are licensed CC-BY-NC 4.0 (non-commercial),
so a real launch needs recordings or a licensed voice.
