import sherpa_onnx, soundfile as sf, numpy as np, time, sys
D=__import__('os').environ.get('ROB','/tmp')+'/glosy/dl/'
def tts(name, onnx, tok=None, thr=1):
    d=D+name; c=sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f'{d}/{onnx}',tokens=tok or f'{d}/tokens.txt',data_dir=D+'vits-piper-pl_PL-gosia-medium/espeak-ng-data',noise_scale=.667,noise_scale_w=.8,length_scale=1),num_threads=thr))
    return sherpa_onnx.OfflineTts(c)
if __name__=='__main__':
    import pyworld as pw
    for n,o in [('vits-piper-pl_PL-gosia-medium','pl_PL-gosia-medium.onnx'),('vits-piper-pl_PL-darkman-medium','pl_PL-darkman-medium.onnx'),('vits-piper-pl_PL-mc_speech-medium','pl_PL-mc_speech-medium.onnx')]:
        t=time.time(); T=tts(n,o); t1=time.time(); a=T.generate("Dzień dobry! Uważaj, tam jedzie koparka.",sid=0,speed=1.0); x=np.array(a.samples); f0,tt=pw.dio(x.astype(float),a.sample_rate); f=f0[f0>0]
        print(n,a.sample_rate,round(len(x)/a.sample_rate,2),'s, wczyt',round(t1-t,1),'gen',round(time.time()-t1,2),'f0 med',round(np.median(f)),'szczyt',round(abs(x).max(),2)); sf.write(D+'../'+n+'.wav',x,a.sample_rate)
