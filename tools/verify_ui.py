"""UI 验收：多视口 + 多状态截图。用法: python tools/verify_ui.py <dir> <outdir>"""
import sys, http.server, socketserver, threading, functools, subprocess, pathlib, shutil

CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'

INJECT = """
<script>
(function(){
  var mode = new URLSearchParams(location.search).get('demo');
  if(!mode) return;
  function c(sel){ var e=document.querySelector(sel); if(!e) return false; e.click(); return true; }
  var STEPS = {
    retention: [[900,'#real-uninstall'],[1600,'#dialog-layer [data-id="leave"]']],
    progress:  [[900,'#real-uninstall'],[1600,'#dialog-layer [data-id="leave"]'],
                [2300,'#dialog-layer [data-id="next"]']],
    spam:      [[1000,'[data-fake="1"]'],[1200,'[data-fake="1"]'],[1400,'[data-fake="1"]']]
  };
  (STEPS[mode]||[]).forEach(function(s){ setTimeout(function(){ c(s[1]); }, s[0]); });
})();
</script>
"""

def prepare(src, dst):
    if dst.exists(): shutil.rmtree(dst)
    shutil.copytree(src, dst, ignore=shutil.ignore_patterns('_verify', '_site', '.git'))
    p = dst / 'index.html'
    t = p.read_text(encoding='utf-8')
    p.write_text(t.replace('</body>', INJECT + '</body>') if '</body>' in t else t + INJECT, encoding='utf-8')

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve(root):
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(root)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]

def shot(url, out, w, h):
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars',
                    '--force-device-scale-factor=1', f'--window-size={w},{h}',
                    '--virtual-time-budget=4000', f'--screenshot={out}', url],
                   timeout=90, capture_output=True)

def main():
    src, outdir = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    outdir.mkdir(parents=True, exist_ok=True)
    tmp = outdir / '_site'
    prepare(src, tmp)
    srv, port = serve(tmp)
    base = f'http://127.0.0.1:{port}/index.html'
    for name, qs, w, h in [('desktop', '', 1326, 820), ('mobile', '', 480, 800),
                           ('dialog_ad', '?demo=ad', 1326, 820),
                           ('dialog_retention', '?demo=retention', 1326, 820),
                           ('dialog_progress', '?demo=progress', 1326, 820)]:
        f = outdir / f'{name}.png'
        shot(base + qs, f, w, h)
        print(name, f.stat().st_size if f.exists() else 'FAIL')
    srv.shutdown()

if __name__ == '__main__':
    main()
