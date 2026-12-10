from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator


class CalculateRequest(BaseModel):
    model_config = ConfigDict(json_schema_extra={"examples": [
        {"fruit": "semangka", "amount": 10, "unit": "kg", "cup_size": "small", "gram_per_cup": 200}]})

    fruit: str = Field(..., examples=["semangka"])
    amount: float = Field(..., gt=0, examples=[10])
    unit: Literal["kg", "buah"] = "kg"
    cup_size: Literal["small", "large"] = "small"
    gram_per_cup: Optional[float] = Field(
        None, gt=0, description="Opsional: takaran gram per cup, menimpa data takaran di service.")


class RentangEstimasi(BaseModel):
    cup_min: int
    cup_max: int
    isi_gram_min: float
    isi_gram_max: float
    persentil: str = Field(..., description="Dasar rentang, mis. P10-P90 dari sebaran yield per buah")
    jenis_data: str = Field(..., description="simulasi / nyata: asal data sebaran yield")


class CalculateResponse(BaseModel):
    fruit: str
    cup_size: str
    berat_total_gram: float
    berat_kulit_gram: float
    berat_isi_gram: float
    gram_per_cup: float
    jumlah_cup: int
    sisa_buah_gram: float
    rentang: Optional[RentangEstimasi] = Field(None, description="Opsional: kisaran wajar jumlah cup")


class ErrorBody(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    error: ErrorBody


class FruitsResponse(BaseModel):
    fruits: list[str]


class ExplainResponse(BaseModel):
    calculation: CalculateResponse
    explanation: str
    source: Literal["llm", "fallback"] = Field(..., description="llm = dijelaskan model AI, fallback = balasan template")
    model: Optional[str] = Field(None, description="Nama model bila source = llm")


class ChatRequest(BaseModel):
    model_config = ConfigDict(json_schema_extra={"examples": [
        {"message": "5 kilo semangka jadi berapa cup large?",
         "takaran": {"semangka": {"small": 200, "large": 250}, "melon": {"small": 200, "large": 250}}}]})

    message: str = Field(..., min_length=1, max_length=300, examples=["5 kilo semangka jadi berapa cup large?"])
    takaran: Optional[dict[str, dict[str, float]]] = Field(
        None,
        description="Opsional, diisi backend dari database: takaran gram per cup per buah, "
                    'mis. {"semangka": {"small": 200, "large": 250}}. Diutamakan di atas takaran bawaan service.',
    )

    @field_validator("takaran")
    @classmethod
    def _takaran_valid(cls, v):
        for buah, d in (v or {}).items():
            for ukuran, gram in d.items():
                if ukuran not in ("small", "large") or gram <= 0:
                    raise ValueError(f"takaran {buah}.{ukuran} tidak valid")
        return v


class RagInfo(BaseModel):
    sumber: list[str] = Field(..., description="Id potongan basis pengetahuan yang dipakai menjawab")
    skor: float = Field(..., description="Kemiripan (cosine) potongan teratas, 0-1")
    mesin: Literal["faiss", "python"] = Field(..., description="Mesin pencari vektor yang dipakai")
    embedding: str = Field(..., description="Nama model embedding")


class FaqRequest(BaseModel):
    model_config = ConfigDict(json_schema_extra={"examples": [{"question": "kenapa hasilnya ada kisaran cup?"}]})
    question: str = Field(..., min_length=1, max_length=300)


class FaqResponse(BaseModel):
    status: Literal["answered", "not_found"]
    answer: str
    rag: Optional[RagInfo] = None
    model: Optional[str] = None
    alasan: Optional[str] = Field(None, description="ok, atau sebab not_found: indeks_tidak_ada, embedding_gagal, skor_rendah, tidak_ada_jawaban, llm_gagal, angka_tidak_cocok")
    skor: Optional[float] = Field(None, description="Kemiripan potongan teratas (0-1) bila sempat dihitung")
    detail: Optional[str] = Field(None, description="Keterangan singkat penyebab (tanpa rahasia)")


class RentangKebutuhan(BaseModel):
    kg_min: float
    kg_max: float
    buah_min: Optional[int] = None
    buah_max: Optional[int] = None
    persentil: str = Field(..., description="Dasar rentang, mis. P10-P90 dari sebaran yield per buah")
    jenis_data: str


class KebutuhanRequest(BaseModel):
    model_config = ConfigDict(json_schema_extra={"examples": [
        {"fruit": "mangga", "target_cup": 20, "cup_size": "small", "gram_per_cup": 200}]})
    fruit: str
    target_cup: int = Field(..., gt=0, le=100000)
    cup_size: Literal["small", "large"] = "small"
    gram_per_cup: Optional[float] = Field(None, gt=0, description="Opsional: takaran gram per cup dari backend")


class KebutuhanHasil(BaseModel):
    fruit: str
    cup_size: str
    target_cup: int
    gram_per_cup: float
    berat_isi_dibutuhkan_gram: float
    berat_total_gram: float
    kebutuhan_kg: float = Field(..., description="Berat buah utuh yang disarankan, dibulatkan ke atas ke 0,1 kg")
    jumlah_buah: Optional[int] = Field(None, description="Kosong untuk buah tanpa berat rata-rata (mis. Mix Berry)")
    rentang: Optional[RentangKebutuhan] = None


class ChatResponse(BaseModel):
    intent: str
    status: Literal["answered", "need_more_info", "refused"]
    reply: str
    calculation: Optional[CalculateResponse] = None
    missing: list[str] = []
    extraction: dict
    extraction_source: Literal["llm", "rules", "none"]
    explanation_source: Optional[Literal["llm", "fallback"]] = None
    model: Optional[str] = None
    intent_source: Optional[Literal["classifier", "llm", "rules"]] = Field(None, description="Siapa yang menentukan intent")
    intent_confidence: Optional[float] = Field(None, description="Keyakinan classifier (0-1) bila tersedia")
    rag: Optional[RagInfo] = Field(None, description="Terisi bila jawaban panduan berasal dari RAG")
    kebutuhan: Optional[list[KebutuhanHasil]] = Field(None, description="Terisi untuk intent hitung_kebutuhan (satu atau dua ukuran cup)")
