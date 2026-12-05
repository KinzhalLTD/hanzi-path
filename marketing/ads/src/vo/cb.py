import sys, time, torch, torchaudio as ta, warnings; warnings.filterwarnings('ignore')
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
m=ChatterboxMultilingualTTS.from_pretrained(device='cpu')
def gen(text, out, ref=None, lang='ar', ex=0.5, cfg=0.5):
    t=time.time(); w=m.generate(text, language_id=lang, audio_prompt_path=ref, exaggeration=ex, cfg_weight=cfg); ta.save(out, w, m.sr); print(out, round(time.time()-t,1),'s', flush=True)
if __name__=='__main__':
    gen('أنتَ تتكلّمُ الصينيةَ… ولا تعرف!', 'cb_test.wav')
