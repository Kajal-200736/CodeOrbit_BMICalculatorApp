import { useState } from 'react';
import { ArrowLeft, Scale } from 'lucide-react';
import {
  calculateBmi,
  convertInputsUnit,
  validateBmiInputs,
  type BmiInputs,
  type BmiResult,
  type UnitSystem,
  type ValidationErrors,
} from './utils/bmi';
import { InputView } from './components/InputView';
import { ResultView } from './components/ResultView';

type MobileScreen = 'input' | 'result';

const INITIAL_INPUTS: BmiInputs = {
  unit: 'metric',
  heightCm: '',
  weightKg: '',
  heightFt: '',
  heightIn: '',
  weightLb: '',
};

const STEPPER_DEFAULTS: Record<keyof Omit<BmiInputs, 'unit'>, number> = {
  heightCm: 170,
  weightKg: 65,
  heightFt: 5,
  heightIn: 7,
  weightLb: 145,
};

export default function App() {
  const [inputs, setInputs] = useState<BmiInputs>(INITIAL_INPUTS);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [result, setResult] = useState<BmiResult | null>(null);
  const [mobileScreen, setMobileScreen] = useState<MobileScreen>('input');

  const handleUnitChange = (nextUnit: UnitSystem) => {
    if (nextUnit === inputs.unit) return;
    const converted = convertInputsUnit(inputs, nextUnit);
    setInputs(converted);
    setErrors({});

    if (result) {
      const recalculated = calculateBmi(converted);
      if (recalculated) {
        setResult(recalculated);
      }
    }
  };

  const handleFieldChange = (field: keyof Omit<BmiInputs, 'unit'>, value: string) => {
    setInputs((prev) => ({ ...prev, [field]: value }));

    // Clear the relevant field error on edit
    setErrors((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      const next = { ...prev };
      if (field === 'heightCm') delete next.height;
      if (field === 'heightFt') {
        delete next.heightFeet;
        delete next.height;
      }
      if (field === 'heightIn') {
        delete next.heightInches;
        delete next.height;
      }
      if (field === 'weightKg' || field === 'weightLb') delete next.weight;
      return next;
    });
  };

  const handleStepValue = (
    field: keyof Omit<BmiInputs, 'unit'>,
    delta: number,
    min: number,
    max: number
  ) => {
    const raw = inputs[field].trim();
    const parsed = Number(raw);
    const current = raw !== '' && Number.isFinite(parsed) ? parsed : STEPPER_DEFAULTS[field];
    const nextValue = Math.min(max, Math.max(min, Math.round((current + delta) * 10) / 10));
    handleFieldChange(field, String(nextValue));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateBmiInputs(inputs);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const calculated = calculateBmi(inputs);
    if (!calculated) return;

    setErrors({});
    setResult(calculated);
    setMobileScreen('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setInputs((prev) => ({ ...INITIAL_INPUTS, unit: prev.unit }));
    setErrors({});
    setResult(null);
    setMobileScreen('input');
  };

  const handleBackToInput = () => {
    setMobileScreen('input');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showMobileResult = mobileScreen === 'result' && result !== null;

  return (
    <div className="min-h-screen bg-[#F6F8F9] text-slate-900 flex flex-col">
      {/* Android-style Compact Top App Bar (56px height) */}
      <header className="sticky top-0 z-30 h-14 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            {/* Mobile Back Button on Results Screen */}
            {showMobileResult ? (
              <button
                type="button"
                onClick={handleBackToInput}
                aria-label="Back to height and weight inputs"
                className="lg:hidden -ml-2 min-w-[44px] min-h-[44px] rounded-full hover:bg-slate-100 active:bg-slate-200/70 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </button>
            ) : (
              <div className="w-8 h-8 rounded-xl bg-teal-600 flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4 text-white" aria-hidden="true" />
              </div>
            )}

            <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
              {showMobileResult ? 'BMI Result' : 'BMI Calculator'}
            </h1>
          </div>

          {showMobileResult && (
            <button
              type="button"
              onClick={handleBackToInput}
              className="lg:hidden min-h-[44px] px-3 text-sm font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Edit inputs
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Mobile Two-Screen Flow (< lg) */}
        <div className="lg:hidden">
          {showMobileResult ? (
            <ResultView
              result={result}
              onRecalculate={handleBackToInput}
              onReset={handleReset}
              isMobileScreen
            />
          ) : (
            <div className="flex flex-col gap-5">
              <div className="px-1">
                <p className="text-sm text-slate-600 leading-relaxed">
                  Enter your height and weight to calculate your Body Mass Index and health
                  category.
                </p>
              </div>
              <InputView
                inputs={inputs}
                errors={errors}
                hasResult={Boolean(result)}
                onUnitChange={handleUnitChange}
                onFieldChange={handleFieldChange}
                onStepValue={handleStepValue}
                onSubmit={handleSubmit}
                onReset={handleReset}
              />
            </div>
          )}
        </div>

        {/* Desktop Two-Column Layout (lg+) */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:gap-7 lg:items-start">
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="px-1">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 text-balance">
                Check your Body Mass Index
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Enter your height and weight to calculate your BMI score, category, and healthy
                weight range.
              </p>
            </div>

            <InputView
              inputs={inputs}
              errors={errors}
              hasResult={Boolean(result)}
              onUnitChange={handleUnitChange}
              onFieldChange={handleFieldChange}
              onStepValue={handleStepValue}
              onSubmit={handleSubmit}
              onReset={handleReset}
            />

            <div className="px-2 text-xs text-slate-500 leading-relaxed flex items-center justify-between">
              <span>Standard adult formula</span>
              <span className="font-mono tabular-nums">
                {inputs.unit === 'metric' ? 'BMI = kg / m²' : 'BMI = 703 × lb / in²'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ResultView result={result} />
          </div>
        </div>
      </main>
    </div>
  );
}
