import pytest

from app import chat, llm, service, store


@pytest.fixture
def llm_mati(monkeypatch):
    def gagal(*a, **k):
        raise llm.LLMError("mati")
    monkeypatch.setattr(llm, "generate", gagal)


def test_mix_berry_ada_di_daftar():
    assert "mix berry" in store.list_fruits()
    assert store.get_fruit("Mix Berry")["berat_rata_rata_gram"] is None


def test_hitung_dalam_kg_berfungsi_tanpa_rentang():
    h, err = service.run_calculation("mix berry", 2, "kg", "small")
    assert err is None and h["jumlah_cup"] > 0 and h["rentang"] is None
    assert h["berat_isi_gram"] == pytest.approx(2000 * (1 - 0.0501), rel=1e-3)


def test_satuan_buah_ditolak_jelas():
    hasil, err = service.run_calculation("mix berry", 3, "buah", "small")
    assert hasil is None and err["code"] == "UNIT_NOT_SUPPORTED" and "kg" in err["message"] and err["status"] == 400


def test_hitung_mundur_tanpa_jumlah_buah_dan_rentang():
    k, err = service.run_kebutuhan("mix berry", 20, "large")
    assert err is None and k["kebutuhan_kg"] > 0 and k["jumlah_buah"] is None and k["rentang"] is None


def test_hitung_mundur_konsisten_dengan_hitung_maju():
    for ukuran in ("small", "large"):
        for t in (1, 5, 20, 100):
            k, _ = service.run_kebutuhan("mix berry", t, ukuran)
            maju, _ = service.run_calculation("mix berry", k["kebutuhan_kg"], "kg", ukuran)
            assert maju["jumlah_cup"] >= t


def test_chat_hitung_dalam_kg(llm_mati):
    r = chat.handle_message("5 kg mix berry cup large")
    assert r["status"] == "answered" and r["calculation"]["fruit"] == "mix berry" and r["calculation"]["jumlah_cup"] > 0


def test_chat_satuan_buah_menyebut_alasan(llm_mati):
    r = chat.handle_message("3 buah mix berry cup large")
    assert r["status"] == "need_more_info" and "kg" in r["reply"]


def test_chat_hitung_mundur_tanpa_kata_buah_berat_rata(llm_mati):
    r = chat.handle_message("butuh brp mix berry untuk 20 cup large")
    assert r["status"] == "answered" and "kg" in r["reply"] and "kira-kira" not in r["reply"]


def test_chat_susut_dan_takaran_tidak_error(llm_mati):
    s = chat.handle_message("mix berry susutnya berapa persen")
    assert s["status"] == "answered" and "5,01" in s["reply"] and "rentang data" not in s["reply"]
    assert chat.handle_message("takaran mix berry per cup berapa gram")["status"] == "answered"
