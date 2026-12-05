"""Batch Kokoro TTS for the course videos. Free, local (kokoro-onnx).
usage: tts.py jobs.json   jobs = {"voice","speed","items":[{"text","out"}]}; prints {"out": seconds} JSON."""
import sys, json, os
import kokoro_onnx, soundfile as sf
home = os.path.expanduser('~/.cache/hyperframes/tts')
model = kokoro_onnx.Kokoro(os.path.join(home, 'models', 'kokoro-v1.0.onnx'), os.path.join(home, 'voices', 'voices-v1.0.bin'))
jobs = json.load(open(sys.argv[1]))
res = {}
for it in jobs['items']:
    if not os.path.exists(it['out']):
        samples, sr = model.create(it['text'], voice=jobs['voice'], speed=jobs['speed'], lang='en-us')
        sf.write(it['out'], samples, sr)
    info = sf.info(it['out'])
    res[it['out']] = info.frames / info.samplerate
print(json.dumps(res))
