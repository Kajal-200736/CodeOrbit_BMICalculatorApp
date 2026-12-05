export type UnitSystem = 'metric' | 'imperial';

export type BmiCategoryId = 'underweight' | 'normal' | 'overweight' | 'obesity';

export interface BmiCategoryInfo {
  id: BmiCategoryId;
  label: string;
  rangeLabel: string;
  summary: string;
  guidance: string;
  accentColor: string;
  surfaceTint: string;
  textColor: string;
  borderColor: string;
}

export interface BmiInputs {
  unit: UnitSystem;
  heightCm: string;
  weightKg: string;
  heightFt: string;
  heightIn: string;
  weightLb: string;
}

export interface ValidationErrors {
  height?: string;
  heightFeet?: string;
  heightInches?: string;
  weight?: string;
}

export interface BmiResult {
  bmi: number;
  category: BmiCategoryInfo;
  obesitySubClass?: string;
  unit: UnitSystem;
  heightDisplay: string;
  weightDisplay: string;
  healthyRangeDisplay: string;
  weightDeltaDisplay: string;
  isHealthy: boolean;
  ponderalIndex: number;
}

export const BMI_CATEGORIES: BmiCategoryInfo[] = [
  {
    id: 'underweight',
    label: 'Underweight',
    rangeLabel: 'Below 18.5',
    summary: 'Below the standard healthy weight range for your height.',
    guidance:
      'Consider nutrient-dense meals and consult a healthcare provider if unexpected weight loss occurred.',
    accentColor: '#0284C7',
    surfaceTint: 'bg-sky-50',
    textColor: 'text-sky-700',
    borderColor: 'border-sky-200',
  },
  {
    id: 'normal',
    label: 'Normal weight',
    rangeLabel: '18.5 – 24.9',
    summary: 'Within the standard healthy weight range for your height.',
    guidance:
      'Maintain your current balance with regular physical activity and steady, varied nutrition.',
    accentColor: '#059669',
    surfaceTint: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    borderColor: 'border-emerald-200',
  },
  {
    id: 'overweight',
    label: 'Overweight',
    rangeLabel: '25.0 – 29.9',
    summary: 'Moderately above the standard healthy weight range for your height.',
    guidance:
      'Gradual adjustments to daily movement and balanced portions can help move toward the healthy range.',
    accentColor: '#D97706',
    surfaceTint: 'bg-amber-50',
    textColor: 'text-amber-800',
    borderColor: 'border-amber-200',
  },
  {
    id: 'obesity',
    label: 'Obesity',
    rangeLabel: '30.0 and above',
    summary: 'Significantly above the standard healthy weight range for your height.',
    guidance:
      'A healthcare professional can help build a sustainable, personalized nutrition and activity plan.',
    accentColor: '#E11D48',
    surfaceTint: 'bg-rose-50',
    textColor: 'text-rose-700',
    borderColor: 'border-rose-200',
  },
];

const STRICT_NUMBER_REGEX = /^[+-]?(\d+\.?\d*|\.\d+)$/;

function parseStrictNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed || !STRICT_NUMBER_REGEX.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}

export function validateBmiInputs(inputs: BmiInputs): ValidationErrors {
  const errors: ValidationErrors = {};

  if (inputs.unit === 'metric') {
    const rawH = inputs.heightCm.trim();
    if (!rawH) {
      errors.height = 'Enter your height in centimeters.';
    } else {
      const cm = parseStrictNumber(rawH);
      if (cm === null) {
        errors.height = 'Enter a valid numeric height.';
      } else if (cm <= 0) {
        errors.height = 'Height must be greater than 0 cm.';
      } else if (cm < 50 || cm > 275) {
        errors.height = 'Height must be between 50 and 275 cm.';
      }
    }

    const rawW = inputs.weightKg.trim();
    if (!rawW) {
      errors.weight = 'Enter your weight in kilograms.';
    } else {
      const kg = parseStrictNumber(rawW);
      if (kg === null) {
        errors.weight = 'Enter a valid numeric weight.';
      } else if (kg <= 0) {
        errors.weight = 'Weight must be greater than 0 kg.';
      } else if (kg < 10 || kg > 500) {
        errors.weight = 'Weight must be between 10 and 500 kg.';
      }
    }
  } else {
    const rawFt = inputs.heightFt.trim();
    const rawIn = inputs.heightIn.trim();

    let ftValue: number | null = null;
    let inValue: number | null = 0;

    if (!rawFt) {
      errors.heightFeet = 'Enter feet.';
    } else {
      const ft = parseStrictNumber(rawFt);
      if (ft === null) {
        errors.heightFeet = 'Enter a valid number.';
      } else if (ft <= 0) {
        errors.heightFeet = 'Must be at least 1 ft.';
      } else if (!Number.isInteger(ft)) {
        errors.heightFeet = 'Use whole feet and enter remaining in inches.';
      } else if (ft < 1 || ft > 8) {
        errors.heightFeet = 'Feet must be between 1 and 8.';
      } else {
        ftValue = ft;
      }
    }

    if (rawIn !== '') {
      const inches = parseStrictNumber(rawIn);
      if (inches === null) {
        errors.heightInches = 'Enter valid inches.';
      } else if (inches < 0) {
        errors.heightInches = 'Inches cannot be negative.';
      } else if (inches >= 12) {
        errors.heightInches = 'Inches must be less than 12.';
      } else {
        inValue = inches;
      }
    }

    if (ftValue !== null && inValue !== null) {
      const totalInches = ftValue * 12 + inValue;
      if (totalInches < 20 || totalInches > 108) {
        errors.height = 'Total height must be between 1 ft 8 in and 9 ft 0 in.';
      }
    }

    const rawLb = inputs.weightLb.trim();
    if (!rawLb) {
      errors.weight = 'Enter your weight in pounds.';
    } else {
      const lb = parseStrictNumber(rawLb);
      if (lb === null) {
        errors.weight = 'Enter a valid numeric weight.';
      } else if (lb <= 0) {
        errors.weight = 'Weight must be greater than 0 lb.';
      } else if (lb < 22 || lb > 1100) {
        errors.weight = 'Weight must be between 22 and 1,100 lb.';
      }
    }
  }

  return errors;
}

export function getCategoryForBmi(roundedBmi: number): BmiCategoryInfo {
  if (roundedBmi < 18.5) return BMI_CATEGORIES[0];
  if (roundedBmi < 25.0) return BMI_CATEGORIES[1];
  if (roundedBmi < 30.0) return BMI_CATEGORIES[2];
  return BMI_CATEGORIES[3];
}

export function calculateBmi(inputs: BmiInputs): BmiResult | null {
  const errors = validateBmiInputs(inputs);
  if (Object.keys(errors).length > 0) {
    return null;
  }

  let heightMeters = 0;
  let weightKg = 0;
  let rawBmi = 0;

  if (inputs.unit === 'metric') {
    const cm = Number(inputs.heightCm.trim());
    const kg = Number(inputs.weightKg.trim());
    heightMeters = cm / 100;
    weightKg = kg;
    rawBmi = kg / (heightMeters * heightMeters);
  } else {
    const ft = Number(inputs.heightFt.trim());
    const inches = inputs.heightIn.trim() ? Number(inputs.heightIn.trim()) : 0;
    const totalInches = ft * 12 + inches;
    const lb = Number(inputs.weightLb.trim());
    heightMeters = totalInches * 0.0254;
    weightKg = lb * 0.45359237;
    rawBmi = (703 * lb) / (totalInches * totalInches);
  }

  const bmi = Math.round(rawBmi * 10) / 10;
  const category = getCategoryForBmi(bmi);
  const ponderalIndex = Math.round((weightKg / Math.pow(heightMeters, 3)) * 10) / 10;

  let obesitySubClass: string | undefined;
  if (bmi >= 30 && bmi < 35) obesitySubClass = 'Class I (30.0 – 34.9)';
  else if (bmi >= 35 && bmi < 40) obesitySubClass = 'Class II (35.0 – 39.9)';
  else if (bmi >= 40) obesitySubClass = 'Class III (40.0+)';

  const minHealthyKg = 18.5 * heightMeters * heightMeters;
  const maxHealthyKg = 24.9 * heightMeters * heightMeters;

  if (inputs.unit === 'metric') {
    const cm = Number(inputs.heightCm.trim());
    const kg = Number(inputs.weightKg.trim());
    const minKg = Math.round(minHealthyKg * 10) / 10;
    const maxKg = Math.round(maxHealthyKg * 10) / 10;

    let weightDeltaDisplay = 'Within healthy range';
    if (bmi < 18.5) {
      const diff = Math.max(0.1, Math.round((minHealthyKg - kg) * 10) / 10);
      weightDeltaDisplay = `+${diff.toFixed(1)} kg to reach 18.5 BMI`;
    } else if (bmi >= 25.0) {
      const diff = Math.max(0.1, Math.round((kg - maxHealthyKg) * 10) / 10);
      weightDeltaDisplay = `-${diff.toFixed(1)} kg to reach 24.9 BMI`;
    }

    return {
      bmi,
      category,
      obesitySubClass,
      unit: 'metric',
      heightDisplay: `${cm % 1 === 0 ? cm : cm.toFixed(1)} cm`,
      weightDisplay: `${kg % 1 === 0 ? kg : kg.toFixed(1)} kg`,
      healthyRangeDisplay: `${minKg.toFixed(1)} – ${maxKg.toFixed(1)} kg`,
      weightDeltaDisplay,
      isHealthy: category.id === 'normal',
      ponderalIndex,
    };
  } else {
    const ft = Number(inputs.heightFt.trim());
    const inches = inputs.heightIn.trim() ? Number(inputs.heightIn.trim()) : 0;
    const totalInches = ft * 12 + inches;
    const lb = Number(inputs.weightLb.trim());

    const minHealthyLb = (18.5 * totalInches * totalInches) / 703;
    const maxHealthyLb = (24.9 * totalInches * totalInches) / 703;
    const minLb = Math.round(minHealthyLb * 10) / 10;
    const maxLb = Math.round(maxHealthyLb * 10) / 10;

    let weightDeltaDisplay = 'Within healthy range';
    if (bmi < 18.5) {
      const diff = Math.max(0.1, Math.round((minHealthyLb - lb) * 10) / 10);
      weightDeltaDisplay = `+${diff.toFixed(1)} lb to reach 18.5 BMI`;
    } else if (bmi >= 25.0) {
      const diff = Math.max(0.1, Math.round((lb - maxHealthyLb) * 10) / 10);
      weightDeltaDisplay = `-${diff.toFixed(1)} lb to reach 24.9 BMI`;
    }

    const formattedIn = inches % 1 === 0 ? inches : inches.toFixed(1);

    return {
      bmi,
      category,
      obesitySubClass,
      unit: 'imperial',
      heightDisplay: `${ft} ft ${formattedIn} in`,
      weightDisplay: `${lb % 1 === 0 ? lb : lb.toFixed(1)} lb`,
      healthyRangeDisplay: `${minLb.toFixed(1)} – ${maxLb.toFixed(1)} lb`,
      weightDeltaDisplay,
      isHealthy: category.id === 'normal',
      ponderalIndex,
    };
  }
}

export function convertInputsUnit(inputs: BmiInputs, targetUnit: UnitSystem): BmiInputs {
  if (inputs.unit === targetUnit) return inputs;

  if (targetUnit === 'imperial') {
    const cm = parseStrictNumber(inputs.heightCm);
    const kg = parseStrictNumber(inputs.weightKg);

    let heightFt = '';
    let heightIn = '';
    if (cm !== null && cm > 0) {
      const totalInches = cm / 2.54;
      let ft = Math.floor(totalInches / 12);
      let remIn = Math.round((totalInches - ft * 12) * 10) / 10;
      if (remIn >= 12) {
        ft += 1;
        remIn = 0;
      }
      heightFt = String(ft);
      heightIn = remIn === 0 ? '0' : String(remIn);
    }

    const weightLb =
      kg !== null && kg > 0 ? String(Math.round(kg * 2.20462262 * 10) / 10) : '';

    return {
      ...inputs,
      unit: 'imperial',
      heightFt,
      heightIn,
      weightLb,
    };
  } else {
    const ft = parseStrictNumber(inputs.heightFt);
    const inches = inputs.heightIn.trim() ? parseStrictNumber(inputs.heightIn) : 0;
    const lb = parseStrictNumber(inputs.weightLb);

    let heightCm = '';
    if (ft !== null && ft > 0 && inches !== null && inches >= 0) {
      const totalInches = ft * 12 + inches;
      heightCm = String(Math.round(totalInches * 2.54 * 10) / 10);
    }

    const weightKg =
      lb !== null && lb > 0 ? String(Math.round((lb / 2.20462262) * 10) / 10) : '';

    return {
      ...inputs,
      unit: 'metric',
      heightCm,
      weightKg,
    };
  }
}
