import unittest

from test_formatter import build_abbreviation_text, build_readable_text


class DisplayTests(unittest.TestCase):
    def test_numeric_edges(self):
        for mantissa, exponent, readable, abbreviated in [
            (1, -3, "0.001 (under a thousand)", "0.001"),
            (-0.5, 3, "-500 (under a thousand)", "-500"),
            (0, 3003, "0 (under a thousand)", "0"),
            (999.9999, 3, "1 Million", "1 M"),
            (1e308, -306, "100 (under a thousand)", "100"),
            (1e-300, 306, "1 Million", "1 M"),
            (1.0625, 6, "1.063 Million", "1.063 M"),
            (-1.0625, 6, "-1.062 Million", "-1.062 M"),
        ]:
            with self.subTest(mantissa=mantissa, exponent=exponent):
                self.assertEqual(build_readable_text(mantissa, exponent), readable)
                self.assertEqual(build_abbreviation_text(mantissa, exponent), abbreviated)
