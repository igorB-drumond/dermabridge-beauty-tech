import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, AlertTriangle, Scissors, Sparkles, QrCode,
  TrendingUp, Recycle, UserCheck, Stethoscope, Camera, CheckCircle2
} from 'lucide-react';

const FITZPATRICK_SCALE = [
  { type: 1, label: 'I', color: '#F6EDE4', desc: 'Muito clara' },
  { type: 2, label: 'II', color: '#F3E7DB', desc: 'Clara' },
  { type: 3, label: 'III', color: '#E5C298', desc: 'Morena clara' },
  { type: 4, label: 'IV', color: '#C68642', desc: 'Morena moderada' },
  { type: 5, label: 'V', color: '#8D5524', desc: 'Negra clara/média' },
  { type: 6, label: 'VI', color: '#4B2E1E', desc: 'Negra retinta' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('chair'); // 'chair' | 'passport' | 'erp'
  const [role, setRole] = useState('barber_stylist');
  const [fitzpatrick, setFitzpatrick] = useState(4);
  const [concern, setConcern] = useState('dandruff_oil');
  const [redFlags, setRedFlags] = useState([]);
  const [clientName, setClientName] = useState('Lucas Mendes');
  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [erpData, setErpData] = useState(null);

  useEffect(() => {
    fetch('http://localhost:8000/api/b2b-metrics')
      .then((res) => res.json())
      .then((data) => setErpData(data))
      .catch(() => {
        setErpData({
          certification_status: "Afiliado Certificado L'Oréal (Nível 1 & 2 Ativos)",
          monthly_commission_usd: 485.5,
          active_passports_90d: 42,
          medical_referrals_sent: 6,
          refill_plastic_saved_kg: 14.8,
          backbar_inventory: [
            { product: 'Vichy Dercos Anticaspa Refil 500ml', level_percent: 78, status: 'OK' },
            { product: 'CeraVe Gel de Limpeza Refil 473ml', level_percent: 22, status: 'Repor Refil' },
            { product: 'La Roche-Posay Cicaplast Pro Cabine', level_percent: 65, status: 'OK' },
          ],
        });
      });
  }, []);

  const toggleRedFlag = (flag) => {
    setRedFlags((prev) =>
      prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]
    );
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const runTriage = async () => {
    setLoading(true);
    const payload = {
      professional_role: role,
      fitzpatrick_type: fitzpatrick,
      concern,
      red_flags: redFlags,
      client_name: clientName,
    };

    try {
      const response = await fetch('http://localhost:8000/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      setResult(data);
    } catch {
      // Fallback local caso o servidor Python não esteja ativo no momento
      if (redFlags.length > 0) {
        setResult({
          status: 'MEDICAL_REFERRAL_REQUIRED',
          risk_level: 'Alto - Sinais de Alerta Clínico',
          phototype_note: `Fototipo Fitzpatrick ${fitzpatrick} registrado para triagem médica.`,
          clinical_alert:
            'Sinais inflamatórios ou lesões atípicas detectadas. Protocolo cosmético bloqueado por segurança clínica. Pré-relatório gerado para encaminhamento a dermatologista parceiro.',
          products: [],
          affiliate_commission_usd: 0,
          follow_up_days: 7,
        });
      } else {
        setResult({
          status: 'SAFE_OTC_PROTOCOL',
          risk_level: 'Baixo - Cuidado Dermocosmético Preventivo',
          phototype_note: `Fototipo ${fitzpatrick}: Protocolo calibrado para proteção de barreira e prevenção de manchas.`,
          products: [
            {
              brand: 'CeraVe',
              product_name: 'Shampoo Anticaspa Hidratante (3 Ceramidas)',
              step: 'Limpeza Terapêutica',
              price_usd: 18.0,
              refill_available: true,
              rationale: 'Elimina descamação sem agredir a barreira cutânea.',
            },
            {
              brand: 'Vichy Dercos',
              product_name: 'Aminexil R.E.G.E.N. Booster',
              step: 'Longevidade Capilar',
              price_usd: 48.0,
              refill_available: false,
              rationale: 'Fortalece o folículo com acompanhamento visual de 90 dias.',
            },
          ],
          affiliate_commission_usd: 9.9,
          follow_up_days: 30,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Header Institucional */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-sky-500 to-emerald-400 flex items-center justify-center font-bold text-slate-950">
            DB
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">
              DermaBridge <span className="text-sky-400 font-normal">| L'Oréal Dermatological Beauty</span>
            </h1>
            <p className="text-xs text-slate-400">
              Ecossistema B2B2C de Triagem Preventiva, Educação Certificada & Pós-Procedimento
            </p>
          </div>
        </div>

        {/* Navegação de Abas */}
        <nav className="flex bg-slate-800 p-1 rounded-lg text-sm">
          <button
            onClick={() => setActiveTab('chair')}
            className={`px-3 py-1.5 rounded-md transition ${
              activeTab === 'chair' ? 'bg-sky-500 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            1. Cadeira / Cabine (IA)
          </button>
          <button
            onClick={() => setActiveTab('passport')}
            className={`px-3 py-1.5 rounded-md transition ${
              activeTab === 'passport' ? 'bg-sky-500 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            2. Passaporte Cliente (NFC)
          </button>
          <button
            onClick={() => setActiveTab('erp')}
            className={`px-3 py-1.5 rounded-md transition ${
              activeTab === 'erp' ? 'bg-sky-500 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            3. Mini-ERP & Afiliados
          </button>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        {/* ABA 1: TRIAGEM NA CADEIRA / CABINE */}
        {activeTab === 'chair' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Painel de Entrada do Profissional */}
            <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                  <UserCheck className="w-3.5 h-3.5" /> Profissional Certificado L'Oréal
                </span>
                <span className="text-xs text-slate-400">Supervisão Humana Ativa</span>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2">
                  Trilha de Habilitação
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRole('barber_stylist');
                      setConcern('dandruff_oil');
                    }}
                    className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition ${
                      role === 'barber_stylist'
                        ? 'border-sky-400 bg-sky-500/10 text-white'
                        : 'border-slate-700 bg-slate-800/50 text-slate-400'
                    }`}
                  >
                    <Scissors className="w-5 h-5 text-sky-400" />
                    <div>
                      <div className="text-sm font-semibold">Barbearia / Salão</div>
                      <div className="text-xs text-slate-400">Couro Cabeludo & Barba</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRole('aesthetician');
                      setConcern('post_peeling');
                    }}
                    className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition ${
                      role === 'aesthetician'
                        ? 'border-sky-400 bg-sky-500/10 text-white'
                        : 'border-slate-700 bg-slate-800/50 text-slate-400'
                    }`}
                  >
                    <Sparkles className="w-5 h-5 text-sky-400" />
                    <div>
                      <div className="text-sm font-semibold">Estética Integrada</div>
                      <div className="text-xs text-slate-400">Pós-Procedimento</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Nome do Cliente */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1.5">
                  Cliente em Atendimento
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-400"
                />
              </div>

              {/* Escala de Fitzpatrick I - VI (IA Responsável & Inclusão) */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2">
                  Calibração de Inclusão — Fototipo de Fitzpatrick (I a VI)
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {FITZPATRICK_SCALE.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => setFitzpatrick(item.type)}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition ${
                        fitzpatrick === item.type
                          ? 'border-sky-400 ring-2 ring-sky-400/40 bg-slate-800'
                          : 'border-slate-700 bg-slate-800/40'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-full border border-white/20"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-xs font-bold">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Necessidade Observada */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1.5">
                  Observação Técnica / Protocolo
                </label>
                <select
                  value={concern}
                  onChange={(e) => setConcern(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-400"
                >
                  {role === 'barber_stylist' ? (
                    <>
                      <option value="dandruff_oil">Caspa Leve / Oleosidade Excessiva</option>
                      <option value="hair_thinning">Afinamento Capilar / Prevenção de Queda</option>
                      <option value="beard_folliculitis">Foliculite / Irritação Pós-Barba</option>
                    </>
                  ) : (
                    <>
                      <option value="post_peeling">Recuperação Pós-Peeling / Laser Não Invasivo</option>
                      <option value="beard_folliculitis">Limpeza Profunda / Controle de Acne Leve</option>
                    </>
                  )}
                </select>
              </div>

              {/* Upload Lente Macro Simulada */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1.5">
                  Captura Lente Macro 20x (Registro Visual de 90 Dias)
                </label>
                <label className="flex items-center justify-center gap-2 border border-dashed border-slate-700 hover:border-sky-400 rounded-xl p-3 cursor-pointer bg-slate-800/30 text-sm text-slate-300">
                  <Camera className="w-4 h-4 text-sky-400" />
                  <span>{previewImage ? 'Imagem Macro Carregada (Trocar)' : 'Anexar foto do couro cabeludo ou pele'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {previewImage && (
                  <div className="mt-2 relative h-28 rounded-xl overflow-hidden border border-sky-500/40">
                    <img src={previewImage} alt="Macro scan" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-2">
                      <span className="text-xs text-sky-300 font-mono">
                        SCAN MACRO 20X ATIVO • FOTOTIPO {fitzpatrick} CALIBRADO
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Trava Ética: Sinais de Alerta Clínico */}
              <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3">
                <div className="text-xs font-semibold text-amber-300 mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Filtro Ético — Sinais de Alerta Clínico (Red Flags)
                </div>
                <div className="space-y-1.5 text-xs text-slate-300">
                  {[
                    { id: 'severe_inflammation', label: 'Descamação severa com sangramento ou crostas' },
                    { id: 'rapid_patch_loss', label: 'Falha capilar circular abrupta (suspeita de alopecia areata)' },
                    { id: 'atypical_lesion', label: 'Mancha assimétrica ou lesão suspeita na pele/nuca' },
                  ].map((item) => (
                    <label key={item.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={redFlags.includes(item.id)}
                        onChange={() => toggleRedFlag(item.id)}
                        className="rounded border-slate-600 text-amber-500 focus:ring-0"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={runTriage}
                disabled={loading}
                className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-sky-500/20"
              >
                {loading ? 'Processando Protocolo Ético...' : 'Gerar Protocolo & Passaporte Digital'}
              </button>
            </div>

            {/* Painel de Resposta da IA */}
            <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
              {!result ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-12">
                  <ShieldCheck className="w-12 h-12 text-slate-700 mb-3" />
                  <p className="text-sm font-medium text-slate-300">Aguardando Análise na Cadeira / Cabine</p>
                  <p className="text-xs max-w-sm mt-1">
                    Preencha os parâmetros ao lado para simular a recomendação dermocosmética personalizada ou o bloqueio ético com encaminhamento médico.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-4">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${
                          result.status === 'MEDICAL_REFERRAL_REQUIRED'
                            ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                            : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {result.status === 'MEDICAL_REFERRAL_REQUIRED' ? (
                          <>
                            <Stethoscope className="w-3.5 h-3.5" /> ENCAMINHAMENTO MÉDICO OBRIGATÓRIO
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> PROTOCOLO PREVENTIVO LIBERADO
                          </>
                        )}
                      </span>
                      <h2 className="text-lg font-bold mt-2">Cliente: {clientName}</h2>
                      <p className="text-xs text-slate-400">{result.risk_level}</p>
                    </div>
                  </div>

                  <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-3 text-xs text-sky-200">
                    {result.phototype_note}
                  </div>

                  {result.status === 'MEDICAL_REFERRAL_REQUIRED' ? (
                    <div className="bg-rose-950/40 border border-rose-500/40 rounded-xl p-4 space-y-3">
                      <p className="text-sm text-rose-200 font-medium">{result.clinical_alert}</p>
                      <div className="text-xs text-slate-300 bg-slate-900/80 p-3 rounded-lg">
                        <strong>Ação no Ecossistema:</strong> Venda de ativos bloqueada. Pré-relatório com foto macro e histórico de fototipo enviado para rede de dermatologistas parceiros L'Oréal Act for Dermatology.
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase tracking-wider text-slate-400">
                        Rotina Dermocosmética Sugerida (Sem Receita)
                      </h3>
                      {result.products.map((prod, idx) => (
                        <div
                          key={idx}
                          className="bg-slate-800/60 border border-slate-700 rounded-xl p-3.5 flex justify-between items-start gap-3"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-sky-400 uppercase">{prod.brand}</span>
                              {prod.refill_available && (
                                <span className="text-[10px] bg-emerald-500/15 text-emerald-300 px-2 py-0.5 rounded-full">
                                  Refil Eco-Design
                                </span>
                              )}
                            </div>
                            <div className="text-sm font-semibold text-white mt-0.5">{prod.product_name}</div>
                            <p className="text-xs text-slate-400 mt-1">{prod.rationale}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-bold text-white">US$ {prod.price_usd.toFixed(2)}</span>
                            <div className="text-[11px] text-slate-400">{prod.step}</div>
                          </div>
                        </div>
                      ))}

                      <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-xs">
                        <span className="text-emerald-300">
                          Comissão Afiliado Sem Estoque (15%): <strong>US$ {result.affiliate_commission_usd.toFixed(2)}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab('passport')}
                          className="bg-emerald-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg hover:bg-emerald-300 transition"
                        >
                          Abrir Passaporte NFC →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ABA 2: PASSAPORTE DIGITAL DO CLIENTE (MOBILE PREVIEW) */}
        {activeTab === 'passport' && (
          <div className="max-w-md mx-auto bg-slate-900 border-2 border-slate-700 rounded-[2rem] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[11px] uppercase tracking-widest text-sky-400 font-bold">
                  Passaporte Inteligente NFC
                </span>
                <h2 className="text-lg font-bold">{clientName}</h2>
              </div>
              <QrCode className="w-8 h-8 text-sky-400" />
            </div>

            <div className="bg-slate-800/80 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Evolução de 90 Dias</span>
                <span className="text-emerald-400 font-bold">Dia 1 de 90 • Início</span>
              </div>
              <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-400 h-full w-1/6" />
              </div>
              <p className="text-xs text-slate-300 pt-1">
                Próximo check-up visual na cadeira em <strong>30 dias</strong> para comparar densidade e hidratação de barreira.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-400 uppercase">Sua Rotina Personalizada</div>
              {(result?.products?.length
                ? result.products
                : [
                    {
                      brand: 'CeraVe',
                      product_name: 'Shampoo Anticaspa Hidratante',
                      price_usd: 18.0,
                      step: 'Uso Diário',
                    },
                    {
                      brand: 'Vichy Dercos',
                      product_name: 'Aminexil R.E.G.E.N. Booster',
                      price_usd: 48.0,
                      step: 'Aplicação Noturna',
                    },
                  ]
              ).map((item, i) => (
                <div key={i} className="bg-slate-800 p-3 rounded-xl flex justify-between items-center">
                  <div>
                    <div className="text-xs text-sky-400 font-bold">{item.brand}</div>
                    <div className="text-sm font-medium">{item.product_name}</div>
                  </div>
                  <span className="text-sm font-bold">US$ {item.price_usd.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="w-full py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-sm transition"
            >
              Comprar Rotina com 1 Clique (Entrega ou Farmácia)
            </button>
          </div>
        )}

        {/* ABA 3: MINI-ERP B2B & SUSTENTABILIDADE */}
        {activeTab === 'erp' && erpData && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-400" /> Comissão Afiliado (Mês)
                </div>
                <div className="text-2xl font-bold mt-1">US$ {erpData.monthly_commission_usd.toFixed(2)}</div>
                <div className="text-xs text-emerald-400 mt-1">Zero capital parado em estoque</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-sky-400" /> Passaportes Ativos (90d)
                </div>
                <div className="text-2xl font-bold mt-1">{erpData.active_passports_90d}</div>
                <div className="text-xs text-slate-400 mt-1">Retenção recorrente na cadeira</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Stethoscope className="w-4 h-4 text-rose-400" /> Encaminhamentos Médicos
                </div>
                <div className="text-2xl font-bold mt-1">{erpData.medical_referrals_sent}</div>
                <div className="text-xs text-slate-400 mt-1">Triagem ética concluída</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Recycle className="w-4 h-4 text-emerald-400" /> Plástico Evitado (Refis)
                </div>
                <div className="text-2xl font-bold mt-1">{erpData.refill_plastic_saved_kg} kg</div>
                <div className="text-xs text-emerald-400 mt-1">-70% plástico vs. frascos padrão</div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold">Estoque Profissional de Lavatório & Cabine (Pedidos B2B)</h3>
                <span className="text-xs bg-sky-500/10 text-sky-300 px-3 py-1 rounded-full">
                  {erpData.certification_status}
                </span>
              </div>
              <div className="space-y-3">
                {erpData.backbar_inventory.map((item, idx) => (
                  <div key={idx} className="bg-slate-800/60 p-3.5 rounded-xl flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold">{item.product}</div>
                      <div className="text-xs text-slate-400">Nível atual: {item.level_percent}%</div>
                    </div>
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        item.status === 'OK'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}