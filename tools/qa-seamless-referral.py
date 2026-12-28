"""Browser checks for 3.4.0 and 3.5.0. Start tools/preview-server.cjs and install Playwright, Pillow and zxing-cpp."""
from io import BytesIO
from urllib.parse import parse_qs, urlparse

import zxingcpp
from PIL import Image
from playwright.sync_api import sync_playwright


BASE = "http://127.0.0.1:8080/"
DESTINATIONS = {
    "KOPI5": "mer", "LUCAS": "svc", "WALK": "exp", "SCAR88": "mer",
    "JU4N7": "mer", "AC3N9": "discover", "MOONEXE": "home",
}


def check_flow(page, version):
    url = BASE + version + "/"
    errors = []
    page.on("pageerror", lambda error: errors.append(error))
    page.set_default_timeout(6000)
    page.set_default_navigation_timeout(30000)
    wallet, app = page.frame_locator("#w2"), page.frame_locator("#a30")

    def visit(url):
        page.goto(url, wait_until="domcontentloaded")
        page.locator("#loading").wait_for(state="detached")

    def scenario(key):
        page.locator(f'[data-invitation="{key}"]').click()

    def tap(key):
        wallet.locator(f'[data-act="{key}"]').first.click()

    def screen(expected):
        page.wait_for_function("name => document.querySelector('iframe.on').contentWindow.__state().screen === name", arg=expected)

    def attribution():
        return page.locator("#w2").evaluate("el => el.contentWindow.__vipReferral.attribution()")

    def decode():
        pixels = wallet.locator(".si-code").screenshot()
        return zxingcpp.read_barcode(Image.open(BytesIO(pixels))).text

    def signup():
        tap("socLogin")
        wallet.locator("#obName").fill("Sam")
        tap("obNameGo")
        tap("obSkip")
        tap("obSkip")
        tap("obRefGo")

    visit(url + "?app=app30&jump=home")
    tap("walletReferenceReferralQr")
    screen("invitationQr")
    for code, expected in DESTINATIONS.items():
        scenario(code)
        parsed_qr = urlparse(decode())
        assert parsed_qr.path == f"/{version}/"
        assert parse_qs(parsed_qr.query)["ref"] == [code]
        scenario("scan")
        signup()
        screen(expected)
        if code == "MOONEXE":
            welcome = wallet.locator(".moon-welcome[open]")
            welcome.wait_for()
            welcome.locator("button").click()
            notice = wallet.locator(".moon-chat-notice.is-push")
            notice.wait_for()
            assert "Your referral is confirmed." in notice.inner_text()
            assert "8.88" not in notice.inner_text()
            notice.click()
            screen("chat")
            thread = app.locator("#phone")
            assert "Welcome to MoonExe!" in thread.inner_text()
            for message in ["I love Malaysia!", "Hi", "Hi again!"]:
                app.locator("#chatIn").fill(message)
                app.locator("#chatIn").press("Enter")
                page.wait_for_function("""msg => {
                    const wallet = document.getElementById('w2').contentWindow;
                    return wallet.__moonReferral.conversation().list.at(-1).text === msg;
                }""", arg=message)
                assert message in thread.inner_text()
            assert "red packet" not in thread.inner_text().lower()
            assert not wallet.locator("body").evaluate("el => el.ownerDocument.defaultView.__moonReferral.packet()")
            assert not wallet.locator("body").evaluate("el => el.ownerDocument.defaultView.__moonReferral.transfers()")
            app.locator('[data-act="chatBack"]').first.click(timeout=12000)
            screen("home")
        else:
            assert attribution()["c"] == code
            app.locator(".sr-primary").click()
            if expected != "discover":
                # The referral push can cover Back for eight seconds.
                app.locator('[data-act="back"]').first.click(timeout=12000)
                screen("discover")

        target = {"MOONEXE": "discover", "AC3N9": "profile"}.get(code, expected)
        for key in ["linked", "same", "returning", "unverified"]:
            scenario(key)
            if key == "linked":
                screen(target)
                dialog = app.locator(".sr-notice[open]")
                assert "Maul" in dialog.inner_text()
                dialog.locator("button").click()
                assert attribution()["n"] == "Maul"
            elif key == "same":
                screen(target)
                assert not app.locator(".sr-welcome[open]").count()
            else:
                screen("refCode")
                assert wallet.locator("#rcIn").input_value() == code
                assert attribution() is None
                tap("rfLink")
                page.wait_for_function("() => document.querySelector('#w2').contentWindow.__vipReferral.attribution()")
                assert attribution()["c"] == code
                kind = page.locator("#w2").evaluate("el => el.contentWindow.__vipReferral.notices()[0].kind")
                assert kind == ("received" if key == "returning" else "pending")
                if code != "MOONEXE":
                    screen(target)
        print("Signup, QR and signed-in cases passed for", code)

    scenario("AC3N9")
    scenario("no-vip")
    screen("obRef")
    assert not wallet.locator(".si-review .ref-vip").count()
    tap("obRefGo")
    screen("discover")
    assert attribution()["c"] == "AC3N9"
    app.locator(".sr-welcome[open]").wait_for()
    assert not app.locator(".sr-welcome .sr-benefit").count()
    app.locator(".sr-primary").click()
    scenario("applied")
    wallet.locator(".si-review .ref-vip").wait_for()

    scenario("LUCAS")
    for key, steps in [("ios", 3), ("android", 2), ("offline", 1), ("denied", 1)]:
        scenario(key)
        for _ in range(steps):
            tap("inviteNext")
        screen("signup")
    for key in ["lost", "invalid", "self"]:
        scenario(key)
        wallet.locator(".si-message").wait_for()
        assert wallet.locator("#obRef").input_value() == ""
    for key in ["conflict", "repeat"]:
        scenario(key)
        assert "LUCAS" in wallet.locator(".si-confirm").inner_text()
    scenario("returning")
    tap("back")
    screen("svc")
    assert attribution() is None
    scenario("SCAR88")
    tap("inviteChoose")
    wallet.locator('[data-id="px-dimsum"]').click()
    invite = decode()
    visit(invite)
    visit(url + "?ref=LUCAS")
    signup()
    screen("mer")
    assert attribution()["c"] == "SCAR88"
    app.locator("#phone").get_by_text("Dim Sum Garden", exact=True).first.wait_for(state="attached")
    visit(url + "?ref=LUCAS")
    screen("svc")
    assert "Scarlette" in app.locator(".sr-notice").inner_text()
    visit(invite)
    screen("mer")
    assert not app.locator(".sr-welcome[open]").count()
    for earlier_version in ["3.3.0", "feature-trip"]:
        visit(BASE + earlier_version + "/?app=app30&jump=invite")
        screen("invite")
        assert not page.locator("#w2").evaluate("el => !!el.contentWindow.__invites")
        assert not page.locator("#a30").evaluate("el => !!el.contentWindow.__inviteDestination")
    assert not errors, errors
    print(f"{version}: Install, recovery, cancel, conflict, re-open, destination and release isolation checks passed")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        for version in ["3.4.0", "3.5.0"]:
            page = browser.new_page(viewport={"width": 1360, "height": 950})
            check_flow(page, version)
            page.close()
        browser.close()
