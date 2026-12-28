"""Run with python tools/qa-campaign-350.py and the repository preview server."""
from playwright.sync_api import expect, sync_playwright

URL = "http://127.0.0.1:8080/"


def review(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 960})
    context.route("https://**/*", lambda route: route.abort())
    errors = []
    context.on("page", lambda page: page.on("pageerror", lambda error: errors.append(error)))
    context.set_default_timeout(7500)
    page = context.new_page()
    wallet = page.frame_locator("#w2")
    phone = wallet.locator("#phone")

    def visit(path="3.5.0/"):
        page.goto(URL + path)
        page.locator("#loading").wait_for(state="detached", timeout=25000)

    def scenario(key):
        page.locator(f'[data-campaign="{key}"]').click()

    def join(key):
        phone.locator(f'[data-id="{key}"]').click()
        expect(phone.locator('[data-act="cpJoin"]')).to_be_disabled()
        phone.locator("#cpAgree").check()
        phone.locator('[data-act="cpJoin"]').click()
        expect(phone.locator(".cp-meter")).to_be_visible()

    visit()
    page.locator('[data-j="home"]').first.click()
    phone.locator(".cp-banner").click()
    phone.locator('[data-id="ten"]').click()
    phone.locator('.cp-sheet [data-act="closeSheet"]').click()
    join("ten")
    phone.locator(".topbar button").click()
    expect(phone).to_contain_text("You chose Spend & earn")
    phone.locator('[data-id="eight"]').click()
    expect(phone.locator("#cpAgree")).to_have_count(0)
    phone.locator('.cp-sheet [data-act="closeSheet"]').click()
    phone.locator('[data-id="ten"]').click()
    phone.locator('.cp-body [data-to="scan"]').click()
    phone.locator('button[data-act="sheet"]').last.click()
    phone.locator('[data-act="scanAs"]').filter(has_text="Kopitiam Lee").click()
    for _ in range(2):
        phone.locator('[data-act="kp"]').filter(has_text="8").click()
    phone.locator('[data-act="walletPaymentGo"]').click()
    expect(phone.locator(".tx-note")).to_contain_text("1 of 10", timeout=12000)
    phone.locator('[data-act="walletScanReceipt"]').click()
    expect(phone).to_contain_text("1 of 10")
    page.locator("#openCampaign").click()
    phone.locator('[data-id="ten"]').click()
    scenario("low")
    scenario("personal")
    expect(phone).to_contain_text("Below RM88")
    expect(phone).to_contain_text("Merchant QR required")
    expect(phone.locator(".cp-meter")).to_have_attribute("aria-valuenow", "1")
    scenario("progress")
    scenario("refund")
    expect(phone.locator(".cp-meter")).to_have_attribute("aria-valuenow", "5")
    scenario("complete")
    expect(phone).to_contain_text("Under review")
    print("PASS YouPage, opt-in dismissal, single choice, Scan to Pay, receipt, exclusions, refund, qualification")

    with context.expect_page() as opened:
        page.locator("#campaignAdmin").click()
    admin = opened.value
    admin.locator(".admin-scenarios > summary").click()
    admin.locator('[data-admin-scenario="overview"]').click()
    admin.locator('.sidebar-item[href="#campaigns"]').click()
    root = admin.locator("#admin-campaigns")

    def act(action, key=None):
        selector = f'[data-ca="{action}"]'
        if key:
            selector += f'[data-id="{key}"]'
        root.locator(selector).first.click()

    def confirm():
        root.locator("dialog .operation-submit").click()

    act("View", "ten")
    act("Tab", "Participants")
    act("History", "me")
    expect(root.locator("tbody tr:visible")).to_have_count(13)
    act("Tab", "Rewards")
    act("Approve", "me")
    confirm()
    expect(phone).to_contain_text("Payout pending")
    root.locator("#ca-role").select_option(label="Jessie")
    act("Fail", "me")
    confirm()
    expect(phone).to_contain_text("Payout delayed")
    act("Retry", "me")
    confirm()
    expect(phone).to_contain_text("RM88 credited")
    expect(root.locator('[data-ca="Retry"][data-id="me"]')).to_have_count(0)
    root.locator("#ca-role").select_option(label="Florence")
    act("Tab", "Activity log")
    expect(root).to_contain_text("me · RM88 · Paid")
    act("Tab", "Report")
    expect(root).to_contain_text("No messages are sent")
    act("Tab", "Transactions")
    act("Refund")
    root.locator('dialog [name="amount"]').fill("0.01")
    confirm()
    expect(root.locator("tbody tr").first).to_contain_text("RM0.01")
    print("PASS admin sidebar, participants, history, approval, payout failure, retry and wallet feedback")

    act("Duplicate", "ten")
    root.locator('[name="name"]').fill("Weekend dining")
    root.locator('[name="budget"]').fill("88")
    root.locator("#ca-form .operation-submit").click()
    expect(root.locator(".ca-error")).to_contain_text("Budget must cover")
    root.locator('[name="limit"]').fill("1")
    root.locator('[name="category"]').select_option("food")
    root.locator("#ca-form .operation-submit").click()
    act("Publish")
    confirm()
    scenario("start")
    expect(phone).to_contain_text("Weekend dining")
    for action, state in [("Pause", "Paused"), ("Resume", "Active"), ("End", "Ended")]:
        act(action)
        confirm()
        expect(root.locator("dd").first).to_have_text(state)
    expect(phone).not_to_contain_text("Weekend dining")
    print("PASS draft validation, publish, sync across tabs, pause, resume, end")

    scenario("food")
    join("food")
    scenario("grocery")
    scenario("valid")
    expect(phone).to_contain_text("Outside category")
    expect(phone).to_contain_text("1 of 5")
    scenario("start")
    expect(phone).to_contain_text("RM88 credited")
    page.once("dialog", lambda dialog: dialog.accept())
    scenario("reset")
    join("eight")
    scenario("low")
    expect(phone).to_contain_text("1 of 8")
    scenario("pending")
    scenario("failed")
    expect(phone).to_contain_text("1 of 8")
    scenario("settle")
    expect(phone).to_contain_text("2 of 8")
    scenario("complete")
    expect(phone).to_contain_text("Under review")
    visit("3.5.0/?scenario=campaign")
    expect(phone).to_contain_text("Under review")
    for width in (375, 320, 430):
        page.set_viewport_size({"width": width, "height": 760})
        expect(phone.locator(".cp-page")).to_be_visible()
        assert phone.locator(".cp-page,.cp-offer,.cp-body").evaluate_all(
            "(els)=>els.every(e=>e.scrollWidth<=e.clientWidth+1)")
    visit("3.4.0/")
    expect(page.locator("#openCampaign")).to_have_count(0)
    assert not errors, errors
    print("PASS F&B sandbox, RM8, reset, persistence, 375 / 320 / 430 px and 3.4.0 isolation")
    context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(channel="chrome", headless=True)
        review(chrome)
        chrome.close()
