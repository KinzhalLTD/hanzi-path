import subprocess, os, warnings; warnings.filterwarnings('ignore')
from lines import L
from zh import say
os.makedirs('lines',exist_ok=True)
for k,(lang,v,sp,t) in L.items():
    out=f'lines/{k}.wav'
    if lang=='zh': say(t,v,out,sp)
    else: subprocess.run(['python','-m','piper','-m','m/ar_JO-kareem-medium.onnx','--length-scale',str(round(1/sp,3)),'--sentence-silence','0.1','-f',out],input=t.encode(),check=True,capture_output=True)
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',out]))
    print(f'{k:12} {d:5.2f}')
