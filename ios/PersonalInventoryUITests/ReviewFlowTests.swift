import XCTest

@MainActor
final class ReviewFlowTests: XCTestCase {
  private func launch(_ arguments: String...) -> XCUIApplication {
    continueAfterFailure = false
    let app = XCUIApplication()
    app.launchArguments = ["-fixtures", "-AppleLanguages", "(nb)", "-AppleLocale", "nb_NO"] + arguments
    app.launch()
    return app
  }

  private func capture(_ app: XCUIApplication, _ name: String) {
    let attachment = XCTAttachment(screenshot: app.screenshot())
    attachment.name = name
    attachment.lifetime = .keepAlways
    add(attachment)
  }

  private func exceptionRow(in app: XCUIApplication) -> XCUIElement {
    app.buttons.matching(NSPredicate(format: "label CONTAINS 'Bookingbekreftelse'")).firstMatch
  }

  func testLoginSendsLink() throws {
    let app = launch("-signed-out")
    XCTAssertTrue(app.staticTexts["Alt ditt, samlet."].waitForExistence(timeout: 10))
    XCTAssertFalse(app.buttons["Send innloggingslenke"].isEnabled)
    XCTAssertTrue(app.buttons["Fortsett med Google"].exists)
    XCTAssertTrue(app.buttons["Fortsett med GitHub"].exists)
    capture(app, "login")
    try app.performAccessibilityAudit()

    let email = app.textFields["E-postadresse"]
    email.tap()
    email.typeText("ole@example.no")
    app.buttons["Send innloggingslenke"].tap()
    XCTAssertTrue(app.staticTexts["Innloggingslenke sendt"].waitForExistence(timeout: 5))
  }

  func testApprovingAnExceptionEmptiesTheQueue() throws {
    let app = launch()
    XCTAssertTrue(app.staticTexts["383"].waitForExistence(timeout: 10))
    capture(app, "oversikt")
    try app.performAccessibilityAudit()

    app.buttons["Se unntak"].tap()
    let row = exceptionRow(in: app)
    XCTAssertTrue(row.waitForExistence(timeout: 5))
    capture(app, "unntak")
    try app.performAccessibilityAudit()

    row.tap()
    XCTAssertTrue(app.navigationBars["Vurder e-post"].waitForExistence(timeout: 5))
    capture(app, "vurder")
    try app.performAccessibilityAudit()

    app.buttons["Godkjenn"].tap()
    XCTAssertTrue(app.staticTexts["Ingen treff"].waitForExistence(timeout: 5))
  }

  func testFailedDecisionKeepsTheReviewOpen() {
    let app = launch("-failing-decisions")
    let tab = app.tabBars.buttons["Unntak"]
    XCTAssertTrue(tab.waitForExistence(timeout: 10))
    tab.tap()
    let row = exceptionRow(in: app)
    XCTAssertTrue(row.waitForExistence(timeout: 10))
    row.tap()
    app.buttons["Avvis"].tap()
    XCTAssertTrue(app.staticTexts["Beslutningen ble ikke lagret"].waitForExistence(timeout: 5))
    XCTAssertTrue(app.navigationBars["Vurder e-post"].exists)
  }

  func testSigningOutReturnsToLogin() {
    let app = launch()
    let account = app.buttons["Konto"]
    XCTAssertTrue(account.waitForExistence(timeout: 10))
    account.tap()
    app.buttons["Logg ut"].tap()
    XCTAssertTrue(app.staticTexts["Alt ditt, samlet."].waitForExistence(timeout: 5))
  }
}
