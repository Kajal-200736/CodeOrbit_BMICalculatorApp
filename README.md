# BMI Calculator

A mobile-first, Android-inspired Body Mass Index (BMI) calculator built with React, TypeScript, and Tailwind CSS. Designed with tactile touch controls, strict input validation, and a clean results screen showing your BMI score, health category, visual scale position, and healthy weight range.

## Features

- **Metric & Imperial Units**: Switch seamlessly between Metric (`cm`, `kg`) and Imperial (`ft` / `in`, `lb`) with automatic conversion of entered values.
- **Mobile Two-Screen Flow**: On mobile viewports, navigates cleanly from the input screen to a dedicated results screen with a top-bar back button and thumb-zone **Recalculate BMI** action.
- **Responsive Desktop Layout**: Expands into a balanced two-column view on larger screens with inputs on the left and live results on the right.
- **Tactile Input Controls**: Includes `48px` step (`-` / `+`) buttons alongside direct numeric entry (`inputMode="decimal"` / `"numeric"`).
- **Input Validation**: Validates empty fields, non-numeric text, zero or negative numbers, fractional feet, inches `>= 12`, and out-of-range physiological values with accessible inline alerts.
- **Results Breakdown**:
  - Tabular BMI score (`kg/m²`)
  - Simple category classification (`Underweight`, `Normal weight`, `Overweight`, `Obesity`)
  - Segmented visual BMI scale gauge with marker pointer
  - Personalized healthy weight range for your entered height and weight delta guidance
  - WHO adult BMI reference scale table

## BMI Formula & Categories

- **Metric**: `BMI = weight (kg) / (height (m))²`
- **Imperial**: `BMI = 703 × weight (lb) / (height (in))²`

| Category | BMI Range |
| --- | --- |
| Underweight | Below 18.5 |
| Normal weight | 18.5 – 24.9 |
| Overweight | 25.0 – 29.9 |
| Obesity | 30.0 and above |

## Validation Rules

- **Metric Height**: `50 – 275 cm`
- **Metric Weight**: `10 – 500 kg`
- **Imperial Height**: Whole feet (`1 – 8 ft`), inches (`0 – 11.9 in`), total `20 – 108 in`
- **Imperial Weight**: `22 – 1,100 lb`

## Project Structure

```text
├── index.html
├── metadata.json
├── package.json
└── src/
    ├── App.tsx                 # Top app bar, state management, mobile/desktop layout
    ├── index.css               # Tailwind CSS v4 configuration & typography defaults
    ├── main.tsx                # Application entry point
    ├── components/
    │   ├── BmiGauge.tsx        # Segmented BMI scale bar & position indicator
    │   ├── InputView.tsx       # Unit switcher, height/weight inputs, validation UI
    │   └── ResultView.tsx      # Results card, healthy range guidance, category table
    └── utils/
        └── bmi.ts              # Calculation, unit conversion, and validation logic
```

## Getting Started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

The app runs on `http://localhost:3000`.

### Available Scripts

- `npm run dev` — Start the Vite development server on port `3000`
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run TypeScript type checking (`tsc --noEmit`)
