"""Test the built Slow Web directory, estimates and usable JS-off interface under a project prefix."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import tempfile
import threading
from playwright.sync_api import expect, sync_playwright

ROOT=Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass


def check_pool(page,url):
    page.goto(url)
    page.get_by_role('link',name='Run a 72-line dial-up network').click()
    page.wait_for_selector('#exchange')
    assert page.locator('#board .lit').count()==72
    page.click('#dial')
    assert page.inner_text('#signal')=='BUSY'
    assert '$60' in page.inner_text('#extra')
    page.click('#add')
    page.goto(page.locator('#share').get_attribute('href'))
    page.reload()
    page.click('#retry')
    assert page.locator('#board .lit').count()==73
    assert page.inner_text('#month')=='$4,380'
    page.click('#reset')
    assert page.inner_text('#year')=='$51,840'
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')

def main():
    shots=ROOT/"browser-checks"
    shots.mkdir(exist_ok=True)
    status=json.loads((ROOT/"dist/data/status.json").read_text())
    with tempfile.TemporaryDirectory() as temporary:
        (Path(temporary)/"slowweb").symlink_to(ROOT/"dist",target_is_directory=True)
        (Path(temporary)/"assets").mkdir()
        (Path(temporary)/"assets/tool-metrics.js").write_text("")
        server=ThreadingHTTPServer(("127.0.0.1",0),partial(QuietHandler,directory=temporary))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{server.server_port}/slowweb/"
        try:
            with sync_playwright() as p:
                browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
                page=browser.new_page(viewport={"width":1280,"height":900})
                errors=[]
                page.on("pageerror",lambda error:errors.append(str(error)))
                page.goto(url)
                expect(page.locator("tbody tr")).to_have_count(status["page_count"])
                expect(page.locator("#controls")).to_be_visible()
                expect(page.locator(".spot")).to_contain_text("Alderney ferry")
                page.screenshot(path=str(shots/"desktop.png"))
                page.get_by_label("Collection",exact=True).select_option("Community networks")
                community={s["id"] for s in json.loads((ROOT/"config/subjects.json").read_text()) if s["group"]=="Community networks"}
                edition=json.loads(max((ROOT/"data/editions").glob("*.json")).read_text())
                expect(page.locator("tbody tr:visible")).to_have_count(sum(row["id"] in community for row in edition["results"]))
                page.get_by_label("Collection",exact=True).select_option("")
                page.get_by_label("Task outcome").select_option("not-demonstrated")
                expect(page.locator("tbody tr:visible")).to_have_count(sum(1 for r in json.loads(max((ROOT/"data/editions").glob("*.json")).read_text())["results"] if r["outcome"]=="not-demonstrated"))
                page.get_by_label("Task outcome").select_option("")
                page.get_by_label("Assumed line rate").select_option("14.4")
                expect(page.locator("#rate-label")).to_have_text("14.4")
                metric=page.locator('td[data-encoded]').first
                if encoded:=metric.get_attribute("data-encoded"):
                    assert metric.text_content() == page.evaluate('async ([b,r]) => (await import("./model.mjs")).transferEstimate(b,r)',[encoded,"14.4"])
                page.set_viewport_size({"width":390,"height":844})
                page.goto(url)
                expect(page.locator(".spot")).to_be_visible()
                page.locator('.intro a[href*=results]').click()
                box=page.get_by_role("link",name="Read the browser receipt").bounding_box()
                assert box and box["y"]>=0 and box["y"]+box["height"]<844
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                page.screenshot(path=str(shots/"mobile.png"))
                page.get_by_role("link",name="Read the browser receipt").click()
                expect(page.get_by_role("heading",level=1)).to_have_text("Alderney ferry departures")
                assert page.locator("link[rel=canonical]").get_attribute("href")=="https://coolcode.ca/slowweb/records/alderney-ferry/"
                history=page.locator('a[href^="visits/"]').first
                history.click()
                expect(page.locator("main")).to_contain_text("What the visit found")
                expect(page.locator("main")).to_contain_text("Network observations")
                json_url=page.get_by_role("link",name="Download the dated JSON receipt").get_attribute("href")
                assert page.request.get(page.evaluate("(href) => new URL(href,location.href).href",json_url)).ok
                sim=browser.new_page(viewport={"width":320,"height":800},reduced_motion="no-preference")
                sim.on("pageerror",lambda error:errors.append(str(error)))
                sim.goto(url+"?embed=1#play")
                expect(sim.locator('#play')).to_be_visible()
                expect(sim.locator('.spot')).to_be_hidden()
                expect(sim.locator(".embedded-only")).to_be_visible()
                assert sim.evaluate("document.documentElement.scrollWidth <= innerWidth")
                expect(sim.locator("#connection")).to_have_text("56K modem")
                expect(sim.locator("#play")).to_have_attribute("data-phase","ready")
                expect(sim.locator("#sound")).not_to_be_checked()
                picker=sim.locator("#sample")
                image=sim.locator(".scene img")
                seen=set()
                for opt in picker.locator("option").all():
                    picker.select_option(opt.get_attribute("value"))
                    image.evaluate("img=>img.decode()")
                    seen.add((image.get_attribute("src"),sim.locator(".masthead").inner_text()))
                    expect(sim.locator(".masthead")).to_contain_text(opt.get_attribute("data-title"))
                    if opt.get_attribute("data-bytes"):
                        n=int(opt.get_attribute("data-bytes"))
                        expect(sim.locator("#bytes")).to_have_text(f"0 / {n:,} B")
                    assert sim.evaluate("document.documentElement.scrollWidth<=innerWidth")
                assert len(seen)==picker.locator("option").count()
                picker.select_option("halifax")
                sim.reload()
                expect(picker).to_have_value("halifax")
                sim.goto(url+"?embed=1&page=yellowknife#play")
                expect(picker).to_have_value("yellowknife")
                before=sim.locator("#bytes").inner_text()
                sim.locator("#connect").click()
                sim.locator("#shuffle").click()
                expect(picker).not_to_have_value("yellowknife")
                expect(sim.locator("#play")).to_have_attribute("data-phase","ready")
                expect(sim.locator("#bytes")).not_to_have_text(before)
                chosen=picker.input_value()
                sim.reload()
                expect(picker).to_have_value(chosen)
                sim.locator("#next").click()
                expect(picker).not_to_have_value(chosen)
                sim.locator("#prev").click()
                expect(picker).to_have_value(chosen)
                picker.select_option("moraine")
                expect(image).to_have_attribute("src","./cards/moraine.svg")
                sim.locator("#provenance a").click()
                expect(sim.locator("h1")).to_contain_text("Moraine Lake")
                sim.locator("a").click()
                expect(picker).to_have_value("moraine")
                sim.goto(url+"?embed=1#play")
                picker.select_option("demo-100000")
                sim.locator("#sound").check()
                sim.locator("#connect").click()
                sim.wait_for_function("document.querySelector('#progress').value > 0.05")
                sim.locator("#connect").click()
                expect(sim.locator("#line")).to_have_text("Paused")
                expect(sim.locator("#play")).to_have_attribute("data-phase","paused")
                assert sim.locator('[data-light="paused"]').evaluate("e=>getComputedStyle(e).textDecorationLine==='underline'")
                paused=sim.locator("#progress").evaluate("p=>p.value")
                assert 0<paused<1
                assert sim.locator('.scene img').evaluate("img=>img.complete && img.naturalWidth>0 && img.style.clipPath.includes('inset')")
                sim.screenshot(path=str(shots/"modem-phone.png"))
                sim.locator("#sound").uncheck()
                sim.locator("#fast").click()
                sim.locator("#connect").click()
                expect(sim.locator("#line")).to_have_text("Page loaded")
                expect(sim.locator("#percent")).to_have_text("100%")
                sim.locator("#sample").select_option("custom")
                sim.locator("#custom-size").fill("6650")
                sim.locator("#custom-rate").fill("53.2")
                expect(sim.locator("#connection")).to_have_text("Custom · 53.2 kb/s")
                expect(sim.locator("#elapsed")).to_have_text("0 s / 1.0 s")
                sim.locator("#custom-rate").fill("0")
                expect(sim.locator("#connect")).to_be_disabled()
                sim.get_by_role("button",name="1 Gb/s fibre").click()
                expect(sim.locator("#line")).to_have_text("Page loaded")
                expect(sim.locator("#connection")).to_have_text("1 Gb/s fibre")
                expect(sim.locator("#sound")).to_be_disabled()
                expect(sim.locator("#play")).to_have_attribute("data-phase","done")
                sim.get_by_role("button",name="1.5 Mb/s DSL").click()
                expect(sim.locator("#connection")).to_have_text("1.5 Mb/s DSL")
                expect(sim.locator("#line")).to_have_text("Page loaded")
                expect(sim.locator("#bytes")).to_have_text("6,650 / 6,650 B")
                sim.emulate_media(reduced_motion="reduce")
                sim.locator("#sample").select_option("demo-1000000")
                sim.get_by_role("button",name="14.4K modem").click()
                expect(sim.locator("#line")).to_have_text("Receiving")
                expect(sim.locator("#connection")).to_have_text("14.4K modem")
                expect(sim.locator("#sound")).to_be_enabled()
                expect(sim.locator("#play")).to_have_attribute("data-phase","running")
                assert sim.locator(".scene img").evaluate("img=>img.style.clipPath==='none'")
                sim.goto(url+"#transfer")
                expect(sim.locator("#fit")).to_contain_text("10,000 bytes")
                sim.locator("#minutes").fill("11")
                expect(sim.locator("#fit")).to_contain_text("1 whole copy")
                sim.goto(sim.locator("#race-link").get_attribute("href"))
                expect(sim.locator("#minutes")).to_have_value("11")
                sim.locator("#simulate").click()
                expect(sim.locator("#custom-size")).to_have_value("4000000")
                expect(sim.locator("#connection")).to_contain_text("53.2")
                assert sim.evaluate("document.documentElement.scrollWidth<=innerWidth")
                sim.goto(url+'#download-mbps=100')
                expect(sim.locator('#my-line')).to_have_value('100000')
                expect(sim.locator('#custom-rate')).to_have_value('100000')
                expect(sim.locator('#custom-size')).to_have_value('1000000000')
                expect(sim.locator('#line-time')).to_contain_text('1 min 20 s')
                expect(sim.locator('#fit')).to_contain_text('750,000,000 bytes in 1 minute.')
                expect(sim.locator('#play')).to_have_attribute('data-phase','ready')
                assert sim.url.endswith('#transfer')
                sim.fill('#my-line','53.2')
                sim.click('#restore-speed')
                expect(sim.locator('#my-line')).to_have_value('100000')
                sim.get_by_text('System download', exact=False).first.click()
                expect(sim.locator('#line-time')).to_contain_text('6 min 40 s')
                sim.click('#simulate')
                expect(sim.locator('#play')).to_have_attribute('data-phase','running')
                expect(sim.locator('#custom-size')).to_have_value('5000000000')
                shared=sim.get_attribute('#race-link','href')
                assert 'my-line=' not in shared.partition('#')[0]
                sim.goto(url+'#upload-mbps=0.0532')
                expect(sim.locator('#transfer-help')).to_contain_text('upload')
                expect(sim.locator('#my-line')).to_have_value('53.2')
                sim.goto(shared)
                expect(sim.locator('#amount')).to_have_value('5')
                expect(sim.locator('#my-line')).to_have_value('100000')
                sim.goto(url+'#download-mbps=0')
                expect(sim.locator('#simulate')).to_be_disabled()
                assert sim.evaluate("document.documentElement.scrollWidth<=innerWidth")
                check_pool(sim,url)
                for width in [320,390,1180]:
                    sim.set_viewport_size({'width':width,'height':915})
                    sim.goto(url+'pocket-freenet/')
                    expect(sim.locator('#bytes')).to_have_text('500 B')
                    assert sim.evaluate('document.documentElement.scrollWidth <= innerWidth')
                    sim.select_option('#city','3')
                    expect(sim.locator('#boardHint')).to_be_visible()
                    sim.click('#reset')
                    sim.select_option('#format','html')
                    expect(sim.locator('#balance')).to_contain_text('over')
                    sim.fill('#note','<button>My note</button>')
                    sim.click('#play')
                    expect(sim.locator('#status')).to_contain_text('Received')
                    with sim.expect_download() as file:
                        sim.click('#save')
                    body=file.value.path().read_text()
                    assert '&lt;button&gt;My note' in body
                    sim.click('#race')
                    expect(sim.locator('#amount')).to_have_value(str(len(body.encode())))
                sim.close()
                static=browser.new_page(java_script_enabled=False,viewport={"width":390,"height":844})
                static.goto(url)
                expect(static.locator("#controls")).to_be_hidden()
                expect(static.locator("tbody tr")).to_have_count(status["page_count"])
                static.get_by_role("link",name="Browse results",exact=True).click()
                static.get_by_role("link",name="Halifax Time Lens map controls",exact=True).click()
                expect(static.get_by_role("heading",level=1)).to_have_text("Halifax Time Lens map controls")
                static.get_by_role("link",name="Compare the static Dartmouth ferry photograph task").click()
                expect(static.locator("main")).to_contain_text("Dartmouth ferry landing photographs")
                assert not errors, errors
                browser.close()
        finally:
            server.shutdown()
            server.server_close()
    print("Passed project subpath, filters, observable rate changes, dated JSON links, 390px and JavaScript-off reading.")


if __name__=="__main__":
    main()
