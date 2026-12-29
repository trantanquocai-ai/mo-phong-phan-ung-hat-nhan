"""Dựng lại assets/piano/dan-piano.js. Cần ffmpeg, numpy.
npm pack @audio-samples/piano-velocity5, giải nén rồi: python3 cong-cu/dan-piano.py package/audio"""
import sys,subprocess,base64,json,os,numpy as np
N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']; out={}; tot=0
for m in range(30,91,3):
    f=f'{sys.argv[1]}/{N[m%12]}{m//12-1}v5.ogg'
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','44100','-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
    e=np.abs(a).max(1); s=max(0,int(np.argmax(e>e.max()*.04))-130); L=float(np.interp(m,[30,55,75,90],[9,8,5.5,3.6])); a=a[s:s+int(L*44100)]; k=int(1.4*44100); a[-k:]*=(np.linspace(1,0,k)**2)[:,None]
    r=np.sqrt((a[1500:13000]**2).mean()); a*=.085/r*float(np.interp(m,[30,48,66,90],[1.05,1,.95,.6])); pk=np.abs(a).max(); a*=min(1,.95/pk)
    p=f'/tmp/dan-{m}.mp3'; subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','44100','-ac','2','-i','-','-c:a','libmp3lame','-b:a','56k','-joint_stereo','1',p],input=a.astype(np.float32).tobytes(),check=True); b=open(p,'rb').read(); tot+=len(b); out[m]=base64.b64encode(b).decode(); print(m,round(r,4),round(pk,2),len(b),end=' | ')
print('\ntổng',tot)
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','piano',''); os.makedirs(R,exist_ok=True)
open(R+'dan-piano.js','w').write('/* Tiếng đàn Yamaha C5, bộ Salamander Grand Piano V3 của Alexander Holm, giấy phép CC BY 3.0. Đã cắt ngắn, cân độ lớn và nén; xem NGUON-TIENG-DAN.txt. */\nwindow.DAN_PIANO = '+json.dumps(out)+';\n')
