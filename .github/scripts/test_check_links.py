import tempfile
import unittest
from pathlib import Path
from check_links import scan, local_path, target_exists


class LinkTests(unittest.TestCase):
    def test_internal_external_and_query(self):
        base = "https://wiznova.nl/klas/index.html"
        self.assertEqual(local_path("../afbeelding%20é.png?v=2#x", base), "afbeelding é.png")
        self.assertEqual(local_path("//www.wiznova.nl/spellen/", base), "spellen/")
        self.assertEqual(local_path("https://jkorevaar67.github.io/", base), "")
        for url in ("#deel", "mailto:a@example.com", "https://example.com/a",
                    "data:image/png;base64,abc", "javascript:void(0)", "{{url}}"):
            self.assertIsNone(local_path(url, base))

    def test_targets_case_and_directory(self):
        files = {"index.html", "klas/index.html", "foto.png"}
        for path in ("", "klas/", "klas", "foto.png"):
            self.assertTrue(target_exists(path, files))
        self.assertFalse(target_exists("Foto.png", files))
        self.assertFalse(target_exists("leeg/", files))

    def test_scan_root_relative_base_and_missing(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "klas").mkdir()
            (root / "assets").mkdir()
            (root / "assets" / "foto.png").touch()
            (root / "index.html").write_text(
                '<a href="/klas/">Klas</a><script src="/missend.js?v=1"></script>'
                '<a href="https://extern.example/a">extern</a>'
                '<a href="#gedeelte">fragment</a>', encoding="utf-8")
            (root / "klas" / "index.html").write_text(
                '<base href="/assets/"><img src="foto.png"><img src="Foto.png">'
                '<a href="https://wiznova.nl/">Home</a>'
                '<a href="https://wiznova.nl/weg.html?token=verborgen">weg</a>',
                encoding="utf-8")
            pages, checked, missing, errors = scan(root)
            self.assertEqual(len(pages), 2)
            self.assertEqual(checked, 6)
            self.assertEqual(set(missing), {
                ("index.html", "missend.js"),
                ("klas/index.html", "assets/Foto.png"),
                ("klas/index.html", "weg.html"),
            })
            self.assertFalse(errors)

    def test_external_base(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "index.html").write_text(
                '<base href="https://example.com/"><img src="logo.png">',
                encoding="utf-8")
            self.assertEqual(scan(root)[1], 0)


if __name__ == "__main__":
    unittest.main()
