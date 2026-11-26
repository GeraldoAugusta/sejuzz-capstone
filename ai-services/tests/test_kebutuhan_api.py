from fastapi.testclient import TestClient

from app import llm
from app.main import app

c = TestClient(app)
URL = "/api/v1/calculate/reverse"


def test_reverse_ok():
    r = c.post(URL, json={"fruit": "mangga", "target_cup": 20, "cup_size": "small", "gram_per_cup": 200})
    j = r.json()
    assert r.status_code == 200 and j["target_cup"] == 20 and j["berat_isi_dibutuhkan_gram"] == 4000.0
    assert j["kebutuhan_kg"] > 0 and j["jumlah_buah"] > 0 and j["rentang"]["kg_min"] <= j["kebutuhan_kg"] <= j["rentang"]["kg_max"]


def test_reverse_takaran_bawaan_dan_ukuran_large():
    a = c.post(URL, json={"fruit": "mangga", "target_cup": 20, "cup_size": "small"}).json()
    b = c.post(URL, json={"fruit": "mangga", "target_cup": 20, "cup_size": "large"}).json()
    assert b["kebutuhan_kg"] > a["kebutuhan_kg"]


def test_reverse_buah_tidak_ada():
    r = c.post(URL, json={"fruit": "durian", "target_cup": 5})
    assert r.status_code == 404 and r.json()["error"]["code"] == "FRUIT_NOT_FOUND"


def test_reverse_input_salah():
    for body in ({"fruit": "mangga", "target_cup": 0}, {"fruit": "mangga", "target_cup": -3}, {"fruit": "mangga", "target_cup": 2.5},
                 {"fruit": "mangga"}, {"fruit": "mangga", "target_cup": 5, "cup_size": "medium"}):
        r = c.post(URL, json=body)
        assert r.status_code == 422 and r.json()["error"]["code"] == "VALIDATION_ERROR"


def test_chat_endpoint_hitung_mundur(monkeypatch):
    def gagal(*a, **k):
        raise llm.LLMError("mati")
    monkeypatch.setattr(llm, "generate", gagal)
    r = c.post("/api/v1/ai/chat", json={"message": "butuh brp mangga untuk 20cup?"})
    j = r.json()
    assert r.status_code == 200 and j["intent"] == "hitung_kebutuhan" and len(j["kebutuhan"]) == 2
