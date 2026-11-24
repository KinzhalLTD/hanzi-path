// Optional signed-iOS QA adapter. This is not compiled into Expo Go.
// This adapter will only ever request Google's public rewarded test unit.
import ExpoModulesCore
import GoogleMobileAds
import UserMessagingPlatform
import UIKit

public final class HanziRewardedAdsModule: Module {
  public func definition() -> ModuleDefinition {
    Name("HanziRewardedAds")
    Constant("testOnly") { true }

    AsyncFunction("prepareRewarded") { (promise: Promise) -> Void in
      Task { @MainActor in
        guard let view = self.appContext?.utilities?.currentViewController() else {
          promise.resolve("unavailable")
          return
        }
        promise.resolve(await RewardedPresenter.shared.prepare(from: view))
      }
    }

    AsyncFunction("showRewarded") { (promise: Promise) -> Void in
      Task { @MainActor in
        guard let view = self.appContext?.utilities?.currentViewController() else {
          promise.resolve("unavailable")
          return
        }
        promise.resolve(await RewardedPresenter.shared.show(from: view))
      }
    }

    AsyncFunction("openPrivacyOptions") { (promise: Promise) -> Void in
      Task { @MainActor in
        guard let view = self.appContext?.utilities?.currentViewController() else {
          promise.resolve("unavailable")
          return
        }
        promise.resolve(await RewardedPresenter.shared.openPrivacyOptions(from: view))
      }
    }
  }
}

@MainActor
private final class RewardedPresenter: NSObject, FullScreenContentDelegate {
  static let shared = RewardedPresenter()
  private let testUnit = "ca-app-pub-3940256099942544/1712485313"
  private var busy = false
  private var initialized = false
  private var preparedAd: RewardedAd?
  private var currentAd: RewardedAd?
  private var completion: CheckedContinuation<String, Never>?
  private var didEarn = false

  private func refreshConsent() async throws {
    try await withCheckedThrowingContinuation { (callback: CheckedContinuation<Void, Error>) in
      ConsentInformation.shared.requestConsentInfoUpdate(with: RequestParameters()) { error in
        if let error { callback.resume(throwing: error) }
        else { callback.resume(returning: ()) }
      }
    }
  }

  func prepare(from view: UIViewController) async -> String {
    guard !busy, view.viewIfLoaded?.window != nil else { return "unavailable" }
    busy = true
    defer { busy = false }
    preparedAd = nil
    do {
      try await refreshConsent()
      try await ConsentForm.loadAndPresentIfRequired(from: view)
      guard ConsentInformation.shared.canRequestAds else { return "unavailable" }

      if !initialized {
        await withCheckedContinuation { (callback: CheckedContinuation<Void, Never>) in
          MobileAds.shared.start { _ in callback.resume(returning: ()) }
        }
        initialized = true
      }
      let request = Request()
      let extras = Extras()
      extras.additionalParameters = ["npa": "1"]
      request.register(extras)
      preparedAd = try await RewardedAd.load(with: testUnit, request: request)
      return "ready"
    } catch {
      return "unavailable"
    }
  }

  func show(from view: UIViewController) async -> String {
    guard !busy, view.viewIfLoaded?.window != nil, let ad = preparedAd else { return "unavailable" }
    busy = true
    defer { busy = false }
    preparedAd = nil
    do {
      try ad.canPresent(from: view)
      ad.fullScreenContentDelegate = self
      currentAd = ad
      didEarn = false
      return await withCheckedContinuation { continuation in
        completion = continuation
        ad.present(from: view) { [weak self, weak ad] in
          guard let self, let ad, self.currentAd === ad else { return }
          self.didEarn = true
        }
      }
    } catch {
      currentAd = nil
      return "unavailable"
    }
  }

  func openPrivacyOptions(from view: UIViewController) async -> String {
    guard !busy, view.viewIfLoaded?.window != nil else { return "unavailable" }
    busy = true
    defer { busy = false }
    preparedAd = nil
    do {
      try await refreshConsent()
      guard ConsentInformation.shared.privacyOptionsRequirementStatus == .required else { return "not-required" }
      try await ConsentForm.presentPrivacyOptionsForm(from: view)
      return "opened"
    } catch {
      return "unavailable"
    }
  }

  func adDidDismissFullScreenContent(_ ad: FullScreenPresentingAd) {
    guard let currentAd, (ad as AnyObject) === currentAd else { return }
    finish(didEarn ? "earned" : "dismissed")
  }

  func ad(_ ad: FullScreenPresentingAd, didFailToPresentFullScreenContentWithError error: Error) {
    guard let currentAd, (ad as AnyObject) === currentAd else { return }
    finish(didEarn ? "earned" : "unavailable")
  }

  private func finish(_ status: String) {
    let callback = completion
    completion = nil
    currentAd = nil
    didEarn = false
    callback?.resume(returning: status)
  }
}
