import json

import pytest

from app import chat, llm, nlu, service, store

TARGET = (1, 2, 3, 5, 10, 20, 37, 50, 100)


@pytest.mark.parametrize("buah", store.list_fruits())
def test_konsisten_dengan_hitung_maju(buah):
    """Hasil hitung mundur harus cukup untuk target, dan 0,1 kg lebih sedikit sudah tidak cukup."""
    for ukuran in ("small", "large"):
        for t in TARGET:
            k, err = service.run_kebutuhan(buah, t, ukuran)
            assert err is None
            kg = k["kebutuhan_kg"]
            maju, _ = service.run_calculation(buah, kg, "kg", ukuran)
            assert maju["jumlah_cup"] >= t, (buah, ukuran, t, kg)
            if kg > 0.1:
                kurang, _ = service.run_calculation(buah, round(kg - 0.1, 1), "kg", ukuran)
                assert kurang["jumlah_cup"] < t, (buah, ukuran, t, kg)


@pytest.mark.parametrize("buah", store.list_fruits())
def test_rentang_membungkus_kebutuhan(buah):
    k, _ = service.run_kebutuhan(buah, 20, "small")
    r = k["rentang"]
    if r is None:  # buah tanpa data timbang (Mix Berry) memang tidak punya rentang
        assert buah == "mix berry"
        return
    assert r["kg_min"] <= k["kebutuhan_kg"] <= r["kg_max"]
    if k["jumlah_buah"] is not None:
        assert r["buah_min"] <= k["jumlah_buah"] <= r["buah_max"]


def test_takaran_dari_backend_mengubah_kebutuhan():
    a, _ = service.run_kebutuhan("mangga", 20, "small", 200)
    b, _ = service.run_kebutuhan("mangga", 20, "small", 400)
    assert b["kebutuhan_kg"] > a["kebutuhan_kg"] and a["berat_isi_dibutuhkan_gram"] == 4000.0


@pytest.mark.parametrize("target", [0, -1, 2.5, "abc", None, True, 100001])
def test_target_tidak_valid(target):
    hasil, err = service.run_kebutuhan("mangga", target, "small")
    assert hasil is None and err["code"] == "INVALID_TARGET" and err["status"] == 400


def test_buah_dan_ukuran_tidak_valid():
    assert service.run_kebutuhan("durian", 5, "small")[1]["status"] == 404
    assert service.run_kebutuhan("mangga", 5, "medium")[1]["code"] == "INVALID_CUP_SIZE"


@pytest.mark.parametrize("kalimat,fruit,target,ukuran", [
    ("butuh brp mangga untuk 20cup?", "mangga", 20, None),
    ("butuh berapa kg mangga untuk 20 cup large", "mangga", 20, "large"),
    ("mangga buat 20 cup perlu berapa kg", "mangga", 20, None),
    ("mau bikin 20 cup jus mangga, bahannya berapa", "mangga", 20, None),
    ("20 cup melon besar berapa kg", "melon", 20, "large"),
    ("siapin 15 gelas semangka kira2 butuh berapa buah", "semangka", 15, None),
    ("lima cup nanas butuh berapa kg", "nanas", 5, None),
    ("mau siapin 20 cup ukuran medium, kira-kira perlu berapa kg pepaya?", "pepaya", 20, None),
    ("untuk 30 cup small dan large mangga butuh berapa kg", "mangga", 30, None),
])
def test_deteksi_hitung_mundur(kalimat, fruit, target, ukuran):
    r = nlu.extract_kebutuhan(kalimat)
    assert r is not None and (r["fruit"], r["target_cup"], r["cup_size"]) == (fruit, target, ukuran)


@pytest.mark.parametrize("kalimat", [
    "takaran mangga per cup berapa gram", "1 cup small mangga berapa gram", "takaran mangga 3 cup berapa gram",
    "5 kg mangga jadi berapa cup large", "berapa cup dari 5 kilo mangga", "mangga 3 buah jadi berapa cup",
    "siapa presiden indonesia", "berapa harga mangga untuk 20 cup", "berapa untung jual 20 cup jus mangga",
    "gimana cara ubah takaran", "1 cup mangga butuh berapa gram", "butuh berapa kg mangga", "20 cup",
])
def test_tidak_menyambar_pertanyaan_lain(kalimat):
    assert nlu.extract_kebutuhan(kalimat) is None


@pytest.fixture
def llm_mati(monkeypatch):
    def gagal(*a, **k):
        raise llm.LLMError("mati")
    monkeypatch.setattr(llm, "generate", gagal)


def test_chat_dua_ukuran_bila_ukuran_tidak_disebut(llm_mati):
    r = chat.handle_message("butuh brp mangga untuk 20cup?")
    assert r["status"] == "answered" and r["intent"] == "hitung_kebutuhan" and r["intent_source"] == "rules"
    assert len(r["kebutuhan"]) == 2 and {k["cup_size"] for k in r["kebutuhan"]} == {"small", "large"}
    assert "small" in r["reply"] and "large" in r["reply"] and "kg" in r["reply"] and r["extraction"]["target_cup"] == 20
    assert r["calculation"] is None


def test_chat_satu_ukuran(llm_mati):
    r = chat.handle_message("butuh berapa kg mangga untuk 20 cup large")
    assert len(r["kebutuhan"]) == 1 and r["kebutuhan"][0]["cup_size"] == "large" and r["kebutuhan"][0]["target_cup"] == 20


def test_chat_takaran_dari_backend(llm_mati):
    r = chat.handle_message("butuh berapa kg mangga untuk 20 cup large", takaran={"mangga": {"large": 500}})
    assert r["kebutuhan"][0]["gram_per_cup"] == 500.0 and r["kebutuhan"][0]["berat_isi_dibutuhkan_gram"] == 10000.0


def test_chat_buah_belum_disebut_ditanya_balik(llm_mati):
    r = chat.handle_message("butuh berapa kg untuk 20 cup")
    assert r["status"] == "need_more_info" and r["missing"] == ["fruit"] and r["intent"] == "hitung_kebutuhan"


def test_chat_hitung_mundur_lewat_llm_bila_aturan_tidak_menangkap(monkeypatch):
    kalimat = "kalau mau jualan dua puluh cup mangga, belanjanya segimana"
    monkeypatch.setattr(llm, "generate", lambda *a, **k: (json.dumps(
        {"intent": "hitung_kebutuhan", "fruit": "mangga", "amount": None, "unit": None, "cup_size": "small", "target_cup": 20}), "m"))
    assert nlu.extract_kebutuhan(kalimat) is None  # aturan tidak menangkap, jadi LLM yang memutuskan
    r = chat.handle_message(kalimat)
    assert r["intent"] == "hitung_kebutuhan" and r["intent_source"] == "llm" and r["kebutuhan"][0]["target_cup"] == 20


def test_pertanyaan_lama_tidak_berubah(llm_mati):
    assert chat.handle_message("takaran mangga per cup berapa gram")["intent"] == "cek_takaran"
    r = chat.handle_message("5 kg mangga cup large")
    assert r["intent"] == "hitung_estimasi" and r["calculation"]["jumlah_cup"] > 0 and r["kebutuhan"] is None
