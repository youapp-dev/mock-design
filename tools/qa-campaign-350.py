"""Run with python tools/qa-campaign-350.py against the local YouApp preview server."""
from playwright.sync_api import expect, sync_playwright

URL = "http://127.0.0.1:8080/"


def review_sliders(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 960}, has_touch=True)
    context.route("https://**/*", lambda route: route.abort())
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(error))
    page.set_default_timeout(7500)
    page.goto(URL + "3.5.0/")
    page.locator("#loading").wait_for(state="detached", timeout=25000)
    app = page.frame_locator("#a30")
    popup = app.frame_locator(".cp-host iframe")
    phone = app.locator("#phone")
    start = page.locator("#openCampaign")
    start.click()
    client = context.new_cdp_session(page)

    def current(frame):
        return frame.locator(".cp-track > :not([inert])")

    def swipe(frame, distance):
        box = frame.locator(".cp-track").bounding_box()
        x, y = box["x"] + box["width"] / 2, box["y"] + 115
        for i in range(7):
            client.send("Input.dispatchTouchEvent", {
                "type": "touchMove" if i else "touchStart",
                "touchPoints": [{"x": x + distance * i / 6, "y": y}]
            })
        client.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

    for surface in (popup, app):
        expect(surface.locator(".cp-dot")).to_have_count(2)
        expect(current(surface)).to_contain_text("Chinese New Year")
        expect(current(surface)).to_contain_text("Ramadan", timeout=3200)
        expect(surface.locator(".cp-dot").last).to_have_attribute("aria-current", "true")
        expect(surface.locator(".cp-controls > :not(.cp-dot)")).to_have_count(0)
        assert surface.locator("campaign-slider").evaluate("""slider => {
            const dots = slider.querySelectorAll('.cp-dot');
            const left = dots[0].getBoundingClientRect().left;
            const right = dots[1].getBoundingClientRect().right;
            const rect = slider.getBoundingClientRect();
            return Math.abs(left + right - rect.left - rect.right) < 1;
        }""")
        swipe(surface, 115)
        expect(current(surface)).to_contain_text("Chinese New Year")
        swipe(surface, -115)
        expect(current(surface)).to_contain_text("Ramadan")
        assert phone.evaluate("() => Campaign350.read().selected") == "cny"
        if surface is popup:
            popup.locator("[data-a=unpop]").click()
    current(app).click()
    expect(popup.locator(".gd")).to_be_visible()
    assert phone.evaluate("() => Campaign350.read().selected") == "ram"
    popup.locator("[data-a=back]").first.click()

    new_user = page.locator('[data-campaign="new"]')
    new_user.evaluate('button => button.closest("details").open = true')
    new_user.click()
    expect(popup.locator(".cp-dot")).to_have_count(2)
    expect(current(popup)).to_contain_text("Ramadan")
    expect(current(popup)).to_contain_text("Chinese New Year", timeout=3200)
    current(popup).locator("[data-a=popin]").click()
    expect(popup.locator(".gd")).to_be_visible()
    popup.locator("[data-a=back]").first.click()

    # Model a third published campaign that reuses an existing illustration.
    phone.evaluate("""() => Campaign350.update(data => {
        data.selected = 'ram';
        data.prefs.third = {...data.prefs.cny, title:'Third festival', prize:12345};
    })""")
    page.emulate_media(reduced_motion="reduce")
    start.click()
    expect(popup.locator(".cp-dot")).to_have_count(3)
    page.wait_for_timeout(2200)
    expect(current(popup)).to_contain_text("Ramadan")
    popup.locator(".cp-dot").last.click()
    expect(current(popup)).to_contain_text("RM12,345")
    current(popup).locator("[data-a=popin]").click()
    expect(popup.locator(".gd")).to_be_visible()
    assert phone.evaluate("() => Campaign350.read().selected") == "third"
    popup.locator("[data-a=back]").first.click()
    expect(app.locator(".cp-dot")).to_have_count(3)
    expect(current(app)).to_contain_text("Third festival")
    phone.evaluate("""() => Campaign350.update(data => {
        for (const key of ['cny','ram']) {
            data.prefs[key].disabled = true;
            data.prefs[key].noDiscover = true;
        }
    })""")
    start.click()
    expect(popup.locator(".pop")).to_contain_text("Third festival")
    expect(popup.locator("campaign-slider")).to_have_count(0)
    popup.locator("[data-a=unpop]").click()
    expect(app.locator("campaign-slider")).to_have_count(0)
    expect(app.locator(".cp-douglas")).to_contain_text("Third festival")
    phone.evaluate("""() => Campaign350.update(data => {
        data.prefs.ram.disabled = false;
        data.members.third = {m:'pre'};
    })""")
    start.click()
    expect(popup.locator(".cp-dot")).to_have_count(2)
    expect(current(popup)).to_contain_text("Ramadan")
    expect(popup.locator(".cp-card.cny .btn")).to_have_text("See your campaign")
    current(popup).locator("[data-a=popin]").click()
    expect(popup.locator(".gd")).to_be_visible()
    assert phone.evaluate("() => Campaign350.read().selected") == "ram"
    assert not errors, errors
    context.close()
    print("PASS Discover invitations and banners, centered dots, autoplay, touch, three campaigns, reduced motion and single offer")


def review(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 960})
    context.route("https://**/*", lambda route: route.abort())
    errors = []
    context.on("page", lambda page: page.on("pageerror", lambda error: errors.append(error)))
    context.set_default_timeout(7500)
    page = context.new_page()
    app = page.frame_locator("#a30")
    wallet = page.frame_locator("#w2")
    campaign = app.frame_locator(".cp-host iframe")

    def visit(path):
        page.goto(URL + path)
        page.locator("#loading").wait_for(state="detached", timeout=25000)

    def scenario(key):
        btn = page.locator(f'[data-campaign="{key}"]')
        btn.evaluate("b => {const group=b.closest('details'); if(group)group.open=true}")
        btn.click()

    visit("3.5.0/")
    expect(page.locator(".version-current a[href$='?scenario=campaign']")).to_have_count(1)
    expect(page.locator("#openDouglas, #douglasAdmin")).to_have_count(0)
    for renderer in (app, wallet):
        assert renderer.locator("#phone").evaluate("() => Campaign350.design") == "douglas"
    page.locator("#openCampaign").click()
    expect(page.locator("#festivalTitle")).to_have_text("Campaign scenarios")
    expect(campaign.locator(".pop")).to_contain_text("RM88,888")
    expect(campaign.locator("#phone[data-art]")).to_have_count(0)
    expect(campaign.locator(".disc,.nav")).to_have_count(0)
    expect(app.locator(".service-feed-categories + campaign-slider .cp-douglas")).to_have_count(2)
    campaign.locator("[data-a=unpop]").click()
    expect(app.locator(".cp-host")).to_have_count(0)
    app.locator('.cp-douglas.cny').click()
    expect(campaign.locator(".gd")).to_contain_text("How to take part")
    campaign.locator("[data-a=optin]").click()
    expect(campaign.locator("#tick")).to_be_disabled()
    campaign.locator("#tbox").evaluate("e=>e.scrollTop=e.scrollHeight")
    expect(campaign.locator("[data-a=join]")).to_be_disabled()
    campaign.locator("#tick").check()
    campaign.locator("[data-a=join]").click()
    expect(campaign.locator(".win")).to_contain_text("You’re in")
    expect(app.locator(".cp-host .bnav")).to_be_visible()
    campaign.locator("[data-a=back]").click()
    expect(app.locator(".cp-douglas.cny")).to_contain_text("See your campaign")
    page.locator("#openCampaign").click()
    expect(campaign.locator(".cp-dot")).to_have_count(2)
    expect(campaign.locator(".cp-card:not([inert])")).to_contain_text("Ramadan")
    expect(campaign.locator(".cp-card:not([inert])")).to_contain_text("Chinese New Year", timeout=3200)
    expect(campaign.locator(".cp-card.cny .due")).to_have_count(0)
    campaign.get_by_role("button", name="See your campaign").click()
    expect(campaign.locator(".win")).to_be_visible()
    campaign.locator("[data-a=back]").click()
    assert app.locator("#phone").evaluate("() => Campaign350.read().records.cny.length") == 1
    scenario("wallet")
    wallet.locator(".cp-douglas").click()
    original_member = wallet.frame_locator(".cp-host iframe")
    expect(original_member.locator(".win")).to_be_visible()
    scenario("mid")
    verify = original_member.locator('[data-go="kyc"]')
    for result in ["rejected", "approved"]:
        page.locator(f'[data-s="kyc"][data-v="{result}"]').first.evaluate("b=>b.click()")
        expect(verify).to_have_count(0 if result == "approved" else 1)
    page.locator('[data-s="wallet"][data-v="active"]').first.evaluate("b=>b.click()")
    scenario("mid")
    expect(original_member.locator("#phone[data-screen=leaderboard]")).to_be_visible()
    expect(verify).to_have_count(0)
    wallet.locator(".cp-host .bnav .scanbtn").click()
    wallet.locator("[data-s=scanSim]").first.click()
    wallet.locator('[data-k="festival-cny"]').click()
    for digit in "25":
        wallet.locator(f'[data-act=kp][data-k="{digit}"]').first.click()
    expect(wallet.locator(".cp-payment-note")).to_contain_text("RM250")
    wallet.locator("[data-act=walletPaymentGo]").first.click()
    wallet.locator("[data-act=walletScanReceipt]").first.click(timeout=12000)
    expect(wallet.locator(".tr-notice")).to_contain_text("RM250 added")
    wallet.locator(".cp-receipt").click()
    expect(original_member.locator(".body")).to_contain_text("Golden Lantern Dim Sum")
    expect(original_member.locator(".body")).to_contain_text("RM250")
    original_member.locator("[data-a=back]").click()
    expect(wallet.locator(".tr-notice")).to_be_visible()
    for key, note in [("personal", "do not count"), ("ordinary", "1×"), ("large", "receipt")]:
        scenario(key)
        expect(wallet.locator(".cp-payment-note")).to_contain_text(note)
    scenario("ram")
    expect(campaign.locator(".pop")).to_contain_text("RM100,000")
    scenario("cny")
    expect(campaign.locator('[data-tab="spending"]')).to_be_visible()
    for key in ["dayJoined", "low", "privacy", "friendlist", "partner",
                "sample", "uploaded", "unclear", "cap", "rank"]:
        scenario(key)
        expect(campaign.locator("#phone[data-screen]")).to_be_attached()
        assert campaign.locator("#scr").inner_text().strip(), key
    with context.expect_page() as popup:
        page.locator("#campaignAdmin").click()
    original_admin = popup.value
    original_admin.locator('[data-admin-scenario="campaigns"]').evaluate("b=>b.click()")
    assert original_admin.evaluate("Campaign350.design") == "douglas"
    original_root = original_admin.locator("#admin-campaigns")
    original_root.locator('[data-act="go-cny"]').first.click()
    expect(original_root.frame_locator("iframe").first.locator("#phone[data-screen]")).to_be_attached()
    expect(original_root.frame_locator("iframe").first.locator("#phone[data-art]")).to_have_count(0)
    original_root.locator('[data-act="people"]').first.click()
    original_root.locator("[name=q]").fill("YA-10350")
    original_root.locator('[data-act="user-0"]').first.click()
    expect(original_root.locator(".snap")).to_contain_text("Who can join")
    expect(original_root.locator(".miniLog")).to_contain_text("YA-10350")
    original_admin.close()
    print("PASS Douglas original, opt-in, return, admin consent and sample scenarios")
    backup = page.locator(".version-links details").filter(has_text="Jade Pass")
    backup.locator("summary").click()
    backup.locator("a[href$='?scenario=campaign-jade']").click()
    expect(page.locator("#festivalTitle")).to_have_text("Jade Pass · Backup")
    expect(campaign.locator("#phone[data-art=jade]")).to_be_attached()
    expect(campaign.locator(".pop")).to_contain_text("RM88,888")
    expect(app.locator(".cp-host > .status")).to_be_hidden()
    campaign.locator("[data-a=unpop]").click()
    app.locator(".cp-pass").click()
    expect(campaign.locator(".gd")).to_contain_text("How to take part")
    campaign.locator("[data-a=optin]").click()
    expect(campaign.locator("#tick")).to_be_disabled()
    expect(campaign.locator("[data-a=join]")).to_be_disabled()
    campaign.locator("[data-a=close]").click()
    campaign.locator("[data-a=optin]").click()
    campaign.locator("#tbox").evaluate("el => el.scrollTop=el.scrollHeight")
    expect(campaign.locator("#tick")).to_be_enabled()
    expect(campaign.locator("[data-a=join]")).to_be_disabled()
    campaign.locator("#tick").check()
    campaign.locator("[data-a=join]").click()
    expect(campaign.locator(".win")).to_contain_text("You’re in")
    expect(app.locator(".cp-host > .status")).to_be_visible()
    back = campaign.locator(".bar [data-a=back]")
    expect(back).to_have_css("width", "44px")
    expect(back).to_have_css("height", "44px")
    expect(back.locator("svg")).to_have_css("width", "24px")
    campaign.locator("[data-a=back]").click()
    expect(app.locator(".cp-pass")).to_contain_text("See your campaign")
    scenario("wallet")
    wallet.locator(".cp-pass").click()
    expect(wallet.frame_locator(".cp-host iframe").locator(".win")).to_contain_text("You’re in")
    scenario("mid")
    expect(wallet.frame_locator(".cp-host iframe").locator(".liveScore")).to_be_visible()
    scenario("dismiss")
    wallet.locator("#phone").evaluate("""() => {
        for (const [merchantId,status] of [['ali','Completed'],['mydin','Pending'],
            ['kopi','Completed'],['kopi','Completed']]) {
            window.__campaign.record({id:merchantId,merchantId,status,merchant:'Kopitiam Lee',amount:42});
        }
    }""")
    assert wallet.locator("#phone").evaluate("() => Campaign350.read().members.cny.txIds") == ["kopi"]
    wallet.locator(".cp-pass").click()
    member = wallet.frame_locator(".cp-host iframe")
    member.locator('[data-tab="spending"]').click()
    expect(member.locator(".body")).to_contain_text("Kopitiam Lee")
    print("PASS Discover, locked terms, cancel, opt-in, Wallet re-entry and simulated merchant activity")

    with context.expect_page() as popup:
        page.locator("#campaignAdmin").click()
    admin = popup.value
    admin.wait_for_load_state()
    assert admin.evaluate("Campaign350.design") == "jade"
    admin.locator(".admin-scenarios > summary").click()
    admin.locator('[data-admin-scenario="overview"]').click()
    admin.locator('.sidebar-item[href="#campaigns"]').click()
    root = admin.locator("#admin-campaigns")

    def action(key):
        root.locator(f'[data-act="{key}"]').first.click()

    action("go-cny")
    action("people")
    root.locator("[name=q]").fill("YA-10350")
    action("user-0")
    expect(root.locator(".snap")).to_contain_text("Who can join")
    expect(root.locator(".miniLog")).to_contain_text("YA-10350")
    action("people")
    action("live")
    action("index")
    action("blank")
    for name, value in [("title", "Lantern Week"), ("start", "2027-02-05"),
                        ("end", "2027-02-02"), ("prize", "12345"), ("min", "123")]:
        root.locator(f"[name={name}]").fill(value)
    action("appearance")
    expect(root.locator(".alert350")).to_be_visible()
    root.locator("[name=end]").fill("2027-03-01")
    action("save")
    action("index")
    root.get_by_text("Edit draft", exact=True).click()
    for step in ["appearance", "popup", "landing", "legal", "review"]:
        action(step)
    expect(root.locator(".alert350")).to_contain_text("Add the terms")
    root.locator("[name=terms]").fill("Read and accept these terms.")
    action("review")
    action("confirm")
    action("publish")
    expect(root.locator(".status350")).to_contain_text("published")
    page.locator("#openCampaign").click()
    expect(campaign.locator(".pop")).to_contain_text("RM12,345")
    campaign.locator("[data-a=popin]").click()
    campaign.locator("[data-a=optin]").click()
    expect(campaign.locator("#tick")).to_be_enabled()
    print("PASS consent snapshot, validation, draft, preview, publish and short terms")
    scenario("reset")
    expect(campaign.locator(".pop")).to_contain_text("RM88,888")
    scenario("ram")
    expect(campaign.locator(".pop")).to_contain_text("RM100,000")
    scenario("cny")
    for key in ["guide", "prize", "participate", "multiplier", "calc", "eligible", "faq",
                "footer", "terms", "opt", "read", "tick", "accepted", "new", "newopt",
                "kyc", "retry", "ended", "leaderboard", "spending", "friends", "shops",
                "location", "scan", "pay", "upload", "rush", "checking", "results", "noprize"]:
        scenario(key)
        expect(campaign.locator("#scr > *").first).to_be_attached()
        assert campaign.locator("#scr").evaluate("e=>e.innerText.trim().length>0"), key
        if key == "calc":
            before = campaign.locator("#gout").inner_text()
            campaign.locator("#gp").fill("5000")
            assert campaign.locator("#gout").inner_text() != before
        elif key == "location":
            campaign.locator("[data-a=loc]").click()
            expect(campaign.locator("#slist")).to_be_visible()
        elif key == "pay":
            campaign.locator("#amt").fill("45")
            campaign.locator("#paybtn").click()
            expect(campaign.locator("#phone")).to_have_attribute("data-screen", "paid")
        elif key == "upload":
            campaign.locator("[data-a=rcok]").first.click()
            expect(campaign.locator(".toast")).to_contain_text("Sample receipt uploaded")
        elif key == "friends":
            campaign.locator("[data-a=share]").click()
            expect(campaign.locator(".toast")).to_be_visible()
        elif key == "results":
            campaign.locator("[data-a=next]").click()
            expect(campaign.locator(".pop")).to_contain_text("RM100,000")
            scenario("cny")
    print("PASS post-join scenarios, calculator, location, simulated payment, sharing, receipt and results")
    visit("3.5.0/?scenario=campaign-jade")
    expect(campaign.locator(".pop")).to_be_visible()
    campaign.locator("[data-a=popin]").click()
    for width in (375, 320, 430):
        page.set_viewport_size({"width": width, "height": 760})
        expect(campaign.locator(".gd")).to_be_visible()
        assert campaign.locator(".gd").evaluate("e=>e.scrollWidth<=e.clientWidth+1"), width
    page.set_viewport_size({"width": 1440, "height": 960})
    page.locator(".version-current a[href$='?scenario=campaign']").click()
    expect(app.locator(".cp-douglas.cny")).to_contain_text("See your campaign")
    expect(app.locator(".cp-pass")).to_have_count(0)
    scenario("reset")
    expect(campaign.locator(".pop")).to_contain_text("RM88,888")
    visit("3.5.0/?scenario=campaign-douglas-ori")
    expect(page.locator(".version-current [aria-current=page]")).to_have_text("3.5.0 (Campaign)")
    expect(campaign.locator(".pop")).to_contain_text("RM88,888")
    expect(app.locator(".cp-host")).to_have_attribute("data-design", "douglas")
    visit("3.4.0/")
    expect(page.locator("#openCampaign")).to_have_count(0)
    assert not errors, errors
    print("PASS both seasons, scenario renders, deep link, mobile widths and 3.4.0 isolation")
    context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(channel="chrome", headless=True)
        review_sliders(chrome)
        review(chrome)
        chrome.close()
