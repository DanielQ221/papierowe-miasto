import onnx,sys
p=sys.argv[1]; m=onnx.load(p); d={'model_type':'vits','comment':'piper','language':'Polish','voice':'pl','has_espeak':'1','n_speakers':'1','sample_rate':'16000'}
have={q.key for q in m.metadata_props}; print(have)
for k,v in d.items():
    if k not in have: q=m.metadata_props.add(); q.key=k; q.value=v
onnx.save(m,p)
