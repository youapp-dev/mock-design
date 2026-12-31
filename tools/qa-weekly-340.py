'''Check the 3.4.0 weekly review in Chrome against a Pages build or tools/preview-server.cjs.'''

import sys
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright


def review(page, root):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    # The local server uses a sample workspace. Embed the real scope before initialization.
    if urlsplit(root).hostname in {"127.0.0.1", "localhost"}:
        html = Path("timeline/index.html").read_text(encoding="utf8")
        data = Path("timeline/published.json").read_text(encoding="utf8")
        snapshot = '<script type="application/json" id="published-data">' + data.replace("<", r"\u003c") + "</script>"
        html = html.replace("<!-- timeline:published-data -->", snapshot)
        page.route("**/timeline/", lambda route: route.fulfill(content_type="text/html", body=html))

    page.goto(root + "timeline/", wait_until="domcontentloaded")
    page.locator("#detail .feature").first.wait_for()
    assert "(10)" in page.locator(".scope-group").first.inner_text()
    links = page.locator('#detail .feature-previews a[href*="feature="]').evaluate_all("links => links.map(a => a.href)")
    assert len(links) == len(set(links)) == 36
    for url in links:
        query = parse_qs(urlsplit(url).query)
        feature = query["feature"][0]
        scenario = query.get("scenario", [""])[0]
        print(feature, scenario, flush=True)
        page.goto(url, wait_until="domcontentloaded")
        page.locator("#loading").wait_for(state="detached", timeout=30000)
        phone = page.frame_locator("iframe.on").locator("#phone")
        assert page.locator("#weeklyFeatures a[aria-current]").count() == 1
        assert page.locator("#nowName").inner_text() not in ("", "Splash"), url
        check_screen(page, phone, feature, scenario)
        assert not errors, (url, errors)
    for role in ("elite", "merchant"):
        page.goto(root + "3.4.0/?feature=" + role + "-tab", wait_until="domcontentloaded")
        page.locator("#loading").wait_for(state="detached")
        phone = page.frame_locator("#w2.on").locator("#phone")
        phone.locator(f'[data-act="bizRole"][data-k="{role}"][aria-selected="true"]').wait_for()
        if role == "elite":
            assert "Become an Elite" in phone.inner_text()
        assert page.locator("#weeklyFeatures a[aria-current]").inner_text() == role.title() + " tab"
        assert page.locator("#nowName").inner_text().endswith(role.title())
        assert not errors, (role, errors)
    print("PASS Elite and Merchant business links")
    print(f"PASS {len(links)} weekly entry points")


def check_top_up_methods(phone, multi=False):
    assert phone.locator('.wr-funding .ttl').inner_text() == 'Top up'
    assert phone.locator('.ccs button').count() == (5 if multi else 0)
    assert phone.locator('.mr .fee').count() == 0
    assert phone.locator('.mr b').all_inner_texts() == ['Card', 'E-wallet', 'Online Banking', 'Stablecoin']


def check_screen(page, phone, feature, name):
    text = phone.inner_text()
    if feature == 'direct-referral':
        expected = {'': '45', 'vip': '180', 'svip': '360'}[name]
        assert f"RM{expected}.00" in phone.locator('.ref-vip-rate').inner_text()
        assert f"RM{expected}.00" in phone.locator('.rfs .earn').inner_text()
    elif feature == 'wallet-top-up':
        if name == 'fpx':
            assert 'Online Banking' in text
            phone.locator('[data-act=back]').first.click()
        check_top_up_methods(phone, multi=name == 'multi')
    elif feature == 'merchant-listings':
        if name == 'add':
            assert page.locator('#wvOv.on iframe').count()
        elif name == 'status':
            phone.locator('.ml-review-state').wait_for()
            assert 'Claim in review' in text
        elif name in ('empty', 'search'):
            assert phone.locator('.merchant-owner-entry').inner_text().strip() == 'Add merchant'
            assert not phone.locator('[data-op="claim"]').count()
            if name == 'search':
                phone.locator('.mx-rm').first.click()
                claim = phone.locator('.mx-info > button.ml-claim:last-child')
                claim.wait_for(timeout=8000)
                assert claim.inner_text().strip() == 'Claim this business'
                assert claim.evaluate('b => b.offsetWidth === b.parentElement.clientWidth && b.offsetHeight >= 44')
                claim.click(position={'x': 12, 'y': 22})
                phone.locator('#ownerForm').wait_for()
                page.locator('[data-owner-case=managed]').first.evaluate('el => el.click()')
                phone.locator('.mx-info').wait_for()
                assert not phone.locator('.ml-claim, [data-op=claim], [name=access]').count()
                assert 'Request access' not in phone.inner_text()
                page.locator('[data-owner-case=detail]').first.evaluate('el => el.click()')
                assert claim.inner_text().strip() == 'Claim this business'
        else:
            assert phone.locator('#ownerForm').count()
            assert 'Claim merchant' in text
            # Claim one existing branch, then check both sides of the approval boundary.
            form = phone.locator('#ownerForm')
            assert form.locator('[name=role]').count() == 0
            assert form.locator('input[readonly]').input_value().startswith('@')
            form.locator('[name=ssm]').fill('202301012345')
            form.locator('input[type=file]').set_input_files('prototype/wallet2/assets/scan-duitnow.png')
            form.locator('[name=cashback]').fill('5.5')
            form.locator('[name=consent]').check()
            for key, value in [('name', 'Elsa Lee'), ('email', 'demo@example.com'), ('phone', '+60123456789')]:
                form.locator(f'[name="{key}"]').fill(value)
            submit = phone.locator('button[form=ownerForm]')
            submit.click()
            assert form.locator('.boxes .box').count() == 6
            assert phone.locator('.scrim').is_visible()
            assert form.get_attribute('role') == 'dialog'
            assert form.get_attribute('aria-modal') == 'true'
            assert phone.locator('[inert] [name=cashback]').input_value() == '5.5'
            assert not phone.locator('[data-op=evidence], [name=method]').count()
            assert form.locator('[data-op=resend]').is_disabled()
            form.get_by_role('button', name='Cancel').click()
            assert form.locator('[name=cashback]').input_value() == '5.5'
            submit.click()
            form.locator('[name=otp]').fill('000000')
            assert form.locator('.boxes.err').count() == 1
            for digit in '123456':
                form.locator(f'[data-key="{digit}"]').click()
            assert '5.5%' in form.inner_text()
            submit.click()
            assert 'Claim in review' in phone.inner_text()
            footer = phone.locator('.ml-foot')
            assert footer.locator('button').all_inner_texts() == ['View submitted details', 'Cancel request']
            footer.locator('[data-op=submitted]').click()
            assert 'Submitted details' in form.inner_text()
            assert '5.5%' in form.inner_text() and 'demo@example.com' in form.inner_text()
            assert not form.locator('input, select, textarea').count()
            phone.locator('[data-op=previous]').first.click()
            footer.locator('[data-op=withdraw]').click()
            footer.locator('[data-op=previous]').click()
            assert 'Claim in review' in phone.inner_text()
            phone.locator('[data-op=previous]').first.click()
            page.locator('[data-owner-case=hub]').first.evaluate('el=>el.click()')
            hub = page.frame_locator('iframe.on').locator('.ml-hub')
            hub.wait_for()
            assert hub.locator('[data-op=track]').count() == 1
            assert not hub.locator('[data-op=select]').count()
            page.locator('[data-owner-case=approved]').evaluate('button=>button.click()')
            page.frame_locator('iframe.on').locator('[data-op=business]').click()
            assert hub.locator('[data-op=select]').count() == 1
            assert not hub.locator('[data-op=track]').count()
            page.locator('[data-owner-case=multiple]').first.evaluate('el=>el.click()')
            stores = hub.locator('[data-op=select]')
            assert stores.count() >= 2
            assert hub.locator('[data-op=track]').count() == 1
            assert not hub.locator('[data-op=switch]').count()
            for i in range(stores.count()):
                name = stores.nth(i).locator('b').inner_text()
                stores.nth(i).click()
                phone = page.frame_locator('iframe.on').locator('#phone')
                assert 'Merchant details' in phone.inner_text()
                assert name in phone.inner_text()
                phone.locator('[data-act=back]').first.click()
                assert 'Active' in stores.nth(i).inner_text()
            # In the mixed portfolio, only approved branches can open the dashboard.
            page.locator('[data-s=merchantMix][data-v=mixed]').evaluate('el=>el.click()')
            for count in (3, 2, 1, 3):
                choice = page.locator(f'[data-s=merchantCount][data-v="{count}"]')
                choice.evaluate('el=>el.click()')
                assert choice.get_attribute('aria-pressed') == 'true'
                assert stores.count() == 1
                assert hub.locator('.ml-badge').all_inner_texts() == ['Active', 'In review', 'Rejected'][:count]
            for i, title in enumerate(('Claim in review', 'Claim rejected')):
                hub.locator('[data-op=track]').nth(i).click()
                state = phone.locator('.ml-review-state')
                assert state.locator('h1').inner_text() == title
                assert state.locator('.ml-review-card .ml-line').count() == 1
                assert state.locator('.ml-review-badge svg').count() == 1
                assert not phone.locator('.hs-fl').count()
                if i == 1:
                    assert phone.locator('.ml-foot button').all_inner_texts() == ['Request a review', 'Contact support']
                    assert 'View my merchants' not in phone.inner_text()
                    phone.locator('[data-op=appeal]').click()
                    assert phone.locator('#ownerForm [name=cashback]').input_value() == '5'
                    assert not phone.locator('#ownerForm [data-op=attach], #ownerForm [name=reason]').count()
                    phone.locator('[data-op=previous]').first.click()
                phone.locator('[data-op=previous]').first.click()
            page.locator('[data-s=merchantMix][data-v=active]').evaluate('el=>el.click()')
            assert stores.count() == 3
            assert len(set(stores.locator('b').all_inner_texts())) == 3
            assert not hub.locator('[data-op=track]').count()
            stores.last.click()
            assert phone.locator('.hs-fl').count() == 1
            assert phone.locator('.md-mf').count() == 1

    elif feature == 'festive-red-packets':
        if name == 'complete':
            assert phone.locator('.rp-roster em').count() == 1
        elif name == 'received':
            assert phone.locator('.rp-credit').count()
        else:
            phone.locator('.rp-unseal').click()
            phone.locator('[data-act=apThanks]').click()
            assert phone.locator('[data-model="ctext"]').first.input_value()
    elif feature == 'external-wallet-ownership':
        if name == 'first':
            for act in ['ownershipToggle', 'ownershipToggle', 'ownershipOther', 'ownershipOriginal', 'ownershipToggle']:
                phone.locator(f'[data-act="{act}"]').click()
            assert 'Wallet connected' in phone.inner_text()
        elif name == 'same':
            assert 'Reconnect wallet' in text
        else:
            assert phone.locator('[data-act=ownershipOriginal]').count() and 'another identity' in text
    elif feature == 'seamless-referral':
        assert text.strip() and not page.locator('#seamlessScenarios').is_hidden()
    elif feature == 'give-vip-get-vip':
        assert page.locator('#vipNoticeCase option').count() == 13
    elif feature == 'moonexe-welcome-reward':
        assert 'MoonExe' in text and '8.88' not in text
        if name == 'packet':
            card = phone.locator('.rp-chat-card')
            assert page.locator('#moonReferralScenarios [data-moon-preview="packet"]').inner_text() == 'Redpacket'
            assert card.is_visible() and not phone.locator('.apbub.me .rp-chat-card').count()
            assert card.locator('.rp-chat-copy b').inner_text() == 'MoonExe - Red Packet'
            assert 'Tap to open' in card.inner_text()
            assert '5.00' not in card.inner_text()
            wallet = page.locator('#w2')
            assert wallet.evaluate("el => el.contentWindow.__moonReferral.transfers().length") == 0
            card.click()
            gift = phone.locator('.moon-gift')
            assert 'MoonExe' in gift.inner_text() and '5.00' not in gift.inner_text()
            assert 'moonexe-gift.png' in gift.locator('.moon-gift-art').evaluate("el => getComputedStyle(el).backgroundImage")
            assert 'moonexe-kl.png' in gift.locator('.moon-gift-trip').evaluate("el => getComputedStyle(el, '::before').backgroundImage")
            assert gift.locator('button, a, [data-act], [tabindex]').count() == 1
            gift.locator('.moon-gift-trip').click(position={'x': 20, 'y': 60})
            assert gift.is_visible()
            gift.get_by_role('button', name='Open red packet').click()
            receipt = phone.locator('[data-ap-payout="500"]')
            receipt.wait_for()
            phone.locator('[aria-label="Close"]').first.click()
            assert 'Opened' in card.inner_text()
            card.click()
            receipt.wait_for()
            assert gift.locator('.moon-gift-check').is_visible()
            assert not gift.locator('.moon-gift-seal, .moon-gift-trip').count()
            transfers = wallet.evaluate("el => el.contentWindow.__moonReferral.transfers()")
            assert len(transfers) == 1 and transfers[0]["units"] == 5
            return
        assert 'red packet' not in text.lower()
        if name == 'notice':
            assert phone.locator('.moon-chat-notice').is_visible()
        elif name == 'replied':
            assert 'Penang' in text
    elif feature == 'duitnow-transfer':
        if name != 'methods':
            assert 'DuitNow Transfer' in text
            phone.locator('[data-act=back]').first.click()
        check_top_up_methods(phone)
    elif feature == 'locals-and-chat':
        if not name:
            assert phone.locator('.locals-actions[open] [data-act=localsMenuAction]').count() == 5
        elif name == 'error':
            assert 'try again' in text.lower()
        elif name == 'empty':
            assert 'No chats yet' in text


if __name__ == "__main__":
    url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8080"
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(channel="chrome")
        tab = chrome.new_page(viewport={"width": 1440, "height": 960}, reduced_motion="reduce")
        tab.route("https://fonts.googleapis.com/**", lambda route: route.abort())
        review(tab, url.rstrip("/") + "/")
        chrome.close()
