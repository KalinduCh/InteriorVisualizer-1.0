
'use client';

import type { CeilingCalculationResults, QuoteItem } from "@/types";
import ResultCard from "./result-card";
import { LayoutGrid, Minus, MoveHorizontal, Baseline, Link as LinkIcon, Dot, Lightbulb, PartyPopper, Pin, Construction, Package, CircleDollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import QuoteDialog from "./quote-dialog";

export default function ResultsDisplay({ results }: { results: CeilingCalculationResults | null }) {
  if (!results) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px] bg-card rounded-lg border border-dashed">
        <p className="text-muted-foreground text-center p-4">Enter dimensions and prices to see the required materials and costs.</p>
      </div>
    );
  }

  const materials = [
    { id: 'panels', name: "Ceiling Panels", quantity: results.panels, unit: "panels", description: "2' x 2' panels", icon: <LayoutGrid className="w-8 h-8 text-primary" />, cost: results.panelsCost || 0 },
    { id: 'crossTees', name: "Cross Tees", quantity: results.crossTees, unit: "tees", description: "2 ft length", icon: <Minus className="w-8 h-8 text-primary" />, cost: results.crossTeesCost || 0 },
    { id: 'mainTees', name: "Main Tees", quantity: results.mainTees, unit: "tees", description: "12 ft length", icon: <MoveHorizontal className="w-8 h-8 text-primary" />, cost: results.mainTeesCost || 0 },
    { id: 'wallAngles', name: "Wall Angles", quantity: results.wallAngles, unit: "angles", description: "10 ft length", icon: <Baseline className="w-8 h-8 text-primary" />, cost: results.wallAnglesCost || 0 },
    { id: 'binding', name: "Binding Wire", quantity: results.binding, unit: "grams", description: `Est. ${results.binding}g`, icon: <LinkIcon className="w-8 h-8 text-primary" />, cost: results.bindingCost || 0 },
    { id: 'nails', name: "Nails", quantity: results.nails, unit: "nails", description: `Est. ${results.nails}`, icon: <Dot className="w-8 h-8 text-primary" />, cost: results.nailsCost || 0 }
  ];
  
  const optionalItems = [
    { id: 'ledBulbs', name: "LED Bulbs", quantity: results.ledBulbs || 0, unit: "bulbs", icon: <Lightbulb className="w-8 h-8 text-primary" />, cost: results.ledBulbsCost || 0 },
    { id: 'decorativeBulbs', name: "Decorative Bulbs", quantity: results.decorativeBulbs || 0, unit: "bulbs", icon: <PartyPopper className="w-8 h-8 text-primary" />, cost: results.decorativeBulbsCost || 0 },
    { id: 'rivets', name: "Rivets", quantity: results.rivets || 0, unit: "rivets", icon: <Pin className="w-8 h-8 text-primary" />, cost: results.rivetsCost || 0 },
    { id: 'superNails', name: "Super Nails", quantity: results.superNails || 0, unit: "nails", icon: <Construction className="w-8 h-8 text-primary" />, cost: results.superNailsCost || 0 },
    { id: 'silicone', name: "Silicone", quantity: results.silicone || 0, unit: "tubes", icon: <Package className="w-8 h-8 text-primary" />, cost: results.siliconeCost || 0 },
    { id: 'extra', name: "Extra", quantity: results.extra || 0, unit: "items", icon: <Package className="w-8 h-8 text-primary" />, cost: results.extraCost || 0 },
  ].filter(item => item.quantity && item.quantity > 0);

  const allItemsForQuote: QuoteItem[] = [
    ...materials.map(m => ({ id: m.id, name: m.name, quantity: m.quantity, unit: m.unit, cost: m.cost })),
    ...optionalItems.map(m => ({ id: m.id, name: m.name, quantity: m.quantity, unit: m.unit, cost: m.cost }))
  ].filter(i => i.quantity > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
         <h2 className="text-2xl font-bold text-center md:text-left">Required Materials</h2>
         <div className="w-full sm:w-auto">
            <QuoteDialog items={allItemsForQuote} projectType="Suspended Ceiling" />
         </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {materials.map((material) => (
          <ResultCard key={material.name} {...material} description={material.description}/>
        ))}
      </div>
      
      {optionalItems.length > 0 && (
        <>
          <h2 className="text-2xl font-bold my-8 text-center md:text-left">Optional Items</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {optionalItems.map((item) => (
              <ResultCard key={item.name} name={item.name} quantity={item.quantity!} unit={item.unit} icon={item.icon} description={`${item.quantity} ${item.unit}`} cost={item.cost} />
            ))}
          </div>
        </>
      )}

      {results.totalCost !== undefined && results.totalCost > 0 && (
        <Card className="mt-8 shadow-lg bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CircleDollarSign className="w-8 h-8 text-primary" />
              Estimated Wholesale Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-5xl font-bold text-accent">
              LKR {results.totalCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </span>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
