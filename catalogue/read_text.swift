// Reads the visible text in images (macOS text recognition). One line per image: path, tab, texts separated by " / ".
import AppKit; import Foundation; import Vision
for path in CommandLine.arguments.dropFirst() { autoreleasepool {  // one at a time: run in parallel, the macOS engine hangs
  guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil), let image = CGImageSourceCreateImageAtIndex(src, 0, nil) else { return }
  let request = VNRecognizeTextRequest(); request.recognitionLevel = .accurate;
  try? VNImageRequestHandler(cgImage: image).perform([request])
  let texts = (request.results ?? []).compactMap { $0.topCandidates(1).first }.filter { $0.confidence >= 0.3 }.map { $0.string }
  print("\(path)\t\(texts.joined(separator: " / "))")
}}
