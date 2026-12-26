# python3 pruebas/prueba.py carpeta_capturas. Necesita Playwright, Chrome y Node.
import sys,subprocess,threading,http.server,functools,urllib.parse as U,urllib.request as W,json,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).parent.parent;cap=pathlib.Path(sys.argv[1]);cap.mkdir(exist_ok=True)
sim=subprocess.Popen(['node',str(R/'pruebas/simulador.js')],stdout=subprocess.PIPE);sim.stdout.readline()
class M(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8790),functools.partial(M,directory=str(R)));threading.Thread(target=sv.serve_forever,daemon=True).start()
O='http://127.0.0.1:8790/';G='https://script.google.com/macros/s/prueba/exec'
def puente(r):
    try:r.fulfill(body=W.urlopen(W.Request('http://127.0.0.1:8791/',data=r.request.post_data.encode())).read().decode(),headers={'Access-Control-Allow-Origin':'*'},content_type='application/json')
    except Exception:r.abort()
try:
  with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox'])
    for nom,vp,osc in[('movil',(390,844),0),('oscuro',(390,844),1),('ancho',(1280,800),0)]:
        c=b.new_context(viewport=dict(width=vp[0],height=vp[1]),color_scheme='dark' if osc else 'light',locale='es-ES',timezone_id='Europe/Madrid');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
        c.route('https://script.google.com/**',puente);c.route('https://salvagzpr.github.io/**',lambda r:r.fulfill(path=str(R/'icono-192.png')))
        g.goto(O);assert g.locator('#con').get_attribute('open') is not None and g.locator('#apps li').count()==0
        if nom=='movil':g.screenshot(path=cap/'0-sin-enlace.png')
        g.fill('#enl',O+'#enlace='+U.quote(G+'|'+'c'*64,safe=''));g.click('#une');g.wait_for_selector('[data-app=garaje]')
        assert g.locator('#con').get_attribute('open') is None and not g.locator('#cop').is_visible();g.wait_for_timeout(300);g.screenshot(path=cap/f'1-{nom}.png')
        assert g.evaluate('document.documentElement.scrollWidth<=innerWidth')
        g.click('[data-app=garaje]');g.fill('#txt','Avisar <b>por</b> kilómetros '+nom);g.click('[data-envia]');g.get_by_text('Nota enviada a GitHub.').wait_for();assert g.locator('#pend li').first.inner_text().startswith('Avisar <b>');g.screenshot(path=cap/f'2-{nom}.png')
        W.urlopen('http://127.0.0.1:8791/cae');g.fill('#txt','Sin cobertura '+nom);g.click('[data-envia]');g.get_by_text('Guardada en el dispositivo').wait_for();assert g.get_by_text('Pendiente de enviar',exact=True).count()==1
        try:W.urlopen('http://127.0.0.1:8791/cae')
        except Exception:pass
        g.evaluate("dispatchEvent(new Event('online'))");g.wait_for_function("!DATOS.cola().length");
        while g.locator('[data-hecha]').count():
            n=g.locator('[data-hecha]').count();g.locator('[data-hecha]').first.click();g.wait_for_function(f"document.querySelectorAll('[data-hecha]').length<{n}")
        g.go_back();g.wait_for_timeout(200);assert not g.evaluate("document.querySelector('#dlg').open")
        g.click('[data-app=garaje]');g.fill('#txt','a medias');g.click('[data-cierra]');g.wait_for_timeout(200);g.goto(O+'?app=garaje');g.wait_for_selector('#txt');assert g.input_value('#txt')=='a medias';assert not er,er;c.close()
    print('Página: correcto')
finally:sim.kill()
