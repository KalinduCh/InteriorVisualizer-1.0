
'use client';

import { useState, useCallback } from 'react';
import { Grid3x3 } from 'lucide-react';
import Link from 'next/link';
import type { PanelCeilingCalculationResults } from '@/types';
import PanelCeilingForm from '@/components/panel-ceiling-form';
import PanelCeilingResults from '@/components/panel-ceiling-results';

export default function PanelCeilingPage() {
  const [results, setResults] = useState<PanelCeilingCalculationResults | null>(null);

  const handleCalculate = useCallback((newResults: PanelCeilingCalculationResults | null) => {
    setResults(newResults);
  }, []);
  
  const handleReset = useCallback(() => {
    setResults(null);
  }, []);

  const handleUpdateQuantity = useCallback((key: keyof PanelCeilingCalculationResults, delta: number) => {
    setResults((prev) => {
      if (!prev) return null;
      
      const newQty = Math.max(0, (prev[key] as number) + delta);
      const newResults = { ...prev, [key]: newQty };

      // Re-calculate costs
      if (key === 'panels') newResults.panelsCost = newQty * prev.prices.panel;
      if (key === 'topCorners') newResults.topCornersCost = newQty * prev.prices.topCorner;
      if (key === 'hCorners') newResults.hCornersCost = newQty * prev.prices.hCorner;
      if (key === 'giL') newResults.giLCost = newQty * prev.prices.giL;
      if (key === 'giC') newResults.giCCost = newQty * prev.prices.giC;
      if (key === 'rivets') newResults.rivetsCost = newQty * prev.prices.rivet;
      if (key === 'nails') newResults.nailsCost = newQty * prev.prices.nail;
      if (key === 'gum') newResults.gumCost = newQty * prev.prices.gum;
      if (key === 'ledLights') newResults.ledLightsCost = newQty * prev.prices.ledLight;
      if (key === 'superNails') newResults.superNailsCost = newQty * prev.prices.superNail;
      if (key === 'rivetGuns') newResults.rivetGunsCost = newQty * prev.prices.rivetGun;
      if (key === 'paperCutters') newResults.paperCuttersCost = newQty * prev.prices.paperCutter;
      if (key === 'customItem1Qty') newResults.customItem1Cost = newQty * prev.prices.customItem1;

      // Update total
      newResults.totalCost = 
        newResults.panelsCost + 
        newResults.topCornersCost + 
        newResults.hCornersCost + 
        newResults.giLCost + 
        newResults.giCCost + 
        newResults.rivetsCost + 
        newResults.nailsCost + 
        newResults.gumCost +
        newResults.ledLightsCost +
        newResults.superNailsCost +
        newResults.rivetGunsCost +
        newResults.paperCuttersCost +
        newResults.customItem1Cost;

      return newResults;
    });
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container mx-auto flex items-center justify-between p-4">
           <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Grid3x3 className="w-6 h-6 mr-2 text-primary" />
            <h1 className="text-xl font-bold font-headline text-foreground">
              Panel Ceiling Designer
            </h1>
          </Link>
        </div>
      </header>
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="text-center mb-10">
          <h2 className="text-4xl md:text-5xl font-extrabold font-headline text-foreground tracking-tight">
            PVC Flat Ceiling Calculator
          </h2>
          <p className="text-lg text-muted-foreground mt-3 max-w-2xl mx-auto">
            Accurately estimate materials for flat panel ceilings using standard 10ft/12ft sheets and accessories.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-2 lg:sticky lg:top-24">
            <PanelCeilingForm onCalculate={handleCalculate} onReset={handleReset} />
          </div>
          <div className="lg:col-span-3">
            <PanelCeilingResults results={results} onUpdateQuantity={handleUpdateQuantity} />
          </div>
        </div>
      </main>
       <footer className="py-6 md:px-8 md:py-0 border-t mt-12">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
          <p className="text-balance text-center text-sm leading-loose text-muted-foreground md:text-left">
            &copy; {new Date().getFullYear()} Kalindu Athapaththu
          </p>
        </div>
      </footer>
    </div>
  );
}
