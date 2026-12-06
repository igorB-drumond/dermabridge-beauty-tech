from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI(
    title="DermaBridge AI Engine - L'Oréal Brandstorm 2027",
    description="Motor de pré-triagem dermatológica ética, protocolos por fototipo e inteligência B2B2C."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TriageRequest(BaseModel):
    professional_role: str          # "barber_stylist" ou "aesthetician"
    fitzpatrick_type: int           # 1 a 6
    concern: str                    # "dandruff_oil", "hair_thinning", "post_peeling", "beard_folliculitis"
    red_flags: List[str]            # Ex: ["severe_inflammation", "bleeding_lesion", "rapid_patch_loss"]
    client_name: str

class ProductRecommendation(BaseModel):
    brand: str
    product_name: str
    step: str
    price_usd: float
    refill_available: bool
    rationale: str

class TriageResponse(BaseModel):
    status: str                     # "SAFE_OTC_PROTOCOL" ou "MEDICAL_REFERRAL_REQUIRED"
    risk_level: str
    phototype_note: str
    clinical_alert: Optional[str] = None
    products: List[ProductRecommendation]
    affiliate_commission_usd: float
    follow_up_days: int

@app.post("/api/triage", response_model=TriageResponse)
def evaluate_skin_scalp(data: TriageRequest):
    # 1. Trava Ética e Supervisão Humana: sinais clínicos bloqueiam venda cosmética
    if len(data.red_flags) > 0:
        return TriageResponse(
            status="MEDICAL_REFERRAL_REQUIRED",
            risk_level="Avaliação Dermatológica Recomendada",
            phototype_note=f"Tom de pele selecionado: Fototipo {data.fitzpatrick_type}.",
            clinical_alert=(
                "Os sinais observados precisam ser avaliados por um dermatologista "
                "antes do uso de produtos cosméticos."
            ),
            products=[],
            affiliate_commission_usd=0.0,
            follow_up_days=7
        )

    if data.fitzpatrick_type >= 4:
        phototype_note = (
            f"Fototipo {data.fitzpatrick_type}: cuidado voltado ao controle da sensibilidade "
            "e proteção solar invisível para evitar manchas."
        )
    else:
        phototype_note = (
            f"Fototipo {data.fitzpatrick_type}: foco em hidratação de barreira e proteção solar diária."
        )

    # 3. Motor de Protocolos Não Clínicos por Habilitação Profissional
    protocols = {
        "dandruff_oil": [
            ProductRecommendation(
                brand="CeraVe",
                product_name="Shampoo Anticaspa Hidratante (3 Ceramidas Essenciais)",
                step="Limpeza Terapêutica",
                price_usd=18.0,
                refill_available=True,
                rationale="Elimina a descamação sem agredir a barreira do couro cabeludo nem causar efeito rebote."
            ),
            ProductRecommendation(
                brand="Vichy Dercos",
                product_name="Sérum Capilar Equilibrante",
                step="Manutenção Diária",
                price_usd=34.0,
                refill_available=True,
                rationale="Controla o microbioma e a oleosidade entre as visitas à barbearia."
            )
        ],
        "hair_thinning": [
            ProductRecommendation(
                brand="Vichy Dercos",
                product_name="Energy+ Shampoo Estimulante (Niacinamida)",
                step="Preparo do Couro Cabeludo",
                price_usd=24.0,
                refill_available=True,
                rationale="Fortalece a fibra capilar e prepara o folículo."
            ),
            ProductRecommendation(
                brand="Vichy Dercos",
                product_name="Aminexil R.E.G.E.N. Booster",
                step="Tratamento de Longevidade Capilar",
                price_usd=48.0,
                refill_available=False,
                rationale="Atua na ancoragem do fio e densidade capilar com acompanhamento visual de 90 dias."
            )
        ],
        "post_peeling": [
            ProductRecommendation(
                brand="La Roche-Posay",
                product_name="Cicaplast Baume B5+",
                step="Reparação Pós-Procedimento",
                price_usd=22.0,
                refill_available=False,
                rationale="Acelera a recuperação da barreira epidérmica após procedimentos estéticos não invasivos."
            ),
            ProductRecommendation(
                brand="La Roche-Posay",
                product_name="Anthelios UVMUNE 400 Fluido Invisível FPS 50+",
                step="Fotoproteção Obrigatória",
                price_usd=29.0,
                refill_available=False,
                rationale="Proteção contra raios UVA ultralongo sem resíduo branco em nenhum tom de pele."
            )
        ],
        "beard_folliculitis": [
            ProductRecommendation(
                brand="CeraVe",
                product_name="Gel de Limpeza Controle de Imperfeições (Ácido Salicílico 2%)",
                step="Higienização Pré/Pós-Barba",
                price_usd=19.0,
                refill_available=True,
                rationale="Desobstrui poros e previne pelos encravados preservando a hidratação da pele."
            ),
            ProductRecommendation(
                brand="La Roche-Posay",
                product_name="Effaclar Duo+M",
                step="Cuidado Calmante",
                price_usd=32.0,
                refill_available=False,
                rationale="Reduz vermelhidão e marcas pós-barba."
            )
        ]
    }

    selected_products = protocols.get(data.concern, protocols["dandruff_oil"])
    total_value = sum(p.price_usd for p in selected_products)
    commission = round(total_value * 0.15, 2)  # 15% de comissão recorrente para o afiliado certificado

    return TriageResponse(
        status="SAFE_OTC_PROTOCOL",
        risk_level="Baixo - Cuidado Dermocosmético Preventivo",
        phototype_note=phototype_note,
        products=selected_products,
        affiliate_commission_usd=commission,
        follow_up_days=30
    )

@app.get("/api/b2b-metrics")
def get_b2b_dashboard():
    return {
        "certification_status": "Afiliado Certificado L'Oréal (Nível 1 & 2 Ativos)",
        "monthly_commission_usd": 485.50,
        "active_passports_90d": 42,
        "medical_referrals_sent": 6,
        "refill_plastic_saved_kg": 14.8,
        "backbar_inventory": [
            {"product": "Vichy Dercos Anticaspa Refil 500ml", "level_percent": 78, "status": "OK"},
            {"product": "CeraVe Gel de Limpeza Refil 473ml", "level_percent": 22, "status": "Repor Refil"},
            {"product": "La Roche-Posay Cicaplast Pro Cabine", "level_percent": 65, "status": "OK"}
        ]
    }