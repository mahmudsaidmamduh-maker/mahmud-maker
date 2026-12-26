"""Upscale video dengan Real-ESRGAN (realesr-general-x4v3, ONNX) -> 1440x2560.
Guna: python3 -I tools/esrgan-video.py <model.onnx> <in.mp4> <mula_s> <tempoh_s> <out.mp4> [threads]"""
import onnxruntime as ort, numpy as np, subprocess, sys
model, src, ss, t, out = sys.argv[1:6]; th = int(sys.argv[6]) if len(sys.argv) > 6 else 4
o = ort.SessionOptions(); o.intra_op_num_threads = th
s = ort.InferenceSession(model, o)
W, H = 484, 860
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', ss, '-t', t, '-i', src, '-vf', 'fps=30',
                        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W*4}x{H*4}',
                        '-r', '30', '-i', '-', '-vf', 'scale=1440:2560:flags=lanczos,eq=contrast=1.05:saturation=1.1',
                        '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
n = 0
while True:
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    x = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32) / 255
    y = s.run(None, {'input': x.transpose(2, 0, 1)[None]})[0][0]
    enc.stdin.write((np.clip(y, 0, 1).transpose(1, 2, 0) * 255 + 0.5).astype(np.uint8).tobytes())
    n += 1
    if n % 30 == 0: print(n, flush=True)
enc.stdin.close(); enc.wait(); print('SIAP', n, flush=True)
