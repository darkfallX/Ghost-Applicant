from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, re
url=Path('dist/index.html').absolute().as_uri()
if 'dev' in sys.argv: url='http://127.0.0.1:5186/'
out=Path('test-results')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 with pw.chromium.launch(channel='chrome') as b:
  errors=[]
  for width in [1440,375]:
   ctx=b.new_context(viewport=dict(width=width,height=900 if width>400 else 812),reduced_motion="reduce" if width==375 else "no-preference",offline=url.startswith("file:"))
   page=ctx.new_page()
   page.set_default_timeout(9000)
   page.on('pageerror',lambda exc: errors.append(str(exc)))
   page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
   page.on('request',lambda req: errors.append(req.url[:120]) if url.startswith("file:") and req.url.startswith('http') else None)
   page.goto(url,timeout=60000)
   loc=page.locator
   text=lambda t: page.get_by_text(t,exact=True).first
   btn=lambda t: page.get_by_role('button',name=t,exact=True).first
   def snap(n):
    page.mouse.move(2,1)
    page.wait_for_timeout(700)
    page.screenshot(path=out/f'{n}{width}.png',full_page=True)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
   def run():
    btn('Run simulation').click()
    loc('.finding').wait_for()
   text('Run simulation').wait_for(timeout=40000)
   snap('before')
   if width==375:
    assert loc('.spot:visible').count()==25 and text('1–25 of 50').is_visible()
    btn('Next applicants').click()
    text('26–50 of 50').wait_for()
    btn('Previous applicants').click()
    btn('Reset').click()
   btn('How it works').focus()
   page.keyboard.press('Enter')
   loc('dialog').wait_for()
   page.keyboard.press("Escape")
   assert page.evaluate("document.activeElement.textContent.trim()")=='How it works'
   loc('.readout').click()
   text('How we read the rule').wait_for()
   btn('Close').click()
   btn('Saved reports').click()
   text('No saved reports yet').wait_for()
   btn('Open simulator').click()
   first=loc('.spot').first
   first.focus();page.keyboard.press('ArrowRight')
   assert loc('.spot').nth(1).get_attribute('aria-pressed')=='true'
   btn('Run simulation').click()
   if width==1440: print('Loading:',loc('.status').inner_text(),flush=True)
   loc('.finding').wait_for()
   assert loc('.stats strong').all_inner_texts()==['151','51','100']
   snap('rejected')
   print(width, 'original', loc('.stats').inner_text(), loc('.finding').inner_text(),flush=True)
   assert loc('.spot.fail').count()==33 and '4.72 blocked' in loc('.finding').inner_text()
   btn('Inspect case').click()
   btn('View report').click()
   text('Message for the provider').wait_for()
   btn('Close').click()
   btn('Preview fix').click()
   assert loc('.spot.pass').count()==50 and '4.72 passed' in loc('.finding').inner_text()
   assert loc('.stats strong').all_inner_texts()==['151','151','0']
   btn('Inspect case').click()
   assert 'Passed in preview' in loc('dialog').inner_text()
   btn('Close').click()
   snap('fixed')
   btn('Original').click()
   btn('Preview fix').click()
   btn('Report').click()
   text('Preview').wait_for()
   assert 'Suggested HTML field' in loc('dialog').inner_text()
   # Verify sticky footer keeps Download evidence inside the viewport without scrolling.
   dl_box = btn('Download evidence').bounding_box()
   assert dl_box and dl_box['y'] + dl_box['height'] <= (900 if width > 400 else 812)
   snap('evidence')
   btn('Copy message').click()
   print('clipboard response',loc('dialog .link').last.inner_text(),flush=True)
   with page.expect_download() as download:
    btn('Download evidence').click()
   download.value.save_as(out/f'report-{width}.txt')
   result=(out/f'report-{width}.txt').read_text(encoding='utf8')
   assert '4.72 | Above maximum | Accepted' in result
   assert '100 blocked of 151 values' in result
   assert '0 blocked after replay' in result
   assert '3.49 Below minimum, 5.01 Above maximum' in result
   assert '<input type="number" min="3.50" max="5.00" step="0.01">' in result
   loc('dialog').get_by_role('button',name="Save report").click()
   btn("Close").click()
   page.reload()
   btn('Saved reports').click()
   text('1 saved report').wait_for()
   assert '100 of 151 blocked' in loc('.savedrow').first.inner_text()
   btn('Reopen in simulator').click()
   assert '4.72 passed' in loc('.finding').inner_text()
   btn('Saved reports').click()
   btn('Delete report').click();btn('Cancel').click()
   btn('Delete report').click();loc('dialog .danger').click()
   text('No saved reports yet').wait_for()
   btn('New check').click()
   example=page.get_by_label('Scholarship example')
   for sid in ['age','gh','ok']:
    example.select_option(sid)
    run()
    print(width,sid,loc('.stats').inner_text(),flush=True)
    if sid=='age':
     assert loc('.spot.fail').count()==1 and '18 blocked' in loc('.finding').inner_text()
     btn('Preview fix').click()
     assert loc('.spot.pass').count()==13
    if sid=='ok':
     assert loc('.spot.pass').count()==50
     loc('.readout').click()
     text('Background only').wait_for()
     assert '4.80' in loc('dialog blockquote').last.inner_text()
     assert '3.50' in loc('dialog blockquote').first.inner_text()
     snap('reasoning')
     page.keyboard.press("Escape")
    if sid=='gh': assert 40<loc('.spot.fail').count()<50
   example.select_option('adaption')
   assert '18 to 26' in loc('.readout').inner_text()
   loc('.readout').focus()
   page.keyboard.press('Enter')
   assert 'Gemma 4' in loc('dialog').inner_text()
   assert 'Previously' in loc('dialog blockquote').last.inner_text()
   page.screenshot(path=out/f'adaption{width}.png')
   assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
   page.keyboard.press("Escape")
   run()
   assert loc('.stats strong').all_inner_texts()==['9','4','5']
   assert '24 blocked' in loc('.finding').inner_text()
   btn('Preview fix').click()
   assert loc('.stats strong').all_inner_texts()==['9','9','0']
   assert '24 passed' in loc('.finding').inner_text()
   example.select_option('custom')
   btn('Run simulation').click()
   loc('[role=alert]').wait_for()
   snap('empty')
   loc('#notice').fill('A CGPA of 3.8 or above is preferred, not required.')
   btn('Run simulation').click()
   loc('[role=alert]').wait_for()
   loc('#notice').fill('Applicants must have a minimum CGPA of 3.20 on a 5.0 scale.')
   btn('Paste error or HTML').click()
   loc('dialog textarea').fill('Invalid')
   btn('Apply limits').click();loc('dialog [role=alert]').wait_for()
   loc('dialog textarea').fill('<input type="number" min="3.20" max="4" step="0.01">')
   btn('Apply limits').click()
   loc('.fields input').last.fill('4.81')
   run()
   assert '4.81 blocked' in loc('.finding').inner_text()
   btn('Paste error or HTML').click()
   loc('dialog textarea').fill('Please enter a valid value. The two nearest valid values are 3.9 and 4.')
   btn('Apply limits').click()
   run()
   assert '4.81 blocked' in loc('.finding').inner_text()
   btn('Paste error or HTML').click()
   loc('dialog textarea').fill('<input type="number" max="5" step="0.01">')
   btn('Apply limits').click()
   run()
   assert '4.81 passed' in loc('.finding').inner_text()
   if width==1440:
    for sz in [320,360,375,390,540,541,680,720,768,880,925,1024,1180,1280,1440]:
     page.set_viewport_size({'width':sz,'height':860})
     assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),sz
     if sz in [880,541,1280]: page.screenshot(path=out/f'mid{sz}.jpg',full_page=True)
   print('PASS',width,'errors:',errors,flush=True)
   ctx.close()
  assert not errors
