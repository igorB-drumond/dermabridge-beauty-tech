import React, { useState, useEffect } from 'react';
import {
  Search, MapPin, User, Scissors, Sparkles, Camera,
  QrCode, ArrowRight, Check, Stethoscope, Package,
  Copy, ExternalLink
} from 'lucide-react';

const FITZPATRICK_SCALE = [
  { type: 1, label: 'I', color: '#F6EDE4', desc: 'Muito clara' },
  { type: 2, label: 'II', color: '#EFE0CE', desc: 'Clara' },
  { type: 3, label: 'III', color: '#DFBA92', desc: 'Morena clara' },
  { type: 4, label: 'IV', color: '#BE8148', desc: 'Morena moderada' },
  { type: 5, label: 'V', color: '#8A5226', desc: 'Negra clara/média' },
  { type: 6, label: 'VI', color: '#472B1C', desc: 'Negra retinta' },
];

const DEFAULT_PRODUCTS = [
  {
    brand: 'CeraVe',
    product_name: 'Shampoo Anticaspa Hidratante (3 Ceramidas)',
    price_usd: 18.0,
    step: 'Limpeza',
  },
  {
    brand: 'Vichy Dercos',
    product_name: 'Aminexil R.E.G.E.N. Booster',
    price_usd: 48.0,
    step: 'Tratamento',
  },
];

const AFFILIATE_CODE = 'PRO-BR-8492';

function toSlug(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 28);
}

export default function App() {
  const [activeTab, setActiveTab] = useState('chair'); // 'chair' | 'passport' | 'erp'
  const [role, setRole] = useState('barber_stylist');
  const [fitzpatrick, setFitzpatrick] = useState(4);
  const [concern, setConcern] = useState('dandruff_oil');
  const [redFlags, setRedFlags] = useState([]);
  const [clientName, setClientName] = useState('Armando Silva');
  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [erpData, setErpData] = useState(null);
  const [referralSent, setReferralSent] = useState(false);
  const [requestedRefills, setRequestedRefills] = useState({});
  const [selectedProductIndexes, setSelectedProductIndexes] = useState([0, 1]);
  const [copiedLink, setCopiedLink] = useState(false);

  const activeProducts = result?.products?.length ? result.products : DEFAULT_PRODUCTS;

  useEffect(() => {
    setSelectedProductIndexes(activeProducts.map((_, idx) => idx));
    setCopiedLink(false);
  }, [result]);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/b2b-metrics')
      .then((res) => res.json())
      .then((data) => setErpData(data))
      .catch(() => {
        setErpData({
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

  const toggleProductSelection = (index) => {
    setSelectedProductIndexes((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
    setCopiedLink(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const runTriage = async () => {
    setLoading(true);
    setReferralSent(false);
    setCopiedLink(false);

    const payload = {
      professional_role: role,
      fitzpatrick_type: fitzpatrick,
      concern,
      red_flags: redFlags,
      client_name: clientName,
    };

    try {
      const response = await fetch('http://127.0.0.1:8000/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      setResult(data);
    } catch {
      if (redFlags.length > 0) {
        setResult({
          status: 'MEDICAL_REFERRAL_REQUIRED',
          risk_level: 'Avaliação Dermatológica Recomendada',
          phototype_note: `Tom de pele: Fototipo ${FITZPATRICK_SCALE[fitzpatrick - 1].label}.`,
          clinical_alert:
            'Os sinais observados precisam ser avaliados por um dermatologista antes da recomendação de produtos de uso diário.',
          products: [],
          affiliate_commission_usd: 0,
          follow_up_days: 7,
        });
      } else {
        setResult({
          status: 'SAFE_OTC_PROTOCOL',
          risk_level: 'Cuidado Diário Personalizado',
          phototype_note: `Rotina ajustada para Fototipo ${FITZPATRICK_SCALE[fitzpatrick - 1].label}, com foco em proteção da barreira cutânea.`,
          products: [
            {
              brand: 'CeraVe',
              product_name: 'Shampoo Anticaspa Hidratante (3 Ceramidas)',
              step: 'Limpeza',
              price_usd: 18.0,
              refill_available: true,
              rationale: 'Ajuda a controlar a descamação sem ressecar o couro cabeludo.',
            },
            {
              brand: 'Vichy Dercos',
              product_name: 'Aminexil R.E.G.E.N. Booster',
              step: 'Tratamento',
              price_usd: 48.0,
              refill_available: false,
              rationale: 'Auxilia na densidade e no fortalecimento da raiz dos fios.',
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

  const selectedProducts = activeProducts.filter((_, idx) =>
    selectedProductIndexes.includes(idx)
  );
  const totalRoutinePrice = activeProducts.reduce((acc, item) => acc + item.price_usd, 0);
  const selectedTotalPrice = selectedProducts.reduce((acc, item) => acc + item.price_usd, 0);

  const itemSlugs = selectedProducts.map((p) => toSlug(`${p.brand}-${p.product_name}`)).join(',');
  const affiliateUrl = `https://www.loreal.com/en/dermatological-beauty/?aff=${AFFILIATE_CODE}&cliente=${encodeURIComponent(
    toSlug(clientName || 'cliente')
  )}&itens=${encodeURIComponent(itemSlugs || 'rotina-completa')}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(affiliateUrl);
    } catch {
      // fallback silencioso caso o navegador bloqueie clipboard sem HTTPS
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  return (
    <div className="min-h-screen bg-white text-black font-sans antialiased">
      {/* Header no padrão visual L'Oréal */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('chair')}
            className="flex flex-col items-center leading-none select-none text-left"
          >
            <span className="text-[22px] font-normal tracking-[0.12em] text-black">
              L&apos;ORÉAL
            </span>
            <span className="bg-black text-white text-[8px] font-semibold tracking-[0.26em] uppercase px-2 py-[3px] mt-1">
              DERMA PRO
            </span>
            <span className="text-[7px] font-medium tracking-[0.32em] text-black uppercase mt-1">
              PARIS
            </span>
          </button>

          <nav className="flex items-center gap-8 text-xs font-medium tracking-wide text-black">
            {[
              { id: 'chair', label: 'Atendimento' },
              { id: 'passport', label: 'Lista de Compras' },
              { id: 'erp', label: 'Espaço PRO' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-7 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-black font-semibold text-black'
                    : 'border-transparent text-neutral-500 hover:text-black'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="hidden sm:flex items-center gap-5 text-black">
            <button type="button" title="Buscar" className="hover:opacity-60 transition">
              <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
            <button type="button" title="Dermatologistas e Farmácias" className="hover:opacity-60 transition">
              <MapPin className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
            <button type="button" title="Minha Conta" className="hover:opacity-60 transition">
              <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* ABA 1: ATENDIMENTO */}
        {activeTab === 'chair' && (
          <div className="space-y-10">
            <div className="space-y-3 border-b border-neutral-200 pb-8">
              <span className="inline-block bg-black text-white text-[10px] font-semibold tracking-[0.2em] uppercase px-3 py-1">
                CONSULTORIA DE PELE E COURO CABELUDO
              </span>
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight uppercase leading-[1.05]">
                ATENDIMENTO PRO
              </h1>
              <p className="text-sm text-neutral-600 max-w-xl">
                Personalize recomendações de cuidado diário com o portfólio La Roche-Posay, CeraVe, Vichy e SkinCeuticals ou encaminhe casos que precisem de avaliação médica.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Formulário */}
              <section className="lg:col-span-6 space-y-7">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-black mb-3">
                    Área de Atendimento
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setRole('barber_stylist');
                        setConcern('dandruff_oil');
                      }}
                      className={`p-4 border text-left transition ${
                        role === 'barber_stylist'
                          ? 'border-black bg-black text-white'
                          : 'border-neutral-300 bg-white text-black hover:border-black'
                      }`}
                    >
                      <Scissors className="w-4 h-4 mb-2" strokeWidth={1.5} />
                      <div className="text-xs font-bold uppercase tracking-wider">Cabelo &amp; Barba</div>
                      <div className={`text-xs mt-0.5 ${role === 'barber_stylist' ? 'text-neutral-300' : 'text-neutral-500'}`}>
                        Barbearia e Salão
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setRole('aesthetician');
                        setConcern('post_peeling');
                      }}
                      className={`p-4 border text-left transition ${
                        role === 'aesthetician'
                          ? 'border-black bg-black text-white'
                          : 'border-neutral-300 bg-white text-black hover:border-black'
                      }`}
                    >
                      <Sparkles className="w-4 h-4 mb-2" strokeWidth={1.5} />
                      <div className="text-xs font-bold uppercase tracking-wider">Estética Facial</div>
                      <div className={`text-xs mt-0.5 ${role === 'aesthetician' ? 'text-neutral-300' : 'text-neutral-500'}`}>
                        Pré e Pós-Procedimento
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-black mb-2">
                    Cliente
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Nome do cliente"
                    className="w-full border border-neutral-300 px-4 py-3 text-sm text-black focus:outline-none focus:border-black transition"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-[11px] font-bold uppercase tracking-[0.15em] text-black">
                      Tom de Pele (Fototipo)
                    </label>
                    <span className="text-xs text-neutral-500">
                      {FITZPATRICK_SCALE.find((f) => f.type === fitzpatrick)?.desc}
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-2">
                    {FITZPATRICK_SCALE.map((item) => (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => setFitzpatrick(item.type)}
                        className={`py-3 border flex flex-col items-center gap-1.5 transition ${
                          fitzpatrick === item.type
                            ? 'border-black bg-neutral-100'
                            : 'border-neutral-200 bg-white hover:border-neutral-400'
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-full border border-black/15"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-[11px] font-bold">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-black mb-2">
                    Necessidade Observada
                  </label>
                  <select
                    value={concern}
                    onChange={(e) => setConcern(e.target.value)}
                    className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm text-black focus:outline-none focus:border-black transition"
                  >
                    {role === 'barber_stylist' ? (
                      <>
                        <option value="dandruff_oil">Caspa ou oleosidade no couro cabeludo</option>
                        <option value="hair_thinning">Queda ou afinamento dos fios</option>
                        <option value="beard_folliculitis">Foliculite ou irritação pós-barba</option>
                      </>
                    ) : (
                      <>
                        <option value="post_peeling">Recuperação pós-peeling ou laser</option>
                        <option value="beard_folliculitis">Limpeza profunda ou acne leve</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-black mb-2">
                    Foto de Acompanhamento (Opcional)
                  </label>
                  <label className="flex items-center justify-center gap-2.5 border border-dashed border-neutral-400 hover:border-black py-4 px-4 cursor-pointer text-xs font-medium text-neutral-700 transition">
                    <Camera className="w-4 h-4 text-black" strokeWidth={1.5} />
                    <span>
                      {previewImage ? 'Foto anexada — Clique para trocar' : 'Anexar foto da área avaliada'}
                    </span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                  {previewImage && (
                    <div className="mt-3 relative h-36 overflow-hidden border border-neutral-200">
                      <img src={previewImage} alt="Registro visual" className="w-full h-full object-cover" />
                      <span className="absolute bottom-2 left-2 bg-black text-white text-[10px] font-semibold tracking-widest uppercase px-2.5 py-1">
                        REGISTRO DIA 1 • FOTOTIPO {FITZPATRICK_SCALE[fitzpatrick - 1].label}
                      </span>
                    </div>
                  )}
                </div>

                <div className="border border-neutral-200 p-5 space-y-3 bg-neutral-50">
                  <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-black">
                    Sinais de Atenção (Encaminhar ao Dermatologista)
                  </div>
                  <div className="space-y-2.5 text-xs text-neutral-700">
                    {[
                      { id: 'severe_inflammation', label: 'Descamação intensa com crostas ou sangramento' },
                      { id: 'rapid_patch_loss', label: 'Falha circular repentina no couro cabeludo ou barba' },
                      { id: 'atypical_lesion', label: 'Mancha assimétrica ou lesão suspeita na pele' },
                    ].map((item) => (
                      <label key={item.id} className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={redFlags.includes(item.id)}
                          onChange={() => toggleRedFlag(item.id)}
                          className="mt-0.5 accent-black"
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
                  className="w-full py-4 bg-black hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-[0.2em] transition flex items-center justify-center gap-2"
                >
                  {loading ? 'ANALISANDO...' : 'ANALISAR E RECOMENDAR'}
                  {!loading && <ArrowRight className="w-4 h-4" strokeWidth={1.75} />}
                </button>
              </section>

              {/* Resultado */}
              <section className="lg:col-span-6 border border-neutral-200 p-8 min-h-[540px] flex flex-col justify-between bg-white">
                {!result ? (
                  <div className="my-auto text-center py-20 space-y-3">
                    <div className="w-12 h-12 mx-auto border border-black flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-black" strokeWidth={1.5} />
                    </div>
                    <h2 className="text-sm font-bold uppercase tracking-[0.18em]">
                      RECOMENDAÇÃO PERSONALIZADA
                    </h2>
                    <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
                      Preencha as informações do atendimento ao lado para gerar a lista de compras recomendada ou o encaminhamento médico.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="border-b border-neutral-200 pb-5 space-y-2">
                      <span
                        className={`inline-block text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1 ${
                          result.status === 'MEDICAL_REFERRAL_REQUIRED'
                            ? 'bg-red-700 text-white'
                            : 'bg-black text-white'
                        }`}
                      >
                        {result.status === 'MEDICAL_REFERRAL_REQUIRED'
                          ? 'RECOMENDAÇÃO MÉDICA'
                          : 'ROTINA SUGERIDA'}
                      </span>
                      <h2 className="text-2xl font-black uppercase tracking-tight">
                        {clientName}
                      </h2>
                      <p className="text-xs text-neutral-600">{result.phototype_note}</p>
                    </div>

                    {result.status === 'MEDICAL_REFERRAL_REQUIRED' ? (
                      <div className="space-y-5">
                        <div className="border-l-2 border-red-700 bg-neutral-50 p-5 space-y-2">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-700">
                            <Stethoscope className="w-4 h-4" strokeWidth={1.75} /> Avaliação com Dermatologista
                          </div>
                          <p className="text-sm text-neutral-800 leading-relaxed">
                            Os sinais selecionados exigem consulta com um dermatologista antes de iniciar produtos cosméticos. Um resumo do atendimento pode ser compartilhado com o cliente para levar à consulta.
                          </p>
                        </div>

                        {referralSent ? (
                          <div className="border border-black p-4 text-xs font-medium flex items-center gap-2">
                            <Check className="w-4 h-4" /> Resumo de encaminhamento enviado ao cliente com lista de dermatologistas próximos.
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setReferralSent(true)}
                            className="w-full py-3.5 bg-black hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-[0.18em] transition"
                          >
                            ENVIAR ENCAMINHAMENTO AO CLIENTE
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-5">
                        <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
                          {result.products.map((prod, idx) => (
                            <div key={idx} className="py-4 flex justify-between items-start gap-4">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2.5 flex-wrap">
                                  <span className="text-[11px] font-black uppercase tracking-[0.15em] text-black">
                                    {prod.brand}
                                  </span>
                                  <span className="text-[11px] text-neutral-400 uppercase tracking-wider">
                                    / {prod.step}
                                  </span>
                                  {prod.refill_available && (
                                    <span className="text-[10px] border border-neutral-300 px-1.5 py-0.5 text-neutral-600 uppercase tracking-wider">
                                      Refil
                                    </span>
                                  )}
                                </div>
                                <div className="text-sm font-semibold text-black">{prod.product_name}</div>
                                <p className="text-xs text-neutral-600 leading-relaxed">{prod.rationale}</p>
                              </div>
                              <div className="text-sm font-bold text-black shrink-0">
                                US$ {prod.price_usd.toFixed(2)}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                          <div>
                            <div className="text-[10px] uppercase tracking-[0.15em] text-neutral-500">
                              Estimativa • Comissão afiliado US$ {result.affiliate_commission_usd.toFixed(2)}
                            </div>
                            <div className="text-lg font-black">US$ {totalRoutinePrice.toFixed(2)}</div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setActiveTab('passport')}
                            className="bg-black hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-[0.18em] px-6 py-3.5 transition"
                          >
                            GERAR LISTA DE COMPRAS
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {/* ABA 2: LISTA DE COMPRAS COM LINK DE AFILIADO */}
        {activeTab === 'passport' && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <span className="inline-block bg-black text-white text-[10px] font-semibold tracking-[0.2em] uppercase px-3 py-1">
                COMPARTILHAMENTO PARA O CLIENTE
              </span>
              <h1 className="text-3xl font-black uppercase tracking-tight">LISTA DE COMPRAS</h1>
            </div>

            <div className="max-w-md mx-auto bg-white border border-black overflow-hidden">
              {/* Topo do Cartão */}
              <div className="bg-black text-white px-6 py-5 flex items-center justify-between">
                <div>
                  <div className="text-[10px] tracking-[0.22em] uppercase text-neutral-400">
                    L&apos;ORÉAL DERMA PRO • CÓD. {AFFILIATE_CODE}
                  </div>
                  <h2 className="text-lg font-bold tracking-tight mt-0.5">{clientName}</h2>
                </div>
                <div className="p-2 bg-white text-black" title="QR Code do Link de Afiliado">
                  <QrCode className="w-6 h-6" strokeWidth={1.5} />
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Acompanhamento */}
                <div className="space-y-2">
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider">
                    <span>Acompanhamento</span>
                    <span>Retorno em 30 dias</span>
                  </div>
                  <div className="w-full bg-neutral-200 h-1">
                    <div className="bg-black h-full w-1/6" />
                  </div>
                  <p className="text-xs text-neutral-600 pt-1">
                    Selecione os itens desejados abaixo para montar o link direto da loja oficial L&apos;Oréal.
                  </p>
                </div>

                {/* Checklist de Produtos */}
                <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
                  {activeProducts.map((item, i) => {
                    const isChecked = selectedProductIndexes.includes(i);
                    return (
                      <label
                        key={i}
                        className={`py-3.5 flex justify-between items-center gap-3 cursor-pointer transition ${
                          isChecked ? 'opacity-100' : 'opacity-45'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleProductSelection(i)}
                            className="mt-1 accent-black"
                          />
                          <div>
                            <div className="text-[10px] font-black uppercase tracking-[0.15em]">
                              {item.brand}
                            </div>
                            <div className="text-xs font-medium text-black mt-0.5">
                              {item.product_name}
                            </div>
                            <div className="text-[11px] text-neutral-500">{item.step}</div>
                          </div>
                        </div>
                        <span className="text-xs font-bold shrink-0">
                          US$ {item.price_usd.toFixed(2)}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {/* Resumo de Valor */}
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-wider text-neutral-500 font-semibold">
                    {selectedProducts.length} {selectedProducts.length === 1 ? 'item na lista' : 'itens na lista'}
                  </span>
                  <span className="text-base font-black text-black">
                    US$ {selectedTotalPrice.toFixed(2)}
                  </span>
                </div>

                {/* Caixa do Link de Afiliado Gerado */}
                <div className="space-y-3">
                  <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-500">
                    Link de Afiliado Gerado
                  </div>
                  <div className="bg-neutral-50 border border-neutral-300 px-3 py-2.5 text-[11px] font-mono text-neutral-700 break-all select-all">
                    {affiliateUrl}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      disabled={selectedProducts.length === 0}
                      className="w-full py-3.5 bg-black hover:bg-neutral-800 disabled:bg-neutral-300 text-white text-xs font-bold uppercase tracking-[0.18em] transition flex items-center justify-center gap-2"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-4 h-4" /> LINK COPIADO
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" strokeWidth={1.75} /> COPIAR LINK DE AFILIADO
                        </>
                      )}
                    </button>

                    <a
                      href={affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full py-3.5 border border-black text-black hover:bg-neutral-100 text-xs font-bold uppercase tracking-[0.18em] transition flex items-center justify-center gap-2 ${
                        selectedProducts.length === 0 ? 'pointer-events-none opacity-40' : ''
                      }`}
                    >
                      ABRIR NO SITE DA L&apos;ORÉAL
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </a>
                  </div>
                </div>

                <p className="text-[11px] text-center text-neutral-500 leading-relaxed">
                  A compra é concluída diretamente no site oficial da L&apos;Oréal. O código <strong>{AFFILIATE_CODE}</strong> registra automaticamente a recomendação do profissional.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ABA 3: ESPAÇO PRO */}
        {activeTab === 'erp' && erpData && (
          <div className="space-y-10">
            <div className="space-y-3 border-b border-neutral-200 pb-8">
              <span className="inline-block bg-black text-white text-[10px] font-semibold tracking-[0.2em] uppercase px-3 py-1">
                GESTÃO DO PROFISSIONAL E REPOSIÇÃO
              </span>
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight uppercase leading-[1.05]">
                ESPAÇO PRO
              </h1>
              <p className="text-sm text-neutral-600 max-w-xl">
                Acompanhe suas vendas via link de afiliado, clientes em retorno e pedidos de reposição para lavatório e cabine.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-neutral-200 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
              <div className="p-6">
                <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-500">
                  Comissões no Mês
                </div>
                <div className="text-3xl font-black mt-2">
                  US$ {erpData.monthly_commission_usd.toFixed(2)}
                </div>
                <div className="text-xs text-neutral-500 mt-1">Vendas via link de afiliado</div>
              </div>

              <div className="p-6">
                <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-500">
                  Clientes em Acompanhamento
                </div>
                <div className="text-3xl font-black mt-2">{erpData.active_passports_90d}</div>
                <div className="text-xs text-neutral-500 mt-1">Ciclo ativo de 90 dias</div>
              </div>

              <div className="p-6">
                <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-500">
                  Encaminhamentos Médicos
                </div>
                <div className="text-3xl font-black mt-2">{erpData.medical_referrals_sent}</div>
                <div className="text-xs text-neutral-500 mt-1">Clientes direcionados</div>
              </div>

              <div className="p-6">
                <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-500">
                  Plástico Evitado (Refis)
                </div>
                <div className="text-3xl font-black mt-2">{erpData.refill_plastic_saved_kg} kg</div>
                <div className="text-xs text-neutral-500 mt-1">Uso profissional em refil</div>
              </div>
            </div>

            <div className="border border-neutral-200 p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                <div className="flex items-center gap-2.5">
                  <Package className="w-5 h-5 text-black" strokeWidth={1.5} />
                  <h2 className="text-sm font-bold uppercase tracking-[0.15em]">
                    Produtos de Lavatório e Cabine
                  </h2>
                </div>
                <span className="text-xs text-neutral-500">Compra direta L&apos;Oréal</span>
              </div>

              <div className="divide-y divide-neutral-200">
                {erpData.backbar_inventory.map((item, idx) => (
                  <div key={idx} className="py-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex-1 min-w-[220px]">
                      <div className="text-sm font-semibold text-black">{item.product}</div>
                      <div className="flex items-center gap-3 mt-2">
                        <div className="w-44 bg-neutral-200 h-1.5">
                          <div className="h-full bg-black" style={{ width: `${item.level_percent}%` }} />
                        </div>
                        <span className="text-xs text-neutral-500">{item.level_percent}%</span>
                      </div>
                    </div>

                    <div>
                      {item.status !== 'OK' && !requestedRefills[idx] ? (
                        <button
                          type="button"
                          onClick={() => setRequestedRefills((prev) => ({ ...prev, [idx]: true }))}
                          className="bg-black hover:bg-neutral-800 text-white text-[11px] font-bold uppercase tracking-[0.18em] px-5 py-2.5 transition"
                        >
                          PEDIR REFIL
                        </button>
                      ) : requestedRefills[idx] ? (
                        <span className="text-xs font-bold uppercase tracking-wider text-black">
                          ✓ Pedido Enviado
                        </span>
                      ) : (
                        <span className="text-xs uppercase tracking-widest text-neutral-400">
                          Em Estoque
                        </span>
                      )}
                    </div>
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