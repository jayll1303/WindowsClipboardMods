"""Share of pixels that differ visibly between the live page and its frozen copy."""
import glob, os
from PIL import Image, ImageChops
worst = []
for f in sorted(glob.glob('out/frozen/*.png')):
    n = os.path.basename(f); a, b = Image.open(f).convert('L'), Image.open('out/live/' + n).convert('L')
    if a.size != b.size: worst.append((100, n, a.size, b.size)); continue
    h = ImageChops.difference(a, b).histogram(); worst.append((100 * sum(h[40:]) / (a.width * a.height), n))
worst.sort(reverse=True); print(len(worst), 'panels; worst:', *['%.2f%% %s' % w[:2] for w in worst[:14]], 'median %.2f%%' % worst[len(worst) // 2][0], sep='\n')
