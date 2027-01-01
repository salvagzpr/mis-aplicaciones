# python3 pruebas/prueba.py carpeta_capturas. Necesita Playwright, Chrome y Node.
import sys,subprocess,threading,http.server,functools,urllib.parse as U,urllib.request as W,json,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).parent.parent;cap=pathlib.Path(sys.argv[1]);cap.mkdir(exist_ok=True)
sim=subprocess.Popen(['node',str(R/'pruebas/simulador.js')],stdout=subprocess.PIPE);sim.stdout.readline()
class M(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8790),functools.partial(M,directory=str(R)));threading.Thread(target=sv.serve_forever,daemon=True).start()
O='http://127.0.0.1:8790/';G='https://script.google.com/macros/s/prueba/exec'
def icono(r):   # iconos reales si los repositorios están al lado; si no, el propio
    p=U.urlparse(r.request.url).path.strip('/').split('/',1);f=R/p[1] if p[0]=='mis-aplicaciones' else R.parent/'src'/p[0]/p[1]
    f=f if f.exists() else R/'icono-192.png';r.fulfill(path=str(f),content_type='image/svg+xml' if f.suffix=='.svg' else 'image/png')
def puente(r):
    try:r.fulfill(body=W.urlopen(W.Request('http://127.0.0.1:8791/',data=r.request.post_data.encode())).read().decode(),headers={'Access-Control-Allow-Origin':'*'},content_type='application/json')
    except Exception:r.abort()
try:
  with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox'])
    for nom,vp,osc in[('movil',(390,844),0),('oscuro',(390,844),1),('ancho',(1280,800),0)]:
        c=b.new_context(viewport=dict(width=vp[0],height=vp[1]),color_scheme='dark' if osc else 'light',locale='es-ES',timezone_id='Europe/Madrid');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
        c.add_init_script("window.SpeechRecognition=class{start(){window.VOZ=this}stop(){this.onend?.()}abort(){this.parada=true;this.onend?.()}}");c.route('https://script.google.com/**',puente);c.route('https://salvagzpr.github.io/**',icono)
        g.goto(O);assert g.locator('#con').get_attribute('open') is not None and g.locator('#apps li').count()==0 and not g.locator('#idea').is_visible()
        if nom=='movil':g.screenshot(path=cap/'0-sin-enlace.png')
        g.fill('#enl',O+'#enlace='+U.quote(G+'|'+'c'*64,safe=''));g.click('#une');g.wait_for_selector('.carta[data-app=garaje]')
        assert g.locator('#con').get_attribute('open') is None and not g.locator('#cop').is_visible();g.wait_for_timeout(700);g.evaluate('scrollTo(0,0)');g.screenshot(path=cap/f'1-{nom}.png');g.screenshot(path=cap/f'1-{nom}-entera.png',full_page=True)
        assert g.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert g.evaluate("[...document.querySelectorAll('#apps .tit')].every(e=>e.getBoundingClientRect().width<=e.parentElement.clientWidth+1)"),'un nombre no cabe'
        # Lanzador: elegir aplicación, reto, borrador que sobrevive y envío
        g.click('[data-meta=finanzas]');assert 'Finanzas' in g.inner_text('#preg');g.click('#reto');assert 'Finanzas' in g.inner_text('#preg');g.fill('#txt0','Desde la portada '+nom);g.wait_for_timeout(600);g.screenshot(path=cap/f'3-{nom}.png')
        g.reload();g.wait_for_selector('[data-meta=finanzas]');assert g.input_value('#txt0')=='Desde la portada '+nom and g.get_attribute('[data-meta=finanzas]','aria-pressed')=='true'
        g.click('#ya');g.wait_for_timeout(330);g.screenshot(path=cap/f'4-{nom}.png');g.get_by_text('Idea enviada a Finanzas.').wait_for();assert g.input_value('#txt0')=='' and 'idea' in g.inner_text('.carta[data-app=finanzas]'),g.inner_text('.carta[data-app=finanzas]')
        g.locator('#barras button:not(:has(i:only-child:not([style])))').first.click();assert ':' in g.inner_text('#lee')
        # Por inventar: hueco vacío, reto propio, envío y ficha
        assert g.locator('.semilla').count()==1;g.screenshot(path=cap/f'7-{nom}-vacio.png');g.locator('[data-siembra]').evaluate('e=>e.click()');assert g.inner_text('#preg')=='¿Qué quiere desarrollar?';g.wait_for_timeout(700);g.screenshot(path=cap/f'8-{nom}.png');g.click('#reto');assert g.inner_text('#preg')!='¿Qué quiere desarrollar?'
        for i,t in enumerate(['Setas','Un cuaderno de rutas en moto con las gasolineras y los puertos de cada una','Avisarme de los conciertos gratuitos que haya cerca los fines de semana, con la previsión del tiempo y cuánto se tarda en llegar en moto']):
            g.fill('#txt0',t);g.click('#ya');g.wait_for_function(f"document.querySelectorAll('.semilla').length=={i+2}&&!DATOS.cola().length&&!document.querySelector('#ya').disabled")
        g.evaluate("document.querySelector('#vivero').scrollIntoView({block:'center'})");g.wait_for_timeout(900);g.screenshot(path=cap/f'7-{nom}.png');assert g.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert g.evaluate("[...document.querySelectorAll('.semilla span')].every(e=>e.scrollWidth<=e.clientWidth+1)")
        g.locator('.semilla').nth(1).evaluate('e=>e.click()');g.wait_for_selector('#txt');g.wait_for_timeout(900);assert not g.locator('#vers').is_visible();g.screenshot(path=cap/f'9-{nom}.png');n0=g.locator('[data-hecha]').count()
        for _ in range(n0):
            m=g.locator('[data-hecha]').count();g.locator('[data-no]').first.click();g.wait_for_function(f"document.querySelectorAll('[data-hecha]').length=={m-1}")
        g.click('[data-cierra]');g.wait_for_timeout(400);assert g.locator('.semilla').count()==1
        # Ficha
        g.click('.carta[data-app=garaje]');g.wait_for_selector('#txt');g.wait_for_timeout(600);g.screenshot(path=cap/f'6-{nom}.png');g.fill('#txt','Avisar <b>por</b> kilómetros '+nom);g.click('[data-envia=""]');g.get_by_text('Idea enviada a Garaje.').wait_for();assert g.locator('#pend li').first.inner_text().startswith('Avisar <b>');g.wait_for_timeout(900);g.screenshot(path=cap/f'2-{nom}.png')
        W.urlopen('http://127.0.0.1:8791/cae');g.fill('#txt','Sin cobertura '+nom);g.click('[data-envia=""]');g.get_by_text('Guardada en el dispositivo').wait_for();assert g.get_by_text('Pendiente de enviar',exact=True).count()==1
        try:W.urlopen('http://127.0.0.1:8791/cae')
        except Exception:pass
        g.evaluate("dispatchEvent(new Event('online'))");g.wait_for_function("!DATOS.cola().length");antes=g.evaluate("(busca('garaje').h||[]).length")
        # Trabajar: abre Claude con el encargo, desde una idea en espera y al anotar
        g.evaluate("window.abiertas=[];window.open=u=>{abiertas.push(u);return null};0");g.locator('[data-trabaja]').first.click();u=U.unquote(g.evaluate('abiertas[0]'));assert u.startswith('https://claude.ai/new?q=Trabaja') and 'salvagzpr/garaje' in u and 'notas-aplicaciones' in u and 'cobertura' in u,u
        g.fill('#txt','Con prisa');g.click('[data-envia=ya]');g.wait_for_function("!DATOS.cola().length");assert 'Con prisa' in U.unquote(g.evaluate('abiertas[1]')) and g.input_value('#txt')=='';antes=g.evaluate("(busca('garaje').h||[]).length")
        g.locator('[data-no]').first.click();g.get_by_text('Idea descartada.').wait_for();assert g.evaluate("(busca('garaje').h||[]).length")==antes
        g.locator('[data-hecha]').first.click();g.get_by_text('Idea cumplida.').wait_for();assert g.evaluate("busca('garaje').h.length")==antes+1
        g.evaluate("document.querySelector('#dlg').scrollTop=9999");g.wait_for_timeout(200);g.screenshot(path=cap/f'5-{nom}.png')
        # Dictar también en la ficha: escribe en su campo, guarda el borrador y se para al cerrar
        g.evaluate("document.querySelector('#dlg').scrollTop=0");g.fill('#txt','Hola');g.click('[data-dicta]');assert g.inner_text('[data-dicta]')=='Parar';g.evaluate("VOZ.onresult({results:[[{transcript:'desde la voz'}]]})");assert g.input_value('#txt')=='Hola desde la voz' and g.evaluate("localStorage.getItem('mia-borrador-garaje')")=='Hola desde la voz' and g.input_value('#txt0')!='Hola desde la voz'
        # Una pausa cierra la escucha del navegador: debe abrirse otra y seguir sumando; se ve que graba y que ha parado
        g.evaluate("window.V1=VOZ;VOZ.onspeechstart();0");assert g.locator('#dlg .onda').get_attribute('data-e')=='voz';g.wait_for_timeout(300);g.screenshot(path=cap/f'10-{nom}-graba.png');g.wait_for_timeout(500);g.evaluate("VOZ.onend()");g.wait_for_function('VOZ!==V1');assert g.inner_text('[data-dicta]')=='Parar'
        g.evaluate("VOZ.onresult({results:[[{transcript:'tras'}],[{transcript:'tras la pausa'}]]})");assert g.input_value('#txt')=='Hola desde la voz tras la pausa',g.input_value('#txt')
        g.fill('#txt','A mano');g.wait_for_function('!VOZ.parada');g.evaluate("VOZ.onresult({results:[[{transcript:'y voz'}]]})");assert g.input_value('#txt')=='A mano y voz',g.input_value('#txt')
        g.click('[data-dicta]');assert g.inner_text('[data-dicta]')=='Dictar' and 'parada' in g.inner_text('#dlg .onda');g.screenshot(path=cap/f'11-{nom}-parada.png');g.click('[data-dicta]');g.evaluate("VOZ.onerror({error:'no-speech'});VOZ.onend()");g.wait_for_timeout(700);assert g.inner_text('[data-dicta]')=='Parar'
        g.click('[data-cierra]');g.wait_for_timeout(300);assert g.evaluate('VOZ.parada');g.click('.carta[data-app=garaje]');g.wait_for_selector('#txt');g.wait_for_timeout(500);g.fill('#txt','')
        g.go_back();g.wait_for_timeout(500);assert not g.evaluate("document.querySelector('#dlg').open")
        g.click('.carta[data-app=garaje]');g.wait_for_selector('#txt');g.fill('#txt','a medias');g.click('[data-cierra]');g.wait_for_timeout(300);g.goto(O+'?app=garaje');g.wait_for_selector('#txt');assert g.input_value('#txt')=='a medias';assert not er,er;c.close()
    print('Página: correcto')
finally:sim.kill()
