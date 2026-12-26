# sprawdza zrozumiałość: rozpoznaje mowę w losowych kwestiach i porównuje z tekstem
import json,re,sys,subprocess,random,numpy as np,sherpa_onnx,difflib
R=__import__('os').environ.get('GRA','../..')+'/'; M=__import__('os').environ.get('ROB','/tmp')+'/asr/sherpa-onnx-whisper-base/base-'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+'encoder.int8.onnx',decoder=M+'decoder.int8.onnx',tokens=M+'tokens.txt',language='pl',task='transcribe',num_threads=2)
G=json.loads(open(R+'glosy/spis.js').read().split('window.GLOSY = ')[1].rstrip().rstrip(';')); cz,ile=int(sys.argv[1]),int(sys.argv[2]); random.seed(5)
def wav(f):
    b=subprocess.run(['ffmpeg','-v','quiet','-i',f,'-f','s16le','-ac','1','-ar','16000','-'],capture_output=True).stdout; return np.frombuffer(b,np.int16).astype(np.float32)/32768
no=lambda t:re.sub(r'[^a-ząćęłńóśźż0-9 ]','',t.lower()).split()
W=[]
for i in ([34,41,48],[55,62,69])[cz]:
    A=wav(R+f'glosy/g/{i}.mp3'); L=[x for k in G['v'][i]['k'].values() for x in k if len(x[2])>14]; S=[]
    for a,d,t in random.sample(L,min(8,len(L))):
        s=rec.create_stream(); s.accept_waveform(16000,np.concatenate([np.zeros(3200,np.float32),A[int((a-.03)*16000):int((a+d+.08)*16000)],np.zeros(4800,np.float32)])); rec.decode_stream(s); h=s.result.text; S.append((difflib.SequenceMatcher(None,' '.join(no(t)),' '.join(no(h))).ratio(),t,h.strip()))
    W.append((sum(x[0] for x in S)/len(S),i,G['v'][i]['p']+G['v'][i]['w']+(G['v'][i].get('r') or ''),min(S)))
W.sort(); print('średnio',round(sum(w[0] for w in W)/len(W),3)); [print(round(w[0],2),w[1],w[2],w[3]) for w in W[:7]]
