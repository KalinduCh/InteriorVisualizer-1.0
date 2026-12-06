
'use client';

import type { WallDesignerCalculationResults, QuoteItem } from "@/types";
import WallDesignerListItem from "./wall-designer-list-item";
import { CircleDollarSign, Cog, LayoutPanelLeft, Lightbulb, Package, Pin, Tv, HardHat, Construction, CaseUpper } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import QuoteDialog from "./quote-dialog";

export default function WallDesignerResults({ results }: { results: WallDesignerCalculationResults | null }) {
  if (!results || results.panelsNeeded === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[200px] bg-card rounded-lg border border-dashed mt-8">
        <p className="text-muted-foreground text-center p-4">Enter wall dimensions and select a panel type to see results.</p>
      </div>
    );
  }
  
  const hasFeatureArea = results.featureArea && (results.featureArea.width ?? 0) > 0 && (results.featureArea.height ?? 0) > 0;
  const hasLed = results.ledStripMeters > 0;
  const hasLabor = results.laborCost && results.laborCost > 0;
  const hasCupboards = results.cupboards && results.cupboards.length > 0;

  const materials = [
    { id: 'panels', name: `Fluted Panels (${results.panelType})`, quantity: results.panelsNeeded, unit: "panels", description: "Accounts for cutting & waste", icon: <LayoutPanelLeft className="w-6 h-6 text-primary" />, cost: results.panelsCost || 0 },
    { id: 'clips', name: "Clips", quantity: results.clips, unit: "clips", description: "For panel installation", icon: <Cog className="w-6 h-6 text-primary" />, cost: results.clipsCost || 0 },
    { id: 'screws', name: "Screws", quantity: results.screws, unit: "screws", description: "For clips", icon: <Construction className="w-6 h-6 text-primary" />, cost: results.screwsCost || 0 },
    { id: 'plugs', name: "Roll Plugs", quantity: results.rollPlugs, unit: "plugs", description: "For screws", icon: <Package className="w-6 h-6 text-primary" />, cost: results.plugsCost || 0 },
  ];
  
  if (results.superNails && results.superNails > 0) {
    materials.push({ id: 'supernails', name: "Super Nails", quantity: results.superNails, unit: "nails", description: "For extra strength", icon: <Pin className="w-6 h-6 text-primary" />, cost: results.superNailsCost || 0 });
  }

  if (hasLed) {
    materials.push({ id: 'led', name: "LED Strip", quantity: results.ledStripMeters, unit: "meters", description: `Around Feature Area (${results.ledColor})`, icon: <Lightbulb className="w-6 h-6 text-primary" />, cost: results.ledStripCost || 0 });
  }
  if (hasFeatureArea) {
    materials.push({ id: 'feature', name: "Feature Area", quantity: 1, unit: "area", description: `${results.featureArea!.width}ft x ${results.featureArea!.height}ft`, icon: <Tv className="w-6 h-6 text-primary" />, cost: results.featureAreaCost || 0 });
  }
  
  if (hasCupboards) {
      results.cupboards.forEach((cupboard, index) => {
          materials.push({
              id: cupboard.id,
              name: `Cupboard ${index + 1}`,
              quantity: 1,
              unit: "unit",
              description: `${cupboard.width}ft x ${cupboard.height}ft`,
              icon: <CaseUpper className="w-6 h-6 text-primary" />,
              cost: cupboard.cost || 0
          })
      })
  }

  const allItemsForQuote: QuoteItem[] = materials.map(m => ({
    id: m.id,
    name: m.name,
    quantity: m.quantity,
    unit: m.unit,
    cost: m.cost
  })).filter(i => i.quantity > 0);

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
         <h2 className="text-2xl font-bold text-center md:text-left">Required Materials & Costs</h2>
         <div className="w-full sm:w-auto">
            <QuoteDialog items={allItemsForQuote} baseLabor={results.laborCost} projectType="Modern Feature Wall" />
         </div>
      </div>
      
      <div className="space-y-2">
        <Card>
          <CardContent className="p-0">
             <ul className="divide-y">
                {materials.map((material) => (
                  <WallDesignerListItem
                    key={material.name}
                    name={material.name}
                    quantity={material.quantity}
                    unit={material.unit}
                    icon={material.icon}
                    description={material.description}
                    cost={material.cost}
                  />
                ))}
            </ul>
          </CardContent>
        </Card>
      </div>
      
      {results.totalCost !== undefined && results.totalCost > 0 && (
        <Card className="mt-8 shadow-lg bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CircleDollarSign className="w-8 h-8 text-primary" />
              Estimated Wholesale Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-4xl md:text-5xl font-bold text-accent">
              LKR {results.totalCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </span>
            <p className="text-sm text-muted-foreground mt-1">Includes materials and estimated labor.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
