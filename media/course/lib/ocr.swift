// OCR every image passed on the command line with the macOS Vision framework; prints "FILE<TAB>text" lines.
import Foundation
import Vision
import AppKit
for p in CommandLine.arguments.dropFirst() {
  guard let img = NSImage(contentsOfFile: p), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
  let req = VNRecognizeTextRequest()
  req.recognitionLevel = .accurate
  req.usesLanguageCorrection = false
  try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
  for o in req.results ?? [] { if let t = o.topCandidates(1).first { print("\((p as NSString).lastPathComponent)\t\(t.string)") } }
}
