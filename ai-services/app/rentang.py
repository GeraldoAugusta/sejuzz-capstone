"""Rentang estimasi cup dari sebaran yield per buah (persentil 10 sampai 90).

Sumber: app/data/yield_per_buah.json, dihasilkan oleh ml/02_latih_bandingkan.py.
Bila file tidak ada, rentang tidak ditampilkan (service tetap jalan).
"""
import json
import math
from pathlib import Path
from decimal import Decimal, ROUND_CEILING

_PATH = Path(__file__).parent / "data" / "yield_per_buah.json"
try:
    _DATA = json.loads(_PATH.read_text(encoding="utf-8"))
except (OSError, ValueError):
    _DATA = {}


def hitung_rentang(fruit: str, total_gram: float, gram_per_cup: float):
    y = _DATA.get("yield_per_buah", {}).get(fruit.strip().lower())
    if not y or not gram_per_cup or gram_per_cup <= 0:
        return None
    isi_min, isi_max = total_gram * y["p10"], total_gram * y["p90"]
    return {
        "cup_min": math.floor(isi_min / gram_per_cup + 1e-9),
        "cup_max": math.floor(isi_max / gram_per_cup + 1e-9),
        "isi_gram_min": round(isi_min, 2),
        "isi_gram_max": round(isi_max, 2),
        "persentil": "P10-P90",
        "jenis_data": _DATA.get("jenis_data", "tidak diketahui"),
    }

def rentang_kebutuhan(fruit: str, isi_g: float, berat_rata_rata_g: float):
    """Kisaran kebutuhan buah utuh untuk target cup: yield tinggi (P90) butuh paling sedikit, yield rendah (P10) paling banyak."""
    y = _DATA.get("yield_per_buah", {}).get(fruit.strip().lower())
    if not y or y["p10"] <= 0 or y["p90"] <= 0 or (berat_rata_rata_g is not None and berat_rata_rata_g <= 0):
        return None
    ceil1 = lambda g: float((Decimal(str(g)) / 100).to_integral_value(rounding=ROUND_CEILING) / 10)
    total_min, total_max = isi_g / y["p90"], isi_g / y["p10"]
    return {
        "kg_min": ceil1(total_min),
        "kg_max": ceil1(total_max),
        "buah_min": None if berat_rata_rata_g is None else math.ceil(total_min / berat_rata_rata_g - 1e-9),
        "buah_max": None if berat_rata_rata_g is None else math.ceil(total_max / berat_rata_rata_g - 1e-9),
        "persentil": "P10-P90",
        "jenis_data": _DATA.get("jenis_data", "tidak diketahui"),
    }