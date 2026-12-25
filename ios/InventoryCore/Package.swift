// swift-tools-version: 6.0
import PackageDescription

let package = Package(
  name: "InventoryCore",
  platforms: [.iOS(.v17), .macOS(.v14)],
  products: [.library(name: "InventoryCore", targets: ["InventoryCore"])],
  targets: [
    .target(name: "InventoryCore"),
    .testTarget(name: "InventoryCoreTests", dependencies: ["InventoryCore"]),
  ]
)
