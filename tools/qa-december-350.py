"""Run with Python Playwright, Chrome and node tools/preview-server.cjs."""

from playwright.sync_api import expect, sync_playwright


def review(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(error))
    page.set_default_timeout(6000)
    page.route("https://**/*", lambda route: route.abort())
    wallet = page.frame_locator("#w2")
    app = page.frame_locator("#a30")

    def visit(version):
        page.goto(f"http://127.0.0.1:8080/{version}/", wait_until="domcontentloaded")
        page.locator("#loading").wait_for(state="detached", timeout=25000)

    def jump(key):
        page.locator(f'[data-j="{key}"]').first.click()

    def packet(key):
        page.locator(f'[data-packet-preview="apRecv:festive-{key}"]').click()

    visit("3.5.0")
    page.locator("#openDirectRates").click()
    for tier, rate, earned in [("free", "0.05", 45), ("vip", "0.2", 180), ("svip", "0.4", 360)]:
        page.locator(f'[data-direct-tier="{tier}"]').click()
        expect(wallet.locator(".ref-vip-rate")).to_contain_text(f"{rate}%")
        expect(wallet.locator(".rfs .earn")).to_contain_text(f"RM{earned}.00")
    print("PASS direct rates and earnings from RM90,000")

    jump("home")
    wallet.locator('[data-act="walletReferenceTopUp"]').first.click()
    expect(wallet.locator(".ccs, .mr .fee")).to_have_count(0)
    expect(wallet.locator(".wr-funding .ttl")).to_have_text("Top up")
    methods = ["Card", "E-wallet", "Online Banking", "Stablecoin"]
    expect(wallet.locator(".mr b")).to_have_text(methods)
    expect(wallet.locator(".mr small")).to_have_text([
        "Visa, Mastercard", "DuitNow QR, Boost, Touch ’n Go, ShopeePay", "FPX, FPX B2B", "Powered by"
    ])
    provider = wallet.locator('[data-method="stable"] .pw img')
    expect(provider).to_have_attribute("alt", "sera.cx")
    expect(provider).to_be_visible()
    assert provider.evaluate("img => img.complete && img.naturalWidth > 0")
    wallet.locator('[data-method="stable"]').click()
    expect(wallet.locator(".wr-stablecoin-deposit .ttl")).to_have_text("Stablecoin Top Up")
    expect(wallet.locator(".wr-deposit-network")).to_have_text("MYRT · Ethereum (ERC-20)")
    expect(wallet.locator(".wr-stablecoin-deposit .alt")).to_have_count(0)
    wallet.locator('.wr-stablecoin-deposit .top [data-act="back"]').click()
    expect(wallet.locator(".mr b")).to_have_text(methods)
    page.locator('[data-funding="multi"]').click()
    for currency in ["USD", "SGD", "JPY", "GBP", "MYR"]:
        wallet.locator(f'[data-act="walletTopUpCurrency"][data-key="{currency}"]').click()
        expect(wallet.locator(".mr b")).to_have_text(methods if currency == "MYR" else ["Card"])
        expect(wallet.locator(".mr .fee")).to_have_count(0)
    wallet.locator('[data-act="walletTopUpCurrency"][data-key="USD"]').click()
    page.locator('[data-funding="myr"]').click()
    for method in ["card", "ewallet"]:
        wallet.locator(f'[data-method="{method}"]').click()
        expect(wallet.locator(".bigamt")).to_be_visible()
        jump("topup")
    wallet.locator('[data-method="fpx"]').click()
    for key in "20":
        wallet.locator(f'[data-act="walletTopUpKey"][data-k="{key}"]').click()
    expect(wallet.locator(".paybtn")).to_contain_text("RM20.10")
    wallet.locator(".paybtn").click()
    wallet.locator('[data-act="walletTopUpConfirm"]').click()
    expect(wallet.locator('[data-act="walletReferenceTopUpDone"]')).to_be_visible()
    print("PASS automatic MYR, five currencies, funding methods and simulated FPX payment")

    jump("discover")
    app.locator('.bnav [data-act="feedSearch"]').click()
    app.locator('[data-act="feedSearch"][data-k="explore"]').click()
    expect(app.locator(".merchant-owner-entry")).to_be_visible()
    for tab in [1, 2, 0]:
        app.locator(f"#feedTab{tab}").click()
        expect(app.locator(".merchant-owner-entry")).to_have_count(int(tab == 0))
    app.locator("#feedQuery").fill("zzznomatch")
    app.locator(".merchant-owner-entry").click()
    registration = page.locator("#wvOv.on iframe")
    expect(registration).to_have_attribute("src", "prototype/forms/index.html#merchant")
    expect(registration.content_frame.locator("#mName")).to_have_value("zzznomatch")
    page.locator("#wvX").click()
    expect(app.locator("#feedQuery")).to_have_value("zzznomatch")
    app.locator("#feedQuery").fill("")
    app.locator(".mx-rm").first.click()
    app.locator(".mx-info > button.ml-claim").click()
    form = app.locator("#ownerForm")
    submit = app.locator("button[form=ownerForm]")
    submit.click()
    expect(form.locator("[name=cashback]")).to_be_visible()
    form.locator("[name=cashback]").fill("5.5")
    form.locator("[name=consent]").check()
    for key, value in [("name", "Elsa Lee"), ("email", "owner@example.com"), ("phone", "+60123456789")]:
        form.locator(f'[name="{key}"]').fill(value)
    submit.click()
    expect(form.locator(".boxes .box")).to_have_count(6)
    form.locator("[name=otp]").fill("123456")
    expect(form).to_contain_text("5.5%")
    submit.click()
    expect(app.locator(".ml-review-state")).to_contain_text("Claim in review")
    app.locator('[data-op="submitted"]').click()
    expect(form).to_contain_text("owner@example.com")
    expect(form.locator("input, select, textarea")).to_have_count(0)
    print("PASS direct registration, search recovery, branch claim, email verification and submitted details")

    jump("apChat")
    app.locator('[data-tok="apChristmas"]').click()
    app.locator(".rp-unseal").click()
    expect(app.locator(".rp-credit")).to_have_text("Adding to YouWallet…")
    expect(app.locator(".rp-credit")).to_contain_text("Added to YouWallet")
    expect(app.locator(".rp-roster li:visible")).to_have_count(3)
    app.locator(".rp-roster summary").click()
    expect(app.locator(".rp-roster li:visible")).to_have_count(5)
    expect(app.locator(".rp-roster em")).to_have_count(0)
    balance = page.locator("#a30").evaluate("frame => frame.contentWindow.__apWalletDelta()")
    app.locator('[data-act="back"]').first.click()
    app.locator('[data-tok="apChristmas"]').click()
    expect(app.locator(".rp-credit")).to_contain_text("Added to YouWallet")
    expect(app.locator(".rp-unseal")).to_have_count(0)
    assert balance == page.locator("#a30").evaluate("frame => frame.contentWindow.__apWalletDelta()")
    app.locator('[data-act="apThanks"]').click()
    expect(app.locator('#phone [data-model="ctext"]').first).to_have_value("Thank you for the red packet!")
    jump("apRecv:festive-christmas")
    packet("complete")
    expect(app.locator(".rp-roster em")).to_have_text("Luckiest")
    app.locator('[data-act="apReturnGift"]').click()
    expect(app.locator('[data-act="apTheme"][aria-pressed="true"]')).to_have_attribute("data-v", "christmas")
    for theme in ["red", "raya", "deepavali", "birthday", "youapp"]:
        packet(theme)
        app.locator(".rp-unseal").click()
        expect(app.locator(".rp-credit")).to_be_visible()
        expect(app.locator(".rp20-result-actions button")).to_have_count(2)
    print("PASS six regular themes, pending and credited states, repeat open, actions and final ranking")

    visit("3.4.0")
    jump("topup")
    expect(wallet.locator(".wr-funding .ttl")).to_have_text("Top up")
    expect(wallet.locator(".mr b")).to_have_text(methods)
    expect(wallet.locator(".mr .fee")).to_have_count(0)
    page.locator('[data-funding="multi"]').click()
    expect(wallet.locator(".ccs button")).to_have_count(5)
    jump("apNew")
    expect(app.locator('[data-act="apTheme"]')).to_have_count(5)
    assert not errors, errors
    print("PASS 3.4.0 funding and theme isolation")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        review(browser.new_page(viewport={"width": 1440, "height": 960}, reduced_motion="reduce"))
        browser.close()
