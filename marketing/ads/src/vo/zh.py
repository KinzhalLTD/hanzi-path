import sys, soundfile as sf, warnings; warnings.filterwarnings('ignore')
from kokoro_onnx import Kokoro
from misaki import zh
D='__ROOT__/vo/m/'
k=Kokoro(D+'kokoro-v1.1-zh.onnx', D+'voices-v1.1-zh.bin', vocab_config=D+'config.json')
g=zh.ZHG2P(version='1.1')
def say(text, voice, out, speed=1.0):
    ph,_=g(text); a,sr=k.create(ph, voice=voice, speed=speed, is_phonemes=True); sf.write(out,a,sr); return ph
if __name__=='__main__':
    for v in sys.argv[2:]: print(v, say(sys.argv[1], v, f'zh_{v}.wav'))
