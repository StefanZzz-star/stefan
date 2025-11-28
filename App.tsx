import React, { useState, useMemo } from 'react';
import { 
  CATEGORIES, 
  TRANSPORT_OPTIONS, 
  TIMEFRAMES, 
  DELIVERY_FEE_PER_PIECE,
  SEA_FREIGHT_RATE,
  SEA_DELIVERY_RATE,
  SEA_MIN_VOLUME,
  SEA_WEIGHT_RATIO
} from './constants';
import { TransportMethod, QuoteResult } from './types';
import { suggestCategory } from './services/geminiService';
import { Input } from './components/Input';
import { Select } from './components/Select';
import { Calculator, Package, Plane, Ship, Sparkles, MapPin, Scale, Box, Info, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  // Form State
  const [goodsName, setGoodsName] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [count, setCount] = useState<string>('');
  const [volume, setVolume] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [destination, setDestination] = useState('');
  const [method, setMethod] = useState<TransportMethod>(TransportMethod.AIR);
  
  // UI State
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [quoteResult, setQuoteResult] = useState<QuoteResult | null>(null);

  // Handlers
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleSmartSuggest = async () => {
    if (!goodsName && !image) {
      alert('请先输入货物名称或上传图片');
      return;
    }
    setIsSuggesting(true);
    const suggested = await suggestCategory(goodsName, image);
    if (suggested) {
      setCategoryName(suggested);
    }
    setIsSuggesting(false);
  };

  const calculateQuote = () => {
    // Validate inputs
    if (!categoryName || !weight || !count) {
      return;
    }
    if (method === TransportMethod.SEA && !volume) {
      alert("海运需要填写总体积");
      return;
    }

    const weightNum = parseFloat(weight);
    const countNum = parseInt(count);
    const volumeNum = parseFloat(volume || '0');
    
    // Find rate
    const categoryDef = CATEGORIES.find(c => c.name === categoryName);
    const rate = categoryDef ? categoryDef.rate : 0;

    let totalPrice = 0;
    let baseFreight = 0;
    let deliveryFee = 0;
    let chargeableVolume = 0;

    if (method === TransportMethod.AIR) {
      baseFreight = weightNum * rate;
      deliveryFee = countNum * DELIVERY_FEE_PER_PIECE;
      totalPrice = baseFreight + deliveryFee;
    } else {
      // Sea Freight Logic
      // 1. Calculate Volumetric Weight Volume (Weight / Ratio)
      const weightDerivedVolume = weightNum / SEA_WEIGHT_RATIO;
      
      // 2. Determine Chargeable Volume (Max of Actual vs Weight-Derived)
      let calculatedVol = Math.max(volumeNum, weightDerivedVolume);
      
      // 3. Apply Minimum Volume Rule
      chargeableVolume = Math.max(calculatedVol, SEA_MIN_VOLUME);

      baseFreight = chargeableVolume * SEA_FREIGHT_RATE;
      deliveryFee = chargeableVolume * SEA_DELIVERY_RATE;
      totalPrice = baseFreight + deliveryFee;
    }

    setQuoteResult({
      totalPrice,
      currency: 'RMB',
      timeframe: TIMEFRAMES[method],
      breakdown: {
        baseFreight,
        deliveryFee,
        rateUsed: method === TransportMethod.AIR ? rate : SEA_FREIGHT_RATE,
        chargeableVolume: method === TransportMethod.SEA ? chargeableVolume : undefined
      }
    });
  };

  // Scroll to result on calculation
  React.useEffect(() => {
    if (quoteResult) {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }
  }, [quoteResult]);

  return (
    <div className="min-h-screen pb-12 bg-slate-50 font-sans">
      {/* Header */}
      <header className="bg-blue-600 text-white p-6 shadow-lg rounded-b-3xl">
        <div className="max-w-md mx-auto text-center">
          <div className="flex justify-center mb-2">
            <Plane className="w-10 h-10 mr-2" />
          </div>
          <h1 className="text-2xl font-bold tracking-wide">伊曼沙特专线报价</h1>
          <p className="text-blue-100 text-sm mt-1 font-medium tracking-wider opacity-90">双清包税到门服务</p>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 -mt-4">
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-slate-100">
          
          {/* Section 1: Basic Info */}
          <div className="mb-6">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
              <Package className="w-4 h-4 mr-1" /> 货物基本信息
            </h2>

            <div className="space-y-4">
              <Input
                label="货物名称"
                placeholder="例如：男士纯棉T恤"
                value={goodsName}
                onChange={(e) => setGoodsName(e.target.value)}
                rightElement={
                  <button
                    onClick={handleSmartSuggest}
                    disabled={isSuggesting}
                    className="text-blue-500 hover:text-blue-700 p-1"
                    title="智能识别类别"
                  >
                    <Sparkles className={`w-5 h-5 ${isSuggesting ? 'animate-spin' : ''}`} />
                  </button>
                }
              />

              <Select
                label="货物类别"
                placeholder="请选择类别..."
                options={CATEGORIES.map(c => ({ label: `${c.name} (${c.rate}元/kg)`, value: c.name }))}
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
              />

              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  货物照片 <span className="text-slate-400 font-normal">(可选，辅助识别)</span>
                </label>
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      {image ? (
                        <p className="text-sm text-green-600 font-medium">{image.name}</p>
                      ) : (
                        <>
                          <svg className="w-8 h-8 mb-4 text-slate-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
                          </svg>
                          <p className="text-xs text-slate-500">点击上传图片</p>
                        </>
                      )}
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-slate-100 my-6" />

          {/* Section 2: Dimensions & Shipping */}
          <div className="mb-6">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
              <Scale className="w-4 h-4 mr-1" /> 规格与运输
            </h2>

            <div className="grid grid-cols-3 gap-3 mb-4">
              <Input
                label="总件数"
                type="number"
                placeholder="0"
                value={count}
                onChange={(e) => setCount(e.target.value)}
                rightElement={<span className="text-slate-400 text-xs mr-2">件</span>}
              />
              <Input
                label="总体积"
                type="number"
                placeholder="0"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                rightElement={<span className="text-slate-400 text-xs mr-2">m³</span>}
              />
              <Input
                label="总重量"
                type="number"
                placeholder="0"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                rightElement={<span className="text-slate-400 text-xs mr-2">kg</span>}
              />
            </div>

            <Input
              label="目的城市"
              placeholder="例如：Riyadh (利雅得)"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              rightElement={<MapPin className="text-slate-400 w-4 h-4 mr-1"/>}
            />

            <Select
              label="运输方式"
              options={TRANSPORT_OPTIONS}
              value={method}
              onChange={(e) => setMethod(e.target.value as TransportMethod)}
            />
          </div>

          <button
            onClick={calculateQuote}
            disabled={!categoryName || !weight || !count || (method === TransportMethod.SEA && !volume)}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center text-lg mt-4"
          >
            <Calculator className="w-5 h-5 mr-2" />
            获取报价
          </button>
        </div>

        {/* Results Section */}
        {quoteResult && (
          <div className="mt-6 animate-fade-in-up">
            <div className={`rounded-2xl shadow-xl overflow-hidden border ${method === TransportMethod.AIR ? 'border-blue-100' : 'border-teal-100'}`}>
              <div className={`p-4 text-white flex justify-between items-center ${method === TransportMethod.AIR ? 'bg-gradient-to-r from-blue-600 to-blue-500' : 'bg-gradient-to-r from-teal-600 to-teal-500'}`}>
                <div className="flex items-center">
                  {method === TransportMethod.AIR ? <Plane className="w-6 h-6 mr-2" /> : <Ship className="w-6 h-6 mr-2" />}
                  <span className="font-bold text-lg">{method === TransportMethod.AIR ? '空运报价单' : '海运报价单'}</span>
                </div>
                <div className="text-right">
                  <p className="text-xs opacity-80">预计时效</p>
                  <p className="font-bold">{quoteResult.timeframe}</p>
                </div>
              </div>

              <div className="bg-white p-6">
                <div className="flex justify-between items-end mb-6 pb-6 border-b border-dashed border-slate-200">
                  <div>
                    <p className="text-slate-500 text-sm">预估总费用</p>
                    <p className="text-3xl font-extrabold text-slate-800">
                      ¥ {quoteResult.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="text-right">
                      <span className={`inline-block text-xs px-2 py-1 rounded font-medium ${method === TransportMethod.AIR ? 'bg-blue-50 text-blue-600' : 'bg-teal-50 text-teal-600'}`}>
                        双清包税
                      </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {method === TransportMethod.AIR ? (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500 flex items-center"><Box className="w-4 h-4 mr-1"/> 基础运费 ({quoteResult.breakdown.rateUsed}元/kg × {weight}kg)</span>
                        <span className="font-medium">¥ {quoteResult.breakdown.baseFreight.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500 flex items-center"><MapPin className="w-4 h-4 mr-1"/> 派送费 ({DELIVERY_FEE_PER_PIECE}元/件 × {count}件)</span>
                        <span className="font-medium">¥ {quoteResult.breakdown.deliveryFee.toLocaleString()}</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500 flex items-center"><Ship className="w-4 h-4 mr-1"/> 海运费 ({SEA_FREIGHT_RATE}元/m³ × {quoteResult.breakdown.chargeableVolume?.toFixed(2)}m³)</span>
                        <span className="font-medium">¥ {quoteResult.breakdown.baseFreight.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500 flex items-center"><MapPin className="w-4 h-4 mr-1"/> 派送费 ({SEA_DELIVERY_RATE}元/m³ × {quoteResult.breakdown.chargeableVolume?.toFixed(2)}m³)</span>
                        <span className="font-medium">¥ {quoteResult.breakdown.deliveryFee.toLocaleString()}</span>
                      </div>
                      
                      {/* Explain calculation if weight adjusted or min volume used */}
                      <div className="mt-2 bg-slate-50 p-2 rounded text-xs text-slate-500 flex items-start">
                        <Info className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                        <div>
                          <p>计费体积：{quoteResult.breakdown.chargeableVolume?.toFixed(3)} m³</p>
                          <p className="opacity-75">
                            规则：最低消费{SEA_MIN_VOLUME}m³；重货按1m³:{SEA_WEIGHT_RATIO}kg换算取大值。
                            {(parseFloat(weight) / SEA_WEIGHT_RATIO > parseFloat(volume)) && <span className="text-amber-600 block mt-1">注：当前货物为重货，已按重量换算体积计费。</span>}
                            {(quoteResult.breakdown.chargeableVolume === SEA_MIN_VOLUME && parseFloat(volume) < SEA_MIN_VOLUME) && <span className="text-amber-600 block mt-1">注：不足{SEA_MIN_VOLUME}m³按{SEA_MIN_VOLUME}m³计费。</span>}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
              
              <div className="bg-slate-50 p-3 text-center border-t border-slate-100">
                <p className="text-xs text-slate-400">最终价格以实际入仓重量和体积为准</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;